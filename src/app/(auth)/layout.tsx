export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-app">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-accent-cta">
              <rect width="28" height="28" rx="6" fill="currentColor" />
              <path d="M7 14h3v-4h2v4h3v-6h2v6h3v-8h2v8h2v2H5v-2h2v-10h2v10z" fill="white" opacity="0.9" />
            </svg>
            <span className="text-[22px] font-semibold text-text-primary">FiveTran</span>
          </div>
          <p className="text-[13px] text-text-tertiary">
            Real-time voice compliance monitoring
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
