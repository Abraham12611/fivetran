"use client";

import { useState } from "react";
import { CheckCircle, XCircle } from "@phosphor-icons/react";
import PageHeader from "@/components/ui/PageHeader";
import toast from "react-hot-toast";

const tabs = ["General", "API Keys", "Notifications", "Team"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("General");
  const [orgName, setOrgName] = useState("My Organization");
  const [timezone, setTimezone] = useState("America/New_York");
  const [apiKeyValid, setApiKeyValid] = useState<boolean | null>(null);
  const [testing, setTesting] = useState(false);

  // Notification toggles
  const [emailCritical, setEmailCritical] = useState(true);
  const [emailHigh, setEmailHigh] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [dailySummary, setDailySummary] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState(true);

  const testApiKey = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/test-elevenlabs", { method: "POST" });
      const data = await res.json();
      setApiKeyValid(data.valid);
      toast.success(data.valid ? "API key is valid" : "API key is invalid");
    } catch {
      setApiKeyValid(false);
      toast.error("Failed to test API key");
    }
    setTesting(false);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Manage your organization and application settings"
      />

      {/* Tab Bar */}
      <div className="flex gap-0.5 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 text-[13px] rounded-[6px] transition-colors duration-[120ms] ${
              activeTab === tab
                ? "bg-bg-selected text-text-primary font-medium"
                : "text-text-secondary hover:bg-bg-hover"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* General Tab */}
      {activeTab === "General" && (
        <div className="space-y-5 max-w-[500px]">
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
              Organization Name
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3 py-2 text-[14px] text-text-primary bg-bg-content border border-border-default rounded-[8px] focus:outline-none focus:ring-2 focus:ring-accent-primary/20"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 text-[14px] text-text-primary bg-bg-content border border-border-default rounded-[8px] focus:outline-none"
            >
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="Europe/London">GMT / UTC</option>
              <option value="Europe/Berlin">Central European Time (CET)</option>
            </select>
          </div>
          <button
            onClick={() => toast.success("Settings saved")}
            className="px-4 py-2 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors"
          >
            Save Changes
          </button>
        </div>
      )}

      {/* API Keys Tab */}
      {activeTab === "API Keys" && (
        <div className="space-y-5 max-w-[500px]">
          <div>
            <label className="block text-[12px] font-medium text-text-secondary mb-1.5">
              ElevenLabs API Key
            </label>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value="sk_••••••••••••••••••••3ada"
                readOnly
                className="flex-1 px-3 py-2 text-[14px] text-text-primary bg-bg-app border border-border-default rounded-[8px] font-mono"
              />
              {apiKeyValid !== null && (
                apiKeyValid ? (
                  <CheckCircle size={20} weight="fill" className="text-green-500" />
                ) : (
                  <XCircle size={20} weight="fill" className="text-red-500" />
                )
              )}
            </div>
          </div>
          <button
            onClick={testApiKey}
            disabled={testing}
            className="px-4 py-2 text-[13px] font-medium text-text-primary border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors disabled:opacity-50"
          >
            {testing ? "Testing..." : "Test Connection"}
          </button>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === "Notifications" && (
        <div className="space-y-4 max-w-[500px]">
          {[
            { label: "Email alerts for Critical violations", value: emailCritical, set: setEmailCritical },
            { label: "Email alerts for High violations", value: emailHigh, set: setEmailHigh },
            { label: "In-app notifications for all violations", value: inAppNotifs, set: setInAppNotifs },
            { label: "Daily compliance summary email", value: dailySummary, set: setDailySummary },
            { label: "Weekly compliance report email", value: weeklySummary, set: setWeeklySummary },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-2">
              <span className="text-[13px] text-text-primary">{item.label}</span>
              <button
                onClick={() => item.set(!item.value)}
                className={`w-9 h-5 rounded-full transition-colors duration-[180ms] relative ${
                  item.value ? "bg-accent-cta" : "bg-border-default"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-[180ms] ${
                    item.value ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
          <button
            onClick={() => toast.success("Notification preferences saved")}
            className="px-4 py-2 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors mt-4"
          >
            Save Preferences
          </button>
        </div>
      )}

      {/* Team Tab */}
      {activeTab === "Team" && (
        <div className="text-center py-12 bg-bg-app rounded-[10px]">
          <p className="text-[13px] text-text-tertiary">
            Team management is available through Supabase Auth.
          </p>
          <p className="text-[12px] text-text-placeholder mt-1">
            Invite team members via the Supabase dashboard.
          </p>
        </div>
      )}
    </div>
  );
}
