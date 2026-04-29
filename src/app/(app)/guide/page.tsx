"use client";

import { useState } from "react";
import {
  CheckCircle,
  Circle,
  CaretDown,
  CaretRight,
  Key,
  ShieldCheck,
  Microphone,
  Bell,
} from "@phosphor-icons/react";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";

interface Step {
  id: string;
  title: string;
  description: string;
  icon: typeof Key;
  href?: string;
  details: string;
}

const steps: Step[] = [
  {
    id: "account",
    title: "Create your account",
    description: "Sign up and log in to FiveTran",
    icon: CheckCircle,
    details:
      "You've already completed this step by creating your account and signing in.",
  },
  {
    id: "apikey",
    title: "Configure your ElevenLabs API key",
    description: "Add your API key in Settings to enable transcription",
    icon: Key,
    href: "/settings",
    details:
      "Go to Settings → API Keys and verify your ElevenLabs API key is configured. Click 'Test Connection' to verify it works.",
  },
  {
    id: "rules",
    title: "Review default compliance rules",
    description: "Check the 16 pre-configured compliance rules",
    icon: ShieldCheck,
    href: "/compliance",
    details:
      "Navigate to the Compliance page to see all 16 pre-configured rules covering insider trading, market manipulation, PII disclosure, and more. Click any rule to see its details and detection keywords.",
  },
  {
    id: "recording",
    title: "Make your first recording",
    description: "Record live audio or upload a file for transcription",
    icon: Microphone,
    href: "/recordings",
    details:
      "Go to Recordings and click the Record button to start a live recording, or click 'Upload Audio' to transcribe an existing file. The system will automatically detect compliance violations in real-time.",
  },
  {
    id: "alert",
    title: "Review your first alert",
    description: "Check the Alerts Center for any detected violations",
    icon: Bell,
    href: "/alerts",
    details:
      "After making a recording, check the Alerts Center to see any compliance violations that were detected. You can review, escalate, or dismiss each alert.",
  },
];

export default function GuidePage() {
  const [expanded, setExpanded] = useState<string | null>("apikey");
  const [completed, setCompleted] = useState<Set<string>>(
    new Set(["account"])
  );

  const toggleStep = (id: string) => {
    setExpanded(expanded === id ? null : id);
  };

  const toggleComplete = (id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div>
      <PageHeader
        title="Guide"
        subtitle="Get started with FiveTran in 5 easy steps"
      />

      {/* Progress */}
      <div className="bg-bg-content border border-border-subtle rounded-[10px] p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-medium text-text-primary">
            Setup Progress
          </span>
          <span className="text-[12px] text-text-tertiary">
            {completed.size} of {steps.length} completed
          </span>
        </div>
        <div className="w-full h-2 bg-bg-app rounded-full overflow-hidden">
          <div
            className="h-full bg-accent-cta rounded-full transition-all duration-300"
            style={{
              width: `${(completed.size / steps.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {steps.map((step) => {
          const isComplete = completed.has(step.id);
          const isExpanded = expanded === step.id;
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className="bg-bg-content border border-border-subtle rounded-[10px] overflow-hidden"
            >
              <button
                onClick={() => toggleStep(step.id)}
                className="w-full flex items-center gap-3 p-4 hover:bg-bg-hover/50 transition-colors text-left"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleComplete(step.id);
                  }}
                  className="flex-shrink-0"
                >
                  {isComplete ? (
                    <CheckCircle
                      size={20}
                      weight="fill"
                      className="text-accent-cta"
                    />
                  ) : (
                    <Circle size={20} className="text-border-default" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <span
                    className={`text-[13px] font-medium block ${
                      isComplete
                        ? "text-text-tertiary line-through"
                        : "text-text-primary"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="text-[11px] text-text-tertiary">
                    {step.description}
                  </span>
                </div>
                {isExpanded ? (
                  <CaretDown size={14} className="text-text-tertiary" />
                ) : (
                  <CaretRight size={14} className="text-text-tertiary" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 pl-[52px]">
                  <p className="text-[12px] text-text-secondary leading-relaxed mb-3">
                    {step.details}
                  </p>
                  {step.href && (
                    <Link
                      href={step.href}
                      className="text-[12px] font-medium text-accent-cta hover:text-accent-cta-hover"
                    >
                      Go to {step.title.split(" ").slice(-1)} →
                    </Link>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
