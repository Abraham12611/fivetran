"use client";

import Link from "next/link";
import { Microphone, Clock, CaretRight, MagnifyingGlass } from "@phosphor-icons/react";
import { formatDuration, formatDate } from "@/lib/utils";
import type { Recording } from "@/types";
import { useState } from "react";

interface RecordingsListProps {
  recordings: Recording[];
}

export default function RecordingsList({ recordings }: RecordingsListProps) {
  const [search, setSearch] = useState("");

  const filtered = recordings.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-medium text-text-primary">
          All Recordings
        </h2>
        <div className="relative">
          <MagnifyingGlass
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-placeholder"
          />
          <input
            type="text"
            placeholder="Search recordings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-[12px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary w-[200px]"
          />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-10">
          <Microphone size={28} className="text-text-placeholder mx-auto mb-2" />
          <p className="text-[13px] text-text-tertiary">
            {search ? "No recordings match your search" : "No recordings yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-0">
          {filtered.map((rec) => (
            <Link
              key={rec.id}
              href={`/recordings/${rec.id}`}
              className="flex items-center gap-3 py-3 px-2 -mx-2 rounded-[6px] hover:bg-bg-hover transition-colors duration-[120ms] group border-b border-border-subtle"
            >
              <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0">
                <Microphone size={14} weight="fill" className="text-orange-500" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[13px] font-medium text-text-primary block truncate">
                  {rec.name}
                </span>
                <span className="text-[11px] text-text-tertiary">
                  {formatDate(rec.created_at)}
                </span>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                <span className="text-[12px] text-text-tertiary flex items-center gap-1">
                  <Clock size={12} />
                  {formatDuration(rec.duration || 0)}
                </span>
                <span className="text-[12px] text-text-tertiary">
                  {rec.segment_count} segments
                </span>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-[4px] ${
                    rec.status === "completed"
                      ? "text-green-700 bg-green-50"
                      : rec.status === "processing"
                      ? "text-text-tertiary bg-bg-app"
                      : "text-red-700 bg-red-50"
                  }`}
                >
                  {rec.status}
                </span>
                <CaretRight
                  size={14}
                  className="text-text-placeholder opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
