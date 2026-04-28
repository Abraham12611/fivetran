"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash } from "@phosphor-icons/react";
import type { ComplianceRule, AlertSeverity } from "@/types";

interface RuleFormModalProps {
  rule?: ComplianceRule | null;
  onSave: (data: Partial<ComplianceRule>) => Promise<void>;
  onClose: () => void;
}

const severityOptions: AlertSeverity[] = ["critical", "high", "medium", "low"];
const categoryOptions = [
  "Insider Trading",
  "Market Manipulation",
  "Securities Violations",
  "Regulatory Compliance",
  "Prohibited Language",
  "PII Disclosure",
  "Threats",
  "Custom",
];
const jurisdictionOptions = ["United States", "European Union", "Global", "US & EU"];

export default function RuleFormModal({ rule, onSave, onClose }: RuleFormModalProps) {
  const isEditing = !!rule;

  const [code, setCode] = useState(rule?.code || "");
  const [name, setName] = useState(rule?.name || "");
  const [description, setDescription] = useState(rule?.description || "");
  const [category, setCategory] = useState(rule?.category || "Custom");
  const [severity, setSeverity] = useState<AlertSeverity>(rule?.severity || "medium");
  const [riskScore, setRiskScore] = useState(rule?.risk_score ?? 50);
  const [jurisdiction, setJurisdiction] = useState(rule?.jurisdiction || "Global");
  const [status, setStatus] = useState(rule?.status || "active");
  const [regulationName, setRegulationName] = useState(rule?.regulation_name || "");
  const [regulationCode, setRegulationCode] = useState(rule?.regulation_code || "");
  const [keywords, setKeywords] = useState<string[]>(rule?.keywords || [""]);
  const [saving, setSaving] = useState(false);

  const addKeyword = () => setKeywords([...keywords, ""]);
  const removeKeyword = (idx: number) => setKeywords(keywords.filter((_, i) => i !== idx));
  const updateKeyword = (idx: number, value: string) => {
    const updated = [...keywords];
    updated[idx] = value;
    setKeywords(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const filteredKeywords = keywords.filter((k) => k.trim() !== "");
    if (filteredKeywords.length === 0) {
      setSaving(false);
      return;
    }

    await onSave({
      code: code.toUpperCase().replace(/\s+/g, "_"),
      name,
      description,
      category,
      severity,
      risk_score: riskScore,
      jurisdiction,
      status: status as "active" | "inactive",
      version: rule?.version || "v1",
      regulation_name: regulationName || null,
      regulation_code: regulationCode || null,
      keywords: filteredKeywords,
    });

    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-bg-content rounded-[12px] w-full max-w-[600px] max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-subtle sticky top-0 bg-bg-content z-10 rounded-t-[12px]">
          <h2 className="text-[16px] font-semibold text-text-primary">
            {isEditing ? "Edit Compliance Rule" : "Create Compliance Rule"}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-bg-hover">
            <X size={16} className="text-text-tertiary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Code + Name */}
          <div className="grid grid-cols-[140px_1fr] gap-3">
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Rule Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CUSTOM_001"
                required
                className="w-full px-2.5 py-1.5 text-[13px] font-mono text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Rule Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Unauthorized Disclosure"
                required
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-medium text-text-secondary mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this rule detects..."
              required
              rows={2}
              className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20 resize-none"
            />
          </div>

          {/* Category + Severity + Risk Score */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] focus:outline-none"
              >
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as AlertSeverity)}
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] focus:outline-none"
              >
                {severityOptions.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Risk Score (0–100)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={riskScore}
                onChange={(e) => setRiskScore(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
              />
            </div>
          </div>

          {/* Jurisdiction + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Jurisdiction</label>
              <select
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] focus:outline-none"
              >
                {jurisdictionOptions.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Regulation */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Regulation Name (optional)</label>
              <input
                type="text"
                value={regulationName}
                onChange={(e) => setRegulationName(e.target.value)}
                placeholder="e.g., Securities Exchange Act"
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">Regulation Code (optional)</label>
              <input
                type="text"
                value={regulationCode}
                onChange={(e) => setRegulationCode(e.target.value)}
                placeholder="e.g., SEA Section 10(b)"
                className="w-full px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
              />
            </div>
          </div>

          {/* Keywords */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-medium text-text-secondary">Detection Keywords</label>
              <button
                type="button"
                onClick={addKeyword}
                className="flex items-center gap-1 text-[11px] text-accent-cta hover:text-accent-cta-hover font-medium"
              >
                <Plus size={10} weight="bold" />
                Add Keyword
              </button>
            </div>
            <div className="space-y-1.5">
              {keywords.map((kw, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={kw}
                    onChange={(e) => updateKeyword(idx, e.target.value)}
                    placeholder="Enter keyword or phrase..."
                    className="flex-1 px-2.5 py-1.5 text-[13px] text-text-primary bg-bg-content border border-border-default rounded-[6px] placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
                  />
                  {keywords.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeKeyword(idx)}
                      className="p-1 rounded hover:bg-red-50 text-text-placeholder hover:text-red-500 transition-colors"
                    >
                      <Trash size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : isEditing ? "Update Rule" : "Create Rule"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-[13px] font-medium text-text-secondary border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
