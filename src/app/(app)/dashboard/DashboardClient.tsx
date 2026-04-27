"use client";

import Link from "next/link";
import {
  Microphone,
  CheckCircle,
  Warning,
  Clock,
  Plus,
  CaretRight,
} from "@phosphor-icons/react";
import MetricCard from "@/components/ui/MetricCard";
import { getGreeting, formatGreetingDate, formatDuration, formatDate } from "@/lib/utils";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Recording, DashboardStats } from "@/types";

interface DashboardClientProps {
  firstName: string;
}

export default function DashboardClient({ firstName }: DashboardClientProps) {
  const [stats, setStats] = useState<DashboardStats>({
    total_recordings: 0,
    total_recordings_delta: 0,
    compliance_rate: 0,
    compliance_rate_delta: 0,
    issues_detected: 0,
    issues_delta: 0,
    avg_duration: 0,
  });
  const [recordings, setRecordings] = useState<(Recording & { alert_count: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();

      // Fetch recordings
      const { data: recs } = await supabase
        .from("recordings")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      if (recs) {
        // Get alert counts for each recording
        const recsWithAlerts = await Promise.all(
          recs.map(async (rec) => {
            const { count } = await supabase
              .from("alerts")
              .select("*", { count: "exact", head: true })
              .eq("recording_id", rec.id);
            return { ...rec, alert_count: count || 0 };
          })
        );
        setRecordings(recsWithAlerts);

        // Calculate stats
        const totalRecordings = recs.length;
        const { count: totalAlerts } = await supabase
          .from("alerts")
          .select("*", { count: "exact", head: true });

        const recsWithNoIssues = recsWithAlerts.filter((r) => r.alert_count === 0).length;
        const complianceRate = totalRecordings > 0
          ? (recsWithNoIssues / totalRecordings) * 100
          : 100;

        const avgDuration = totalRecordings > 0
          ? recs.reduce((sum, r) => sum + (r.duration || 0), 0) / totalRecordings
          : 0;

        setStats({
          total_recordings: totalRecordings,
          total_recordings_delta: 0,
          compliance_rate: Math.round(complianceRate * 10) / 10,
          compliance_rate_delta: 0,
          issues_detected: totalAlerts || 0,
          issues_delta: 0,
          avg_duration: avgDuration,
        });
      }

      setLoading(false);
    }

    fetchData();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold text-text-primary leading-[1.3] tracking-[-0.01em]">
            {getGreeting()}, {firstName}!
          </h1>
          <p className="mt-0.5 text-[12px] text-text-secondary">
            {formatGreetingDate()}
          </p>
        </div>
        <Link
          href="/recordings"
          className="px-4 py-2 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[9999px] hover:bg-accent-cta-hover transition-colors duration-[120ms] inline-flex items-center gap-1.5"
        >
          <Plus size={14} weight="bold" />
          New Recording
        </Link>
      </div>

      {/* Metrics */}
      <div className="flex gap-4 mb-8">
        <MetricCard
          label="Total Recordings"
          value={stats.total_recordings}
          icon={Microphone}
          delta={stats.total_recordings_delta}
          subtext="vs last week"
        />
        <MetricCard
          label="Compliance Rate"
          value={`${stats.compliance_rate}%`}
          icon={CheckCircle}
          delta={stats.compliance_rate_delta}
          subtext="vs last week"
        />
        <MetricCard
          label="Issues Detected"
          value={stats.issues_detected}
          icon={Warning}
          delta={stats.issues_delta}
          subtext="vs last week"
        />
        <MetricCard
          label="Avg Duration"
          value={formatDuration(stats.avg_duration)}
          icon={Clock}
          subtext="Per recording"
        />
      </div>

      {/* Recent Recordings */}
      <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[14px] font-medium text-text-primary">
            Recent Recordings
          </h2>
          <Link
            href="/recordings"
            className="text-[12px] text-text-tertiary hover:text-text-secondary transition-colors"
          >
            See All
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-bg-app rounded-[8px] animate-pulse" />
            ))}
          </div>
        ) : recordings.length === 0 ? (
          <div className="text-center py-10">
            <Microphone size={32} className="text-text-placeholder mx-auto mb-3" />
            <p className="text-[13px] text-text-tertiary mb-1">No recordings yet</p>
            <p className="text-[12px] text-text-placeholder">
              Start your first recording to see compliance data
            </p>
          </div>
        ) : (
          <div>
            {/* Table Header */}
            <div className="grid grid-cols-[1fr_80px_140px_120px] gap-3 pb-2 border-b border-border-subtle">
              <span className="text-[12px] font-medium text-text-tertiary">Recording Name</span>
              <span className="text-[12px] font-medium text-text-tertiary">Duration</span>
              <span className="text-[12px] font-medium text-text-tertiary">Date</span>
              <span className="text-[12px] font-medium text-text-tertiary">Status</span>
            </div>

            {/* Table Rows */}
            {recordings.map((rec) => (
              <Link
                key={rec.id}
                href={`/recordings/${rec.id}`}
                className="grid grid-cols-[1fr_80px_140px_120px] gap-3 py-3 border-b border-border-subtle hover:bg-bg-hover transition-colors duration-[120ms] items-center group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-[6px] bg-orange-50 flex items-center justify-center flex-shrink-0">
                    <Microphone size={14} weight="fill" className="text-orange-500" />
                  </div>
                  <span className="text-[13px] text-text-primary truncate">
                    {rec.name}
                  </span>
                </div>
                <span className="text-[12px] text-text-tertiary">
                  {formatDuration(rec.duration || 0)}
                </span>
                <span className="text-[12px] text-text-tertiary">
                  {formatDate(rec.created_at)}
                </span>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[12px] font-medium ${
                      rec.alert_count > 0 ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {rec.alert_count > 0 ? "Issue Detected" : "Completed"}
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
    </div>
  );
}
