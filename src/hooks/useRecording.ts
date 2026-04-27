"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { scanSegment } from "@/lib/compliance-engine";
import type { ComplianceRule, LiveSegment, Violation } from "@/types";

interface UseRecordingOptions {
  rules: ComplianceRule[];
  onViolation?: (violation: Violation) => void;
}

export function useRecording({ rules, onViolation }: UseRecordingOptions) {
  const [segments, setSegments] = useState<LiveSegment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [duration, setDuration] = useState(0);
  const [allViolations, setAllViolations] = useState<Violation[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Duration timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startRecording = useCallback(async () => {
    setIsConnecting(true);
    setSegments([]);
    setDuration(0);
    setAllViolations([]);
    audioChunksRef.current = [];

    try {
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;

      // Start MediaRecorder for saving audio
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
      });
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.start(1000);
      mediaRecorderRef.current = mediaRecorder;

      // Connect to ElevenLabs Scribe V2 Realtime via WebSocket
      const ws = new WebSocket(
        `wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&api_key=${encodeURIComponent(process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || "")}`
      );

      ws.onopen = () => {
        setIsConnecting(false);
        setIsRecording(true);

        // Set up AudioContext to send PCM chunks
        const audioContext = new AudioContext({ sampleRate: 16000 });
        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const inputData = e.inputBuffer.getChannelData(0);
          // Convert float32 to int16
          const int16 = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]));
            int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
          // Convert to base64
          const bytes = new Uint8Array(int16.buffer);
          let binary = "";
          for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const base64 = btoa(binary);

          ws.send(
            JSON.stringify({
              message_type: "input_audio_chunk",
              audio_base_64: base64,
              sample_rate: 16000,
            })
          );
        };

        source.connect(processor);
        processor.connect(audioContext.destination);
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === "partial_transcript" && data.text) {
          setSegments((prev) => {
            const last = prev[prev.length - 1];
            if (last?.is_partial) {
              return [
                ...prev.slice(0, -1),
                { ...last, text: data.text },
              ];
            }
            return [...prev, { text: data.text, is_partial: true }];
          });
        }

        if (data.type === "committed_transcript" && data.text) {
          // Run compliance engine
          const { violations } = scanSegment(
            data.text,
            rules,
            data.speaker_id || "speaker_0"
          );

          if (violations.length > 0) {
            setAllViolations((prev) => [...prev, ...violations]);
            violations.forEach((v) => onViolation?.(v));
          }

          setSegments((prev) => {
            const withoutPartial = prev.filter((s) => !s.is_partial);
            return [
              ...withoutPartial,
              {
                text: data.text,
                speaker_id: data.speaker_id || "speaker_0",
                is_partial: false,
                violations: violations.length > 0 ? violations : undefined,
              },
            ];
          });
        }
      };

      ws.onerror = () => {
        setIsConnecting(false);
        setIsRecording(false);
      };

      ws.onclose = () => {
        setIsRecording(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Failed to start recording:", error);
      setIsConnecting(false);
    }
  }, [rules, onViolation]);

  const stopRecording = useCallback(async () => {
    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Stop MediaRecorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    // Stop microphone stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsRecording(false);

    // Create audio blob
    const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

    return {
      segments: segments.filter((s) => !s.is_partial),
      violations: allViolations,
      audioBlob,
      duration,
    };
  }, [segments, allViolations, duration]);

  const reset = useCallback(() => {
    setSegments([]);
    setDuration(0);
    setAllViolations([]);
    audioChunksRef.current = [];
  }, []);

  return {
    isRecording,
    isConnecting,
    segments,
    duration,
    violations: allViolations,
    startRecording,
    stopRecording,
    reset,
  };
}
