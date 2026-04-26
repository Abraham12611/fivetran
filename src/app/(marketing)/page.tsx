import Link from "next/link";
import {
  Waveform,
  ShieldCheck,
  Users,
  CreditCard,
  Bell,
  ClipboardText,
  ArrowRight,
} from "@phosphor-icons/react/dist/ssr";

const features = [
  {
    icon: Waveform,
    title: "Real-Time Transcription",
    description: "Sub-150ms latency powered by ElevenLabs Scribe V2",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Detection",
    description: "16+ configurable rules across SEC, FINRA, MiFID II",
  },
  {
    icon: Users,
    title: "Speaker Identification",
    description: "Automatic diarization attributes every word to a speaker",
  },
  {
    icon: CreditCard,
    title: "Entity Detection",
    description: "PII and PCI data flagged automatically",
  },
  {
    icon: Bell,
    title: "Real-Time Alerts",
    description: "Instant notifications for critical violations",
  },
  {
    icon: ClipboardText,
    title: "Audit Trail",
    description: "Full transcripts with timestamps for regulatory review",
  },
];

const stats = [
  { value: "$3.5B+", label: "in fines since 2021" },
  { value: "3-5%", label: "of calls manually reviewed" },
  { value: "100%", label: "coverage with FiveTran" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-app">
      {/* Navbar */}
      <nav className="border-b border-border-subtle bg-bg-content/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-[5px] bg-accent-cta flex items-center justify-center">
              <Waveform size={14} weight="bold" className="text-white" />
            </div>
            <span className="text-[15px] font-semibold text-text-primary">FiveTran</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="px-3 py-1.5 text-[13px] font-medium text-text-primary border border-border-default rounded-[8px] hover:bg-bg-hover transition-colors duration-[120ms]"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="px-3 py-1.5 text-[13px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors duration-[120ms]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-6 pt-20 pb-16 text-center">
        <h1 className="text-[42px] font-semibold text-text-primary leading-[1.15] tracking-[-0.02em] max-w-[700px] mx-auto">
          Every call. Every word.{" "}
          <span className="text-accent-cta">Every second.</span>
        </h1>
        <p className="mt-5 text-[16px] text-text-secondary max-w-[540px] mx-auto leading-relaxed">
          Real-time voice compliance monitoring for financial services. Detect
          violations instantly, identify speakers, flag sensitive data.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/sign-up"
            className="px-5 py-2.5 text-[14px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors duration-[120ms] inline-flex items-center gap-2"
          >
            Get Started Free
            <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-[800px] mx-auto px-6 pb-16">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="text-center p-5 bg-bg-content border border-border-subtle rounded-[10px]"
            >
              <div className="text-[24px] font-semibold text-text-primary">
                {stat.value}
              </div>
              <div className="mt-1 text-[12px] text-text-tertiary">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-[900px] mx-auto px-6 pb-20">
        <h2 className="text-[20px] font-semibold text-text-primary text-center mb-10">
          Everything you need for voice compliance
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="p-5 bg-bg-content border border-border-subtle rounded-[10px]"
              >
                <div className="w-9 h-9 rounded-[8px] bg-bg-app flex items-center justify-center mb-3">
                  <Icon size={18} weight="regular" className="text-text-secondary" />
                </div>
                <h3 className="text-[14px] font-medium text-text-primary mb-1">
                  {feature.title}
                </h3>
                <p className="text-[12px] text-text-tertiary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-[600px] mx-auto px-6 pb-20 text-center">
        <h2 className="text-[20px] font-semibold text-text-primary mb-3">
          Start monitoring in minutes
        </h2>
        <p className="text-[14px] text-text-secondary mb-6">
          Set up your compliance monitoring system and analyze your first call today.
        </p>
        <Link
          href="/sign-up"
          className="px-5 py-2.5 text-[14px] font-medium text-accent-cta-text bg-accent-cta rounded-[8px] hover:bg-accent-cta-hover transition-colors duration-[120ms] inline-flex items-center gap-2"
        >
          Get Started
          <ArrowRight size={16} weight="bold" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-subtle py-6">
        <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-[4px] bg-accent-cta flex items-center justify-center">
              <Waveform size={10} weight="bold" className="text-white" />
            </div>
            <span className="text-[12px] text-text-tertiary">
              FiveTran — Powered by ElevenLabs Scribe V2
            </span>
          </div>
          <div className="text-[12px] text-text-tertiary">
            © {new Date().getFullYear()} FiveTran
          </div>
        </div>
      </footer>
    </div>
  );
}
