/**
 * Header — App branding and tagline
 */
export default function Header() {
  return (
    <header className="flex flex-col items-center text-center pt-6 pb-2">
      {/* Logo mark */}
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #ffb040 0%, #ff5e00 100%)",
          boxShadow: "0 4px 20px rgba(255,126,0,0.4)",
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          {/* Solerix Sunburst icon */}
          <circle cx="12" cy="12" r="4" fill="white" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      <h1
        className="text-3xl font-bold tracking-tight"
        style={{
          background: "linear-gradient(135deg, var(--text-primary) 30%, var(--brand-light) 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        FabricAI by Solerix
      </h1>
      <p className="mt-2 text-sm max-w-sm text-[var(--text-muted)]">
        Generate stunning textile &amp; fabric designs using multiple AI models.
        Compare results side-by-side.
      </p>

      {/* Model badges */}
      <div className="flex items-center gap-2 mt-4">
        {["Stability AI"].map((m) => (
          <span
            key={m}
            className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={{ background: "var(--brand-glow)", color: "var(--brand-light)", border: "1px solid var(--brand-glow)" }}
          >
            {m}
          </span>
        ))}
      </div>
    </header>
  );
}
