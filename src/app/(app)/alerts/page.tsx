"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  WarningOctagon,
  WarningCircle,
  Lightning,
  Info,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import PageHeader from "@/components/ui/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import { formatRelativeTime } from "@/lib/utils";
import type { Alert, AlertSeverity, AlertStatus } from "@/types";

type AlertWithRule = Alert & {
  rule?: { name: string; code: string; category: string };
  recording?: { name: string };
};

const severityCards = [
  { key: "critical" as const, label: "Critical", sub: "Immediate action required", icon: WarningOctagon, color: "text-severity-critical", bg: "bg-red-50" },
  { key: "high" as const, label: "High", sub: "Review recommended", icon: WarningCircle, color: "text-severity-high", bg: "bg-orange-50" },
  { key: "medium" as const, label: "Medium", sub: "Minor issues detected", icon: Lightning, color: "text-severity-medium", bg: "bg-yellow-50" },
  { key: "low" as const, label: "Low", sub: "Informational alerts", icon: Info, color: "text-severity-low", bg: "bg-blue-50" },
];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertWithRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const supabase = createClient();

  useEffect(() => {
    async function fetchAlerts() {
      const { data } = await supabase
        .from("alerts")
        .select("*, rule:compliance_rules(name, code, category), recording:recordings(name)")
        .order("created_at", { ascending: false });

      if (data) setAlerts(data as AlertWithRule[]);
      setLoading(false);
    }
    fetchAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = {
    critical: alerts.filter((a) => a.severity === "critical").length,
    high: alerts.filter((a) => a.severity === "high").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    low: alerts.filter((a) => a.severity === "low").length,
  };

  const filtered = alerts.filter((a) => {
    if (severityFilter !== "all" && a.severity !== severityFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        a.matched_keyword.toLowerCase().includes(q) ||
        a.context.toLowerCase().includes(q) ||
        a.rule?.name?.toLowerCase().includes(q) ||
        a.rule?.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleUpdateStatus = async (alertId: string, newStatus: AlertStatus) => {
    await supabase
      .from("alerts")
      .update({ status: newStatus, reviewed_at: new Date().toISOString() })
      .eq("id", alertId);

    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
  };

  return (
    <div>
      <PageHeader
        title="Alerts Center"
        subtitle="Monitor and manage compliance alerts"
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {severityCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              className="bg-bg-content border border-border-subtle rounded-[10px] p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] text-text-tertiary">{card.label}</span>
                <div className={`w-6 h-6 rounded-full ${card.bg} flex items-center justify-center`}>
                  <Icon size={14} weight="fill" className={card.color} />
                </div>
              </div>
              <div className={`text-[24px] font-semibold ${card.color}`}>
                {summary[card.key]}
              </div>
              <p className="text-[11px] text-text-tertiary mt-0.5">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-[280px]">
          <MagnifyingGlass
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-placeholder"
          />
          <input
            type="text"
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[8px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
          />
        </div>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[8px] focus:outline-none"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[8px] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="escalated">Escalated</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {/* Alert List */}
      <div className="mb-2">
        <h3 className="text-[14px] font-medium text-text-primary">
          All Alerts ({filtered.length})
        </h3>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-bg-app rounded-[8px] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-bg-content border border-border-subtle rounded-[10px]">
          <Info size={28} className="text-text-placeholder mx-auto mb-2" />
          <p className="text-[13px] text-text-tertiary">No alerts found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((alert) => (
            <div
              key={alert.id}
              className={`bg-bg-content border border-border-subtle rounded-[8px] p-4 border-l-3 ${
                alert.severity === "critical"
                  ? "border-l-severity-critical"
                  : alert.severity === "high"
                  ? "border-l-severity-high"
                  : alert.severity === "medium"
                  ? "border-l-severity-medium"
                  : "border-l-severity-low"
              }`}
            >
              {/* Line 1: Severity + Category + Time */}
              <div className="flex items-center gap-2 mb-1.5">
                <SeverityBadge severity={alert.severity as AlertSeverity} />
                <span className="text-[13px] font-medium text-text-primary">
                  {alert.rule?.category || "Unknown"}
                </span>
                <span className="text-[11px] text-text-tertiary">
                  {formatRelativeTime(alert.created_at)}
                </span>
                {alert.status === "new" && (
                  <span className="text-[10px] font-medium text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                    new
                  </span>
                )}
              </div>

              {/* Line 2: Session + Speaker */}
              <div className="text-[11px] text-text-tertiary mb-1">
                Session: {alert.recording?.name || alert.recording_id.slice(0, 8)}...
                {alert.speaker_id && (
                  <> · 👤 {alert.speaker_id}</>
                )}
                {alert.start_time != null && (
                  <> · {alert.start_time.toFixed(1)}s</>
                )}
              </div>

              {/* Line 3: Matched keyword */}
              <div className="text-[12px] text-text-primary mb-1">
                &quot;<span className="font-medium">{alert.matched_keyword}</span>&quot;
              </div>

              {/* Line 4: Context */}
              <p className="text-[12px] text-text-secondary line-clamp-2 mb-3">
                {alert.context}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Link
                  href={`/recordings/${alert.recording_id}`}
                  className="text-[11px] font-medium text-accent-cta hover:text-accent-cta-hover"
                >
                  View Recording →
                </Link>
                {alert.status === "new" && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(alert.id, "reviewed")}
                      className="text-[11px] font-medium text-text-secondary hover:text-text-primary px-2 py-0.5 rounded border border-border-subtle hover:bg-bg-hover transition-colors"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(alert.id, "escalated")}
                      className="text-[11px] font-medium text-orange-600 hover:text-orange-700 px-2 py-0.5 rounded border border-orange-200 hover:bg-orange-50 transition-colors"
                    >
                      Escalate
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(alert.id, "dismissed")}
                      className="text-[11px] font-medium text-text-tertiary hover:text-text-secondary px-2 py-0.5 rounded border border-border-subtle hover:bg-bg-hover transition-colors"
                    >
                      Dismiss
                    </button>
                  </>
                )}
                {alert.status !== "new" && (
                  <span className="text-[11px] text-text-tertiary capitalize">
                    {alert.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
