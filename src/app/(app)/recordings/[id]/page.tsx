"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Clock, Users, Warning, Play, Pause,
  SkipBack, SkipForward, FileText, Copy, Waveform,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { formatDuration, formatDate, cn } from "@/lib/utils";
import type { Recording, TranscriptSegment, Alert, AlertSeverity, ComplianceRule, WordTimestamp } from "@/types";
import { scanSegment } from "@/lib/compliance-engine";
import toast from "react-hot-toast";

type AlertWithRule = Alert & { rule?: { name: string; code: string; category: string } };

export default function RecordingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [recording, setRecording] = useState<Recording | null>(null);
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [alerts, setAlerts] = useState<AlertWithRule[]>([]);
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredAlert, setHoveredAlert] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(-1);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const segmentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordRefs = useRef<Map<string, HTMLSpanElement | null>>(new Map());
  const hasScanned = useRef(false);

  const supabase = createClient();

  // Fetch data
  useEffect(() => {
    async function fetchData() {
      const [recRes, segRes, alertRes, rulesRes] = await Promise.all([
        supabase.from("recordings").select("*").eq("id", id).single(),
        supabase.from("transcript_segments").select("*").eq("recording_id", id).order("start_time", { ascending: true }),
        supabase.from("alerts").select("*, rule:compliance_rules(name, code, category)").eq("recording_id", id).order("created_at", { ascending: true }),
        supabase.from("compliance_rules").select("*").eq("status", "active"),
      ]);
      if (recRes.data) setRecording(recRes.data);
      if (segRes.data) setSegments(segRes.data);
      if (alertRes.data) setAlerts(alertRes.data as AlertWithRule[]);
      if (rulesRes.data) setRules(rulesRes.data);
      setLoading(false);
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Rescan for alerts
  useEffect(() => {
    if (hasScanned.current || segments.length === 0 || rules.length === 0 || loading) return;
    hasScanned.current = true;

    async function rescan() {
      const { data: existingAlerts } = await supabase
        .from("alerts").select("matched_keyword, rule_id").eq("recording_id", id);
      const existing = new Set(
        (existingAlerts || []).map((a: { matched_keyword: string; rule_id: string }) => `${a.matched_keyword}::${a.rule_id}`)
      );

      let newCount = 0;
      for (const segment of segments) {
        const { violations } = scanSegment(segment.text, rules, segment.speaker_id, segment.start_time, segment.end_time);
        for (const v of violations) {
          const key = `${v.matched_keyword}::${v.rule_id}`;
          if (existing.has(key)) continue;
          const { error } = await supabase.from("alerts").insert({
            recording_id: id, rule_id: v.rule_id, severity: v.severity, status: "new",
            matched_keyword: v.matched_keyword, context: v.context, speaker_id: v.speaker_id,
            start_time: v.start_time, end_time: v.end_time, risk_score: v.risk_score,
          });
          if (!error) { existing.add(key); newCount++; }
        }
      }

      // Always refresh alerts after scan (even if newCount is 0, to pick up existing ones)
      const { data } = await supabase
        .from("alerts").select("*, rule:compliance_rules(name, code, category)")
        .eq("recording_id", id).order("created_at", { ascending: true });
      if (data) setAlerts(data as AlertWithRule[]);
      if (newCount > 0) toast.success(`${newCount} compliance alert${newCount > 1 ? "s" : ""} detected`);
    }
    rescan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, rules, loading, id]);

  // Audio tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => {
      const t = audio.currentTime;
      setCurrentTime(t);
      const segIdx = segments.findIndex((s) => t >= s.start_time && t <= s.end_time);
      if (segIdx !== activeSegmentIdx) {
        setActiveSegmentIdx(segIdx);
        if (segIdx >= 0 && segmentRefs.current[segIdx]) {
          segmentRefs.current[segIdx]?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      if (segIdx >= 0) {
        const words = (segments[segIdx].word_timestamps || []) as WordTimestamp[];
        const wIdx = words.findIndex((w) => t >= w.start && t <= w.end);
        setActiveWordIdx(wIdx);
      } else { setActiveWordIdx(-1); }
    };
    const handleMeta = () => setAudioDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleMeta);
    audio.addEventListener("ended", handleEnded);
    return () => { audio.removeEventListener("timeupdate", handleTimeUpdate); audio.removeEventListener("loadedmetadata", handleMeta); audio.removeEventListener("ended", handleEnded); };
  }, [segments, activeSegmentIdx]);

  const togglePlay = () => { const a = audioRef.current; if (!a) return; if (isPlaying) a.pause(); else a.play(); setIsPlaying(!isPlaying); };
  const seekTo = (time: number) => { const a = audioRef.current; if (!a) return; a.currentTime = time; setCurrentTime(time); };
  const handleCopyAll = () => { navigator.clipboard.writeText(segments.map((s) => `[${s.speaker_id}] ${s.text}`).join("\n\n")); toast.success("Transcript copied"); };

  // Build alert-to-segment mapping with normalized text comparison
  const alertsBySegment = new Map<string, AlertWithRule[]>();
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  alerts.forEach((alert) => {
    const kw = norm(alert.matched_keyword);
    segments.forEach((seg) => {
      if (norm(seg.text).includes(kw)) {
        const arr = alertsBySegment.get(seg.id) || [];
        if (!arr.find((a) => a.id === alert.id)) { arr.push(alert); alertsBySegment.set(seg.id, arr); }
      }
    });
  });

  // Speaker colors
  const spkText = ["text-blue-600", "text-green-600", "text-purple-600", "text-orange-600", "text-pink-600"];
  const spkBg = ["bg-blue-50", "bg-green-50", "bg-purple-50", "bg-orange-50", "bg-pink-50"];
  const spkDot = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500", "bg-pink-500"];
  const spkMap: Record<string, number> = {};
  segments.forEach((s) => { if (!(s.speaker_id in spkMap)) spkMap[s.speaker_id] = Object.keys(spkMap).length; });

  const dur = audioDuration || recording?.duration || 0;
  const progress = dur > 0 ? (currentTime / dur) * 100 : 0;
  const totalWords = segments.reduce((s, seg) => s + seg.text.split(/\s+/).length, 0);
  const riskScore = alerts.length > 0 ? Math.round(alerts.reduce((s, a) => s + a.risk_score, 0) / alerts.length) : 0;

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-bg-app rounded-[10px] animate-pulse" />)}</div>;
  if (!recording) return <div className="text-center py-20"><p className="text-text-tertiary">Recording not found</p></div>;

  return (
    <div>
      <button onClick={() => router.push("/recordings")} className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-4">
        <ArrowLeft size={14} /> Back to Recordings
      </button>

      <div className="grid grid-cols-[300px_1fr] gap-6">
        {/* LEFT — Player + Stats */}
        <div className="space-y-4">
          <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
            <h2 className="text-[14px] font-medium text-text-primary mb-0.5 truncate">{recording.name}</h2>
            <p className="text-[11px] text-text-tertiary mb-5">{formatDate(recording.created_at)}</p>
            <div className="flex justify-center mb-4">
              <button onClick={togglePlay} disabled={!recording.file_url}
                className={cn("w-14 h-14 rounded-full flex items-center justify-center transition-all", recording.file_url ? "bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/25" : "bg-border-default cursor-not-allowed")}>
                {isPlaying ? <Pause size={22} weight="fill" className="text-white" /> : <Play size={22} weight="fill" className="text-white ml-0.5" />}
              </button>
            </div>
            <div className="text-center mb-3">
              <span className="text-[13px] font-mono text-text-primary">{formatDuration(currentTime)}</span>
              <span className="text-[13px] text-text-placeholder mx-1">/</span>
              <span className="text-[13px] font-mono text-text-tertiary">{formatDuration(dur)}</span>
            </div>
            <div className="w-full h-1.5 bg-bg-app rounded-full cursor-pointer mb-3 relative" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seekTo(((e.clientX - r.left) / r.width) * dur); }}>
              <div className="h-full bg-orange-500 rounded-full relative" style={{ width: `${progress}%` }}>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-orange-500 rounded-full border-2 border-white shadow" />
              </div>
            </div>
            <div className="flex items-center justify-center gap-6">
              <button onClick={() => seekTo(0)} className="p-1.5 rounded hover:bg-bg-hover"><SkipBack size={16} className="text-text-secondary" /></button>
              <span className="text-[11px] text-text-placeholder">Restart</span>
              <button onClick={() => seekTo(Math.min(dur, currentTime + 10))} className="p-1.5 rounded hover:bg-bg-hover"><SkipForward size={16} className="text-text-secondary" /></button>
            </div>
            {!recording.file_url && <p className="text-[11px] text-text-placeholder text-center mt-3">No audio file available</p>}
            {recording.file_url && <audio ref={audioRef} src={recording.file_url} preload="metadata" />}
          </div>

          {/* Stats */}
          <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
            <h3 className="text-[13px] font-medium text-text-primary mb-3">Recording Stats</h3>
            <div className="space-y-2.5">
              {[
                { icon: FileText, label: "Segments", value: segments.length },
                { icon: Waveform, label: "Words", value: totalWords },
                { icon: Users, label: "Speakers", value: Object.keys(spkMap).length },
                { icon: Clock, label: "Duration", value: formatDuration(recording.duration) },
                { icon: Warning, label: "Alerts", value: alerts.length },
              ].map((s) => { const I = s.icon; return (
                <div key={s.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><I size={14} className="text-text-tertiary" /><span className="text-[12px] text-text-secondary">{s.label}</span></div>
                  <span className="text-[13px] font-medium text-text-primary">{s.value}</span>
                </div>
              ); })}
              {alerts.length > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                  <span className="text-[12px] text-text-secondary">Risk Score</span>
                  <span className={cn("text-[13px] font-semibold", riskScore >= 80 ? "text-severity-critical" : riskScore >= 60 ? "text-severity-high" : riskScore >= 40 ? "text-severity-medium" : "text-severity-low")}>{riskScore}%</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT — Transcript */}
        <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-text-secondary" />
              <h3 className="text-[14px] font-medium text-text-primary">Transcript</h3>
              <span className="text-[12px] text-text-tertiary">{segments.length} segments</span>
            </div>
            <button onClick={handleCopyAll} className="flex items-center gap-1 text-[12px] text-text-tertiary hover:text-text-primary transition-colors">
              <Copy size={12} /> Copy All
            </button>
          </div>

          {segments.length === 0 ? (
            <p className="text-[13px] text-text-tertiary text-center py-12">No transcript segments available</p>
          ) : (
            <div className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
              {segments.map((segment, segIdx) => {
                const segAlerts = alertsBySegment.get(segment.id) || [];
                const hasViolation = segAlerts.length > 0;
                const isActive = segIdx === activeSegmentIdx;
                const ci = spkMap[segment.speaker_id] ?? 0;
                const words = (segment.word_timestamps || []) as WordTimestamp[];
                const hasWordTimestamps = words.length > 0;

                // Build a set of keyword-matched word indices for inline highlighting
                const flaggedWordIndices = new Map<number, AlertWithRule>();
                if (hasViolation && hasWordTimestamps) {
                  for (const alert of segAlerts) {
                    const kwWords = alert.matched_keyword.toLowerCase().split(/\s+/);
                    // Find the keyword phrase in the word list
                    for (let i = 0; i <= words.length - kwWords.length; i++) {
                      let match = true;
                      for (let j = 0; j < kwWords.length; j++) {
                        if (!words[i + j].text.trim().toLowerCase().startsWith(kwWords[j])) {
                          match = false;
                          break;
                        }
                      }
                      if (match) {
                        for (let j = 0; j < kwWords.length; j++) {
                          flaggedWordIndices.set(i + j, alert);
                        }
                        break;
                      }
                    }
                  }
                }

                return (
                  <div
                    key={segment.id}
                    ref={(el) => { segmentRefs.current[segIdx] = el; }}
                    className={cn(
                      "rounded-[8px] px-4 py-3 transition-all duration-[180ms]",
                      isActive && "bg-orange-50/60 ring-1 ring-orange-200",
                      hasViolation && !isActive && "bg-red-50/20 border-l-[3px] border-l-red-400",
                      !isActive && !hasViolation && "hover:bg-bg-app/60"
                    )}
                  >
                    <div className="flex gap-3">
                      <span className="text-[12px] text-text-placeholder font-mono w-5 flex-shrink-0 pt-0.5 text-right">{segIdx + 1}</span>
                      <div className="flex-1 min-w-0">
                        {/* Word-level transcript with keyword highlighting */}
                        <p className="text-[13px] leading-relaxed">
                          {hasWordTimestamps ? (
                            words.map((word, wIdx) => {
                              const isActiveWord = isActive && wIdx === activeWordIdx;
                              const flaggedAlert = flaggedWordIndices.get(wIdx);
                              const isFlagged = !!flaggedAlert;
                              const key = `${segIdx}-${wIdx}`;

                              return (
                                <span key={key} className="relative inline">
                                  <span
                                    ref={(el) => { wordRefs.current.set(key, el); }}
                                    onClick={() => seekTo(word.start)}
                                    className={cn(
                                      "cursor-pointer transition-all duration-100 rounded-[2px] px-[1px]",
                                      isActiveWord
                                        ? "bg-orange-400 text-white font-medium"
                                        : isFlagged
                                        ? "bg-red-200/70 text-red-800 underline decoration-red-400 decoration-wavy decoration-1 underline-offset-2"
                                        : isActive
                                        ? "text-text-primary hover:bg-orange-100"
                                        : "text-text-primary/90 hover:bg-bg-hover"
                                    )}
                                    onMouseEnter={() => isFlagged && setHoveredAlert(`${segIdx}-${wIdx}`)}
                                    onMouseLeave={() => setHoveredAlert(null)}
                                  >
                                    {word.text.trim()}
                                  </span>
                                  {/* Hover tooltip for flagged words */}
                                  {isFlagged && hoveredAlert === `${segIdx}-${wIdx}` && (
                                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 pointer-events-none">
                                      <span className={cn(
                                        "block whitespace-nowrap px-2.5 py-1.5 rounded-[6px] text-[11px] shadow-lg border",
                                        flaggedAlert.severity === "critical" ? "bg-red-50 border-red-200 text-red-800" :
                                        flaggedAlert.severity === "high" ? "bg-orange-50 border-orange-200 text-orange-800" :
                                        flaggedAlert.severity === "medium" ? "bg-yellow-50 border-yellow-200 text-yellow-800" :
                                        "bg-blue-50 border-blue-200 text-blue-800"
                                      )}>
                                        <span className="font-semibold">{flaggedAlert.severity.toUpperCase()}</span>
                                        {" · "}
                                        {flaggedAlert.rule?.name || "Compliance Alert"}
                                        {" · "}
                                        &quot;{flaggedAlert.matched_keyword}&quot;
                                      </span>
                                      <span className="block w-2 h-2 bg-inherit border-b border-r border-inherit rotate-45 absolute left-1/2 -translate-x-1/2 -bottom-1" />
                                    </span>
                                  )}
                                  {" "}
                                </span>
                              );
                            })
                          ) : (
                            <span onClick={() => seekTo(segment.start_time)} className="cursor-pointer text-text-primary/90 hover:text-text-primary">
                              {segment.text}
                            </span>
                          )}
                        </p>

                        {/* Metadata row */}
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className="text-[11px] text-text-placeholder flex items-center gap-1">
                            <Clock size={10} />
                            {formatDuration(segment.start_time)} - {formatDuration(segment.end_time)}
                          </span>
                          <span className="text-[11px] text-text-placeholder">
                            {(hasWordTimestamps ? words.length : segment.text.split(/\s+/).length)} words
                          </span>
                          <span className={cn("text-[11px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1", spkBg[ci % spkBg.length], spkText[ci % spkText.length])}>
                            <span className={cn("w-1.5 h-1.5 rounded-full", spkDot[ci % spkDot.length])} />
                            {segment.speaker_id}
                          </span>

                          {/* Inline alert indicator badges */}
                          {hasViolation && segAlerts.map((a) => (
                            <span
                              key={a.id}
                              className={cn(
                                "text-[10px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1 cursor-default",
                                a.severity === "critical" ? "bg-red-100 text-red-700" :
                                a.severity === "high" ? "bg-orange-100 text-orange-700" :
                                a.severity === "medium" ? "bg-yellow-100 text-yellow-700" :
                                "bg-blue-100 text-blue-700"
                              )}
                            >
                              <Warning size={10} weight="fill" />
                              Compliance Alert
                            </span>
                          ))}
                        </div>

                        {/* Alert detail tags under the segment */}
                        {hasViolation && (
                          <div className="mt-2 space-y-1">
                            {segAlerts.map((a) => (
                              <div
                                key={a.id}
                                className={cn(
                                  "flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] border text-[11px]",
                                  a.severity === "critical" ? "bg-red-50 border-red-200" :
                                  a.severity === "high" ? "bg-orange-50 border-orange-200" :
                                  a.severity === "medium" ? "bg-yellow-50 border-yellow-200" :
                                  "bg-blue-50 border-blue-200"
                                )}
                              >
                                <Warning size={12} className={
                                  a.severity === "critical" ? "text-red-500" :
                                  a.severity === "high" ? "text-orange-500" :
                                  a.severity === "medium" ? "text-yellow-600" : "text-blue-500"
                                } />
                                <SeverityBadge severity={a.severity as AlertSeverity} />
                                <span className="font-medium text-text-primary">{a.rule?.name}</span>
                                <span className="text-text-tertiary">·</span>
                                <span className="text-text-secondary">&quot;{a.matched_keyword}&quot;</span>
                                <a href="/alerts" className="ml-auto text-accent-cta hover:text-accent-cta-hover font-medium" onClick={(e) => e.stopPropagation()}>View Details</a>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
