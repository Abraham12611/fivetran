"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ClipboardText,
  ShieldCheck,
  Warning,
  Bell,
  ChartLine,
  Gear,
  Export,
  MagnifyingGlass,
  X,
  Plus,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import PageHeader from "@/components/ui/PageHeader";
import SeverityBadge from "@/components/ui/SeverityBadge";
import RuleFormModal from "@/components/compliance/RuleFormModal";
import type { ComplianceRule, AlertSeverity } from "@/types";
import Link from "next/link";
import toast from "react-hot-toast";

export default function CompliancePage() {
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRule, setSelectedRule] = useState<ComplianceRule | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState<ComplianceRule | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const supabase = createClient();

  const fetchRules = useCallback(async () => {
    const { data } = await supabase
      .from("compliance_rules")
      .select("*")
      .order("risk_score", { ascending: false });
    if (data) setRules(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchRules();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // CREATE
  const handleCreate = async (data: Partial<ComplianceRule>) => {
    const { error } = await supabase.from("compliance_rules").insert(data);
    if (error) {
      toast.error(`Failed to create rule: ${error.message}`);
      return;
    }
    toast.success("Rule created successfully");
    setShowForm(false);
    fetchRules();
  };

  // UPDATE
  const handleUpdate = async (data: Partial<ComplianceRule>) => {
    if (!editingRule) return;
    const { error } = await supabase
      .from("compliance_rules")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", editingRule.id);
    if (error) {
      toast.error(`Failed to update rule: ${error.message}`);
      return;
    }
    toast.success("Rule updated successfully");
    setEditingRule(null);
    fetchRules();
  };

  // DELETE
  const handleDelete = async (ruleId: string) => {
    const { error } = await supabase
      .from("compliance_rules")
      .delete()
      .eq("id", ruleId);
    if (error) {
      toast.error(`Failed to delete rule: ${error.message}`);
      return;
    }
    toast.success("Rule deleted");
    setDeletingId(null);
    setSelectedRule(null);
    fetchRules();
  };

  // TOGGLE STATUS
  const handleToggleStatus = async (rule: ComplianceRule) => {
    const newStatus = rule.status === "active" ? "inactive" : "active";
    const { error } = await supabase
      .from("compliance_rules")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", rule.id);
    if (error) {
      toast.error("Failed to update status");
      return;
    }
    toast.success(`Rule ${newStatus === "active" ? "activated" : "deactivated"}`);
    fetchRules();
  };

  const activeRules = rules.filter((r) => r.status === "active");
  const highPriority = rules.filter((r) => r.severity === "critical" || r.severity === "high");

  const severityDist = {
    critical: rules.filter((r) => r.severity === "critical").length,
    high: rules.filter((r) => r.severity === "high").length,
    medium: rules.filter((r) => r.severity === "medium").length,
    low: rules.filter((r) => r.severity === "low").length,
  };

  const categories = rules.reduce<Record<string, { rules: ComplianceRule[]; maxScore: number }>>((acc, rule) => {
    if (!acc[rule.category]) acc[rule.category] = { rules: [], maxScore: 0 };
    acc[rule.category].rules.push(rule);
    acc[rule.category].maxScore = Math.max(acc[rule.category].maxScore, rule.risk_score);
    return acc;
  }, {});

  const filtered = rules.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
  });

  const riskBarColor = (score: number) => {
    if (score >= 80) return "bg-red-500";
    if (score >= 60) return "bg-orange-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-blue-500";
  };

  return (
    <div>
      <PageHeader
        title="Compliance Rules Engine"
        subtitle="Monitor and manage compliance rules for voice recordings. Powered by ElevenLabs Scribe V2 and AI detection."
        action={
          <button
            onClick={() => { setEditingRule(null); setShowForm(true); }}
            className="px-4 py-2 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[9999px] hover:bg-accent-cta-hover transition-colors inline-flex items-center gap-1.5"
          >
            <Plus size={14} weight="bold" />
            New Rule
          </button>
        }
      />

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-bg-app rounded-[10px] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
              <div className="w-9 h-9 rounded-[8px] bg-blue-50 flex items-center justify-center mb-3">
                <ClipboardText size={18} className="text-blue-600" />
              </div>
              <div className="text-[24px] font-semibold text-text-primary">{rules.length}</div>
              <div className="text-[12px] text-text-tertiary">Total Rules</div>
              <div className="text-[11px] text-text-placeholder mt-0.5">Compliance rules configured</div>
            </div>
            <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
              <div className="w-9 h-9 rounded-[8px] bg-green-50 flex items-center justify-center mb-3">
                <ShieldCheck size={18} className="text-green-600" />
              </div>
              <div className="text-[24px] font-semibold text-text-primary">{activeRules.length}</div>
              <div className="text-[12px] text-text-tertiary">Active Rules</div>
              <div className="text-[11px] text-text-placeholder mt-0.5">Currently monitoring</div>
            </div>
            <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
              <div className="w-9 h-9 rounded-[8px] bg-red-50 flex items-center justify-center mb-3">
                <Warning size={18} className="text-red-600" />
              </div>
              <div className="text-[24px] font-semibold text-text-primary">{highPriority.length}</div>
              <div className="text-[12px] text-text-tertiary">High Priority</div>
              <div className="text-[11px] text-text-placeholder mt-0.5">Critical & high severity</div>
            </div>
          </div>

          {/* Severity Distribution */}
          <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5 mb-6">
            <h3 className="text-[14px] font-medium text-text-primary mb-4">Severity Distribution</h3>
            <div className="flex items-end justify-around">
              {(["critical", "high", "medium", "low"] as const).map((sev) => {
                const dotColor = sev === "critical" ? "bg-red-500" : sev === "high" ? "bg-orange-500" : sev === "medium" ? "bg-yellow-500" : "bg-blue-500";
                const textColor = sev === "critical" ? "text-red-600" : sev === "high" ? "text-orange-600" : sev === "medium" ? "text-yellow-600" : "text-blue-600";
                return (
                  <div key={sev} className="text-center">
                    <div className={`w-2 h-2 rounded-full ${dotColor} mx-auto mb-1`} />
                    <div className={`text-[20px] font-semibold ${textColor}`}>{severityDist[sev]}</div>
                    <div className="text-[11px] text-text-tertiary capitalize">{sev}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Categories + Quick Actions */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
              <h3 className="text-[14px] font-medium text-text-primary mb-3">Rules by Category</h3>
              <div className="space-y-2">
                {Object.entries(categories).map(([cat, data]) => (
                  <div key={cat} className="flex items-center justify-between py-1.5 border-b border-border-subtle last:border-0">
                    <span className="text-[13px] text-text-primary">{cat}</span>
                    <div className="text-right">
                      <span className="text-[11px] text-text-tertiary">{data.rules.length} rule{data.rules.length !== 1 ? "s" : ""}</span>
                      <div className="text-[13px] font-medium text-text-primary">{data.maxScore}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
              <h3 className="text-[14px] font-medium text-text-primary mb-3">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/alerts" className="flex items-center gap-2.5 p-3 rounded-[8px] border border-border-subtle hover:bg-bg-hover transition-colors">
                  <div className="w-8 h-8 rounded-[6px] bg-red-50 flex items-center justify-center"><Bell size={16} className="text-red-500" /></div>
                  <div><div className="text-[12px] font-medium text-text-primary">View Alerts</div><div className="text-[11px] text-text-tertiary">Recent violations</div></div>
                </Link>
                <button onClick={() => { setEditingRule(null); setShowForm(true); }} className="flex items-center gap-2.5 p-3 rounded-[8px] border border-border-subtle hover:bg-bg-hover transition-colors text-left">
                  <div className="w-8 h-8 rounded-[6px] bg-orange-50 flex items-center justify-center"><Gear size={16} className="text-orange-500" /></div>
                  <div><div className="text-[12px] font-medium text-text-primary">Configure Rules</div><div className="text-[11px] text-text-tertiary">Add or modify</div></div>
                </button>
                <div className="flex items-center gap-2.5 p-3 rounded-[8px] border border-border-subtle opacity-60">
                  <div className="w-8 h-8 rounded-[6px] bg-green-50 flex items-center justify-center"><ChartLine size={16} className="text-green-500" /></div>
                  <div><div className="text-[12px] font-medium text-text-primary">Analytics</div><div className="text-[11px] text-text-tertiary">Trends & insights</div></div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-[8px] border border-border-subtle opacity-60">
                  <div className="w-8 h-8 rounded-[6px] bg-blue-50 flex items-center justify-center"><Export size={16} className="text-blue-500" /></div>
                  <div><div className="text-[12px] font-medium text-text-primary">Export Report</div><div className="text-[11px] text-text-tertiary">PDF/CSV export</div></div>
                </div>
              </div>
            </div>
          </div>

          {/* Regulatory Coverage */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { badge: "US", label: "SEC / FINRA", sub: "United States", color: "bg-green-100 text-green-700" },
              { badge: "EU", label: "MiFID II / GDPR", sub: "European Union", color: "bg-blue-100 text-blue-700" },
              { badge: "GLOBAL", label: "PCI DSS / HIPAA", sub: "Global Standards", color: "bg-red-100 text-red-700" },
            ].map((reg) => (
              <div key={reg.badge} className="bg-bg-content border border-border-subtle rounded-[10px] p-4 text-center">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${reg.color} inline-block mb-2`}>{reg.badge}</span>
                <div className="text-[14px] font-medium text-text-primary">{reg.label}</div>
                <div className="text-[11px] text-text-tertiary">{reg.sub}</div>
              </div>
            ))}
          </div>

          {/* All Compliance Rules Table */}
          <div className="bg-bg-content border border-border-subtle rounded-[10px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-medium text-text-primary">All Compliance Rules ({rules.length})</h3>
              <div className="relative">
                <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-placeholder" />
                <input
                  type="text"
                  placeholder="Search rules by name, code, or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-[12px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 w-[300px]"
                />
              </div>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-[90px_1fr_100px_75px_70px_90px_55px_70px] gap-2 pb-2 border-b border-border-subtle">
              {["Rule Code", "Name", "Category", "Severity", "Risk", "Jurisdiction", "Status", "Actions"].map((h) => (
                <span key={h} className="text-[10px] font-medium text-text-tertiary uppercase tracking-wider">{h}</span>
              ))}
            </div>

            {/* Table Rows */}
            {filtered.map((rule) => (
              <div
                key={rule.id}
                className="grid grid-cols-[90px_1fr_100px_75px_70px_90px_55px_70px] gap-2 py-2.5 border-b border-border-subtle hover:bg-bg-hover/50 transition-colors items-center"
              >
                <button onClick={() => setSelectedRule(rule)} className="text-[11px] font-mono text-accent-cta hover:underline text-left truncate">
                  {rule.code}
                </button>
                <button onClick={() => setSelectedRule(rule)} className="text-left min-w-0">
                  <span className="text-[12px] text-text-primary block truncate">{rule.name}</span>
                </button>
                <span className="text-[11px] text-text-secondary truncate">{rule.category}</span>
                <SeverityBadge severity={rule.severity as AlertSeverity} />
                <div className="flex items-center gap-1">
                  <span className="text-[12px] font-medium text-text-primary">{rule.risk_score}</span>
                  <div className="w-6 h-1 bg-bg-app rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${riskBarColor(rule.risk_score)}`} style={{ width: `${rule.risk_score}%` }} />
                  </div>
                </div>
                <span className="text-[10px] text-text-tertiary truncate">{rule.jurisdiction}</span>
                <button
                  onClick={() => handleToggleStatus(rule)}
                  className={`text-[10px] font-medium ${rule.status === "active" ? "text-green-600" : "text-text-tertiary"}`}
                >
                  {rule.status === "active" ? "Active" : "Off"}
                </button>
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => { setEditingRule(rule); setShowForm(true); }}
                    className="p-1 rounded hover:bg-bg-hover text-text-placeholder hover:text-text-primary transition-colors"
                    title="Edit"
                  >
                    <PencilSimple size={13} />
                  </button>
                  <button
                    onClick={() => setDeletingId(rule.id)}
                    className="p-1 rounded hover:bg-red-50 text-text-placeholder hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    <Trash size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Rule Detail Modal */}
      {selectedRule && !showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setSelectedRule(null)}>
          <div className="bg-bg-content rounded-[12px] w-full max-w-[520px] max-h-[80vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between p-5 border-b border-border-subtle">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                  <ShieldCheck size={16} className="text-red-500" />
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-text-primary">{selectedRule.name}</h2>
                  <p className="text-[12px] text-text-tertiary font-mono">{selectedRule.code}</p>
                </div>
              </div>
              <button onClick={() => setSelectedRule(null)} className="p-1 rounded hover:bg-bg-hover"><X size={16} className="text-text-tertiary" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-bg-app rounded-[8px] p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={selectedRule.severity as AlertSeverity} />
                    <span className="text-[12px] text-text-secondary">{selectedRule.category}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-[28px] font-semibold text-text-primary leading-none">{selectedRule.risk_score}</div>
                    <div className="text-[11px] text-text-tertiary">Risk Score</div>
                  </div>
                </div>
                <p className="text-[13px] text-text-secondary leading-relaxed">{selectedRule.description}</p>
                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-border-subtle">
                  <div><div className="text-[11px] text-text-tertiary">Category</div><div className="text-[13px] text-text-primary font-medium">{selectedRule.category}</div></div>
                  <div><div className="text-[11px] text-text-tertiary">Jurisdiction</div><div className="text-[13px] text-text-primary font-medium">{selectedRule.jurisdiction}</div></div>
                  <div><div className="text-[11px] text-text-tertiary">Status</div><span className={`text-[13px] font-medium ${selectedRule.status === "active" ? "text-green-600" : "text-text-tertiary"}`}>{selectedRule.status === "active" ? "Active" : "Inactive"}</span></div>
                  <div><div className="text-[11px] text-text-tertiary">Version</div><div className="text-[13px] text-text-primary font-medium">{selectedRule.version}</div></div>
                </div>
              </div>
              {selectedRule.regulation_name && (
                <div>
                  <h4 className="text-[12px] font-medium text-text-secondary mb-2">📄 Regulation</h4>
                  <div className="bg-bg-app rounded-[8px] p-3">
                    <div className="text-[13px] text-text-primary font-medium">{selectedRule.regulation_name}</div>
                    {selectedRule.regulation_code && <div className="text-[12px] text-text-tertiary font-mono mt-0.5">{selectedRule.regulation_code}</div>}
                  </div>
                </div>
              )}
              <div>
                <h4 className="text-[12px] font-medium text-text-secondary mb-2">⚠ Detection Keywords</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRule.keywords.map((kw, i) => (
                    <span key={i} className="text-[11px] text-text-secondary bg-bg-app px-2 py-1 rounded-[4px] border border-border-subtle">{kw}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-5 pt-0 flex gap-2">
              <button
                onClick={() => { setEditingRule(selectedRule); setShowForm(true); setSelectedRule(null); }}
                className="flex-1 py-2.5 text-[13px] font-medium text-text-primary border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <PencilSimple size={14} /> Edit Rule
              </button>
              <button
                onClick={() => setSelectedRule(null)}
                className="flex-1 py-2.5 text-[13px] font-medium text-text-inverted bg-accent-primary rounded-[8px] hover:bg-accent-primary-hover transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {showForm && (
        <RuleFormModal
          rule={editingRule}
          onSave={editingRule ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditingRule(null); }}
        />
      )}

      {/* Delete Confirmation */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setDeletingId(null)}>
          <div className="bg-bg-content rounded-[12px] w-full max-w-[400px] p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-[16px] font-semibold text-text-primary mb-2">Delete Rule</h3>
            <p className="text-[13px] text-text-secondary mb-5">
              Are you sure you want to delete this compliance rule? This action cannot be undone. Existing alerts linked to this rule will also be removed.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleDelete(deletingId)}
                className="flex-1 py-2.5 text-[13px] font-medium text-white bg-red-600 rounded-[8px] hover:bg-red-700 transition-colors"
              >
                Delete Rule
              </button>
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 py-2.5 text-[13px] font-medium text-text-secondary border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
