"use client";

import { useEffect, useRef } from "react";
import { FileText } from "@phosphor-icons/react";
import SeverityBadge from "@/components/ui/SeverityBadge";
import type { LiveSegment } from "@/types";

interface LiveTranscriptionProps {
  segments: LiveSegment[];
  isRecording: boolean;
}

export default function LiveTranscription({
  segments,
  isRecording,
}: LiveTranscriptionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [segments]);

  const hasContent = segments.length > 0;

  return (
    <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5 flex flex-col h-full">
      {/* Header */}
      <div className="mb-4">
        <span className="text-[13px] font-medium text-text-primary">
          Live Transcription
        </span>
        <p className="text-[11px] text-text-tertiary">
          Real-time speech to text
        </p>
      </div>

      {/* Content */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[200px] max-h-[400px] overflow-y-auto"
      >
        {!hasContent ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className="w-12 h-12 rounded-[10px] bg-bg-app flex items-center justify-center mb-3 relative">
              <FileText size={24} className="text-text-tertiary" />
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center">
                <span className="text-[8px] text-white font-bold">⚡</span>
              </div>
            </div>
            <p className="text-[13px] font-medium text-text-primary mb-1">
              Ready to transcribe
            </p>
            <p className="text-[11px] text-text-tertiary max-w-[200px]">
              Click the record button to start converting your speech to text in
              real-time
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {segments.map((segment, i) => (
              <div
                key={i}
                className={`rounded-[6px] px-3 py-2 ${
                  segment.violations && segment.violations.length > 0
                    ? "border-l-3 border-l-severity-critical bg-red-50/50"
                    : ""
                }`}
              >
                {segment.speaker_id && (
                  <span className="text-[11px] font-medium text-accent-cta mr-2">
                    {segment.speaker_id}
                  </span>
                )}
                <span
                  className={`text-[13px] leading-relaxed ${
                    segment.is_partial
                      ? "text-text-tertiary italic"
                      : "text-text-primary"
                  }`}
                >
                  {segment.text}
                </span>
                {segment.violations && segment.violations.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {segment.violations.map((v, vi) => (
                      <SeverityBadge key={vi} severity={v.severity} />
                    ))}
                    <span className="text-[11px] text-text-secondary ml-1">
                      {segment.violations[0].rule_name}
                    </span>
                  </div>
                )}
              </div>
            ))}
            {isRecording && (
              <div className="flex items-center gap-1.5 px-3 py-1">
                <div className="flex gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-text-tertiary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1 h-1 rounded-full bg-text-tertiary animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1 h-1 rounded-full bg-text-tertiary animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span className="text-[11px] text-text-tertiary">Listening...</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
