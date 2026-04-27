"use client";

import { Microphone, Stop, CircleNotch } from "@phosphor-icons/react";
import { cn, formatDuration } from "@/lib/utils";

interface VoiceRecorderProps {
  isRecording: boolean;
  isConnecting: boolean;
  duration: number;
  onStart: () => void;
  onStop: () => void;
}

export default function VoiceRecorder({
  isRecording,
  isConnecting,
  duration,
  onStart,
  onStop,
}: VoiceRecorderProps) {
  return (
    <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5 flex flex-col items-center">
      {/* Header */}
      <div className="flex items-center gap-2 self-start mb-6">
        <div className="w-7 h-7 rounded-full bg-red-50 flex items-center justify-center">
          <Microphone size={14} weight="fill" className="text-red-500" />
        </div>
        <div>
          <span className="text-[13px] font-medium text-text-primary">
            Voice Recorder
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                isRecording ? "bg-red-500 animate-pulse" : "bg-green-500"
              )}
            />
            <span className="text-[11px] text-text-tertiary">
              {isRecording ? "Recording..." : "Ready to Connect"}
            </span>
          </div>
        </div>
      </div>

      {/* Duration */}
      <div className="text-center mb-4">
        <span className="text-[11px] text-text-tertiary flex items-center gap-1 justify-center mb-1">
          ⏱ Duration
        </span>
        <span className="text-[32px] font-semibold text-text-primary tracking-tight">
          {formatDuration(duration)}
        </span>
      </div>

      {/* Waveform placeholder */}
      <div className="w-full h-8 mb-6 flex items-center justify-center gap-[2px]">
        {isRecording
          ? Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="w-[2px] bg-orange-400 rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 24 + 4}px`,
                  animationDelay: `${i * 50}ms`,
                  animationDuration: `${600 + Math.random() * 400}ms`,
                }}
              />
            ))
          : Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="w-[2px] h-[2px] bg-border-default rounded-full"
              />
            ))}
      </div>

      {/* Record/Stop Button */}
      <button
        onClick={isRecording ? onStop : onStart}
        disabled={isConnecting}
        className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-[180ms]",
          isRecording
            ? "bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/25"
            : "bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/25",
          isConnecting && "opacity-50 cursor-not-allowed"
        )}
      >
        {isConnecting ? (
          <CircleNotch size={24} weight="bold" className="text-white animate-spin" />
        ) : isRecording ? (
          <Stop size={24} weight="fill" className="text-white" />
        ) : (
          <Microphone size={24} weight="fill" className="text-white" />
        )}
      </button>
      <span className="text-[11px] text-text-tertiary mt-2 uppercase tracking-wider font-medium">
        {isConnecting ? "Connecting..." : isRecording ? "Stop" : "Record"}
      </span>
    </div>
  );
}
