"use client";

import { useEffect, useState, useCallback } from "react";
import { Upload } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import PageHeader from "@/components/ui/PageHeader";
import VoiceRecorder from "@/components/recordings/VoiceRecorder";
import LiveTranscription from "@/components/recordings/LiveTranscription";
import RecordingsList from "@/components/recordings/RecordingsList";
import { useRecording } from "@/hooks/useRecording";
import { createClient } from "@/lib/supabase/client";
import { generateRecordingName } from "@/lib/utils";
import type { ComplianceRule, Recording, Violation } from "@/types";

export default function RecordingsPage() {
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const supabase = createClient();

  // Fetch compliance rules and recordings
  useEffect(() => {
    async function fetchData() {
      const [rulesRes, recsRes] = await Promise.all([
        supabase.from("compliance_rules").select("*").eq("status", "active"),
        supabase
          .from("recordings")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);
      if (rulesRes.data) setRules(rulesRes.data);
      if (recsRes.data) setRecordings(recsRes.data);
      setLoading(false);
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleViolation = useCallback((violation: Violation) => {
    toast.error(`${violation.severity.toUpperCase()}: ${violation.rule_name}`, {
      duration: 5000,
      icon: "🚨",
    });
  }, []);

  const {
    isRecording,
    isConnecting,
    segments,
    duration,
    violations,
    startRecording,
    stopRecording,
    reset,
  } = useRecording({ rules, onViolation: handleViolation });

  // Save recording when stopped
  const handleStop = async () => {
    const result = await stopRecording();
    if (!result) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const name = generateRecordingName();

    // Create recording record
    const { data: recording, error } = await supabase
      .from("recordings")
      .insert({
        name,
        user_id: user.id,
        duration: result.duration,
        status: "completed",
        source: "live",
        speaker_count: new Set(
          result.segments.map((s) => s.speaker_id || "speaker_0")
        ).size,
        segment_count: result.segments.length,
      })
      .select()
      .single();

    if (error || !recording) {
      toast.error("Failed to save recording");
      return;
    }

    // Save transcript segments
    if (result.segments.length > 0) {
      await supabase.from("transcript_segments").insert(
        result.segments.map((s, i) => ({
          recording_id: recording.id,
          speaker_id: s.speaker_id || "speaker_0",
          text: s.text,
          start_time: 0,
          end_time: result.duration,
          is_partial: false,
        }))
      );
    }

    // Save alerts
    if (result.violations.length > 0) {
      await supabase.from("alerts").insert(
        result.violations.map((v) => ({
          recording_id: recording.id,
          rule_id: v.rule_id,
          severity: v.severity,
          status: "new",
          matched_keyword: v.matched_keyword,
          context: v.context,
          speaker_id: v.speaker_id,
          risk_score: v.risk_score,
        }))
      );
    }

    toast.success(`Recording saved: ${name}`);
    setRecordings((prev) => [recording, ...prev]);
    reset();
  };

  // Handle file upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    toast.loading("Uploading and transcribing...", { id: "upload" });

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Upload to Supabase Storage
      const fileName = `${user.id}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("recordings")
        .upload(fileName, file);

      if (uploadError) {
        // If bucket doesn't exist, just save without file
        console.warn("Storage upload failed:", uploadError.message);
      }

      // Send to our API for batch transcription
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/recordings/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Transcription failed");

      const result = await res.json();

      toast.success(`Recording processed: ${result.name}`, { id: "upload" });

      // Refresh recordings list
      const { data: recs } = await supabase
        .from("recordings")
        .select("*")
        .order("created_at", { ascending: false });
      if (recs) setRecordings(recs);
    } catch (error) {
      toast.error("Upload failed. Please try again.", { id: "upload" });
      console.error(error);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <PageHeader
        title="Recordings"
        subtitle="Record and manage your voice recordings"
        action={
          <label className="px-4 py-2 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[9999px] hover:bg-accent-cta-hover transition-colors duration-[120ms] inline-flex items-center gap-1.5 cursor-pointer">
            <Upload size={14} weight="bold" />
            {uploading ? "Uploading..." : "Upload Audio"}
            <input
              type="file"
              accept="audio/*,video/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        }
      />

      {/* Two-panel recording area */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <VoiceRecorder
          isRecording={isRecording}
          isConnecting={isConnecting}
          duration={duration}
          onStart={startRecording}
          onStop={handleStop}
        />
        <LiveTranscription segments={segments} isRecording={isRecording} />
      </div>

      {/* Recordings list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 bg-bg-app rounded-[8px] animate-pulse" />
          ))}
        </div>
      ) : (
        <RecordingsList recordings={recordings} />
      )}
    </div>
  );
}
