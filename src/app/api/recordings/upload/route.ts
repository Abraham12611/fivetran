import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getElevenLabsClient } from "@/lib/elevenlabs";
import { scanSegment, collectKeyterms } from "@/lib/compliance-engine";
import { generateRecordingName } from "@/lib/utils";
import type { ComplianceRule } from "@/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Upload audio to Supabase Storage
    const fileName = `${user.id}/${Date.now()}-${file.name}`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    let fileUrl: string | null = null;
    const { error: uploadError } = await supabase.storage
      .from("recordings")
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from("recordings")
        .getPublicUrl(fileName);
      fileUrl = urlData.publicUrl;
    }

    // Get active compliance rules for keyterm prompting
    const { data: rules } = await supabase
      .from("compliance_rules")
      .select("*")
      .eq("status", "active");

    const activeRules = (rules || []) as ComplianceRule[];
    const keyterms = collectKeyterms(activeRules);

    // We need a fresh File/Blob for the ElevenLabs API since we consumed the original
    const fileBlob = new Blob([fileBuffer], { type: file.type });
    const apiFile = new File([fileBlob], file.name, { type: file.type });

    // Call ElevenLabs Scribe V2 batch transcription with diarization
    const elevenlabs = getElevenLabsClient();
    const result = await elevenlabs.speechToText.convert({
      file: apiFile,
      modelId: "scribe_v2",
      languageCode: "eng",
      timestampsGranularity: "word",
      diarize: true,
      tagAudioEvents: true,
      keyterms: keyterms,
    });

    // The SDK returns words with camelCase fields:
    // { text, start?, end?, type, speakerId?, logprob, characters? }
    const words = (result.words || []) as unknown as SdkWord[];

    // Debug: log first few words to verify speaker IDs
    console.log(
      "First 5 words with speakers:",
      words.slice(0, 5).map((w) => ({
        text: w.text,
        speakerId: w.speakerId,
        start: w.start,
      }))
    );

    // Group words into segments by speaker
    const segments = groupWordsBySpeaker(words);
    const name = generateRecordingName();

    // Calculate duration from last word timestamp
    const lastWord = words[words.length - 1];
    const totalDuration = lastWord?.end || 0;

    // Get unique speakers
    const speakers = new Set(segments.map((s) => s.speakerId));

    // Create recording record
    const { data: recording, error: recError } = await supabase
      .from("recordings")
      .insert({
        name,
        user_id: user.id,
        duration: totalDuration,
        file_url: fileUrl,
        status: "completed",
        source: "upload",
        speaker_count: speakers.size || 1,
        segment_count: segments.length,
        language_code: result.languageCode || "eng",
      })
      .select()
      .single();

    if (recError || !recording) {
      console.error("Failed to create recording:", recError);
      return NextResponse.json(
        { error: "Failed to create recording" },
        { status: 500 }
      );
    }

    // Save transcript segments with word-level timestamps
    if (segments.length > 0) {
      await supabase.from("transcript_segments").insert(
        segments.map((s) => ({
          recording_id: recording.id,
          speaker_id: s.speakerId,
          text: s.text,
          start_time: s.startTime,
          end_time: s.endTime,
          is_partial: false,
          word_timestamps: s.words.map((w) => ({
            text: w.text,
            start: w.start ?? 0,
            end: w.end ?? 0,
            type: w.type || "word",
            speaker_id: w.speakerId || s.speakerId,
          })),
        }))
      );
    }

    // Run compliance engine on each segment
    console.log(`Running compliance scan on ${segments.length} segments against ${activeRules.length} rules`);
    const allViolations = [];
    for (const segment of segments) {
      const { violations } = scanSegment(
        segment.text,
        activeRules,
        segment.speakerId,
        segment.startTime,
        segment.endTime
      );
      if (violations.length > 0) {
        console.log(`Found ${violations.length} violations in segment: "${segment.text.substring(0, 80)}..."`);
        violations.forEach((v) => console.log(`  → ${v.severity}: ${v.rule_name} (keyword: "${v.matched_keyword}")`));
      }
      allViolations.push(...violations);
    }
    console.log(`Total violations found: ${allViolations.length}`);

    // Save alerts
    if (allViolations.length > 0) {
      await supabase.from("alerts").insert(
        allViolations.map((v) => ({
          recording_id: recording.id,
          rule_id: v.rule_id,
          severity: v.severity,
          status: "new",
          matched_keyword: v.matched_keyword,
          context: v.context,
          speaker_id: v.speaker_id,
          start_time: v.start_time,
          end_time: v.end_time,
          risk_score: v.risk_score,
        }))
      );
    }

    // Update compliance score
    const segmentsWithViolations = new Set(
      allViolations.map((v) => `${v.start_time}-${v.end_time}`)
    );
    const complianceScore =
      segments.length > 0
        ? ((segments.length - segmentsWithViolations.size) / segments.length) *
          100
        : 100;

    await supabase
      .from("recordings")
      .update({ compliance_score: complianceScore })
      .eq("id", recording.id);

    return NextResponse.json({
      recordingId: recording.id,
      name,
      status: "completed",
      segmentCount: segments.length,
      alertCount: allViolations.length,
      duration: totalDuration,
      speakerCount: speakers.size,
    });
  } catch (error) {
    console.error("Upload transcription error:", error);
    return NextResponse.json(
      { error: "Transcription failed" },
      { status: 500 }
    );
  }
}

// SDK word type — camelCase fields as returned by @elevenlabs/elevenlabs-js
interface SdkWord {
  text: string;
  start?: number;
  end?: number;
  type?: string;
  speakerId?: string;
  logprob?: number;
}

interface Segment {
  speakerId: string;
  text: string;
  startTime: number;
  endTime: number;
  words: SdkWord[];
}

function groupWordsBySpeaker(words: SdkWord[]): Segment[] {
  if (!words || words.length === 0) return [];

  const segments: Segment[] = [];
  let currentSpeaker = words[0].speakerId || "speaker_0";
  let currentWords: SdkWord[] = [];

  for (const word of words) {
    // Skip audio events (non-speech sounds)
    if (word.type === "audio_event") continue;

    const speaker = word.speakerId || "speaker_0";

    if (speaker !== currentSpeaker && currentWords.length > 0) {
      // Normalize: trim each word's text and join with single space
      const text = currentWords.map((w) => w.text.trim()).filter(Boolean).join(" ");
      segments.push({
        speakerId: currentSpeaker,
        text,
        startTime: currentWords[0].start || 0,
        endTime: currentWords[currentWords.length - 1].end || 0,
        words: currentWords,
      });
      currentWords = [];
      currentSpeaker = speaker;
    }

    currentWords.push(word);
  }

  // Push last segment
  if (currentWords.length > 0) {
    const text = currentWords.map((w) => w.text.trim()).filter(Boolean).join(" ");
    segments.push({
      speakerId: currentSpeaker,
      text,
      startTime: currentWords[0].start || 0,
      endTime: currentWords[currentWords.length - 1].end || 0,
      words: currentWords,
    });
  }

  return segments;
}
