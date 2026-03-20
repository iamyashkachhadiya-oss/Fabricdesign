"use client";

import { useState } from "react";
import ModelSelector from "./components/ModelSelector";
import PromptSuggestions from "./components/PromptSuggestions";
import ResultsGrid from "./components/ResultsGrid";
import Header from "./components/Header";

export interface ImageResult {
  id: string; // unique variant id
  model: string;
  url: string | null;
  isMock?: boolean;
  error?: string;
}

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>(["stability"]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<ImageResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [editingImage, setEditingImage] = useState<ImageResult | null>(null);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (nextTheme === "light") {
      document.body.classList.add("light");
    } else {
      document.body.classList.remove("light");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a fabric design prompt before generating.");
      return;
    }
    if (selectedModels.length === 0) {
      setError("Please select at least one AI model.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setResults([]);
    setHasGenerated(false);

    try {
      const res = await fetch(`${BACKEND_URL}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: editingImage ? `${prompt.trim()} (Variation of design)` : prompt.trim(), 
          models: selectedModels 
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error: ${res.status}`);
      }

      const data = await res.json();
      setResults(data.images || []);
      setHasGenerated(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const charCount = prompt.length;
  const MAX_CHARS = 500;

  return (
    <main className="min-h-screen transition-colors duration-300">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-6 right-6 z-50 p-2 rounded-full border border-surface-border bg-surface-raised text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-brand transition-all"
        title="Toggle Theme"
      >
        {theme === "dark" ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>

      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,126,0,0.07) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Hero glow */}
      <div
        className="fixed top-0 left-0 right-0 h-96 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(255,126,0,0.15) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        <Header />

        {/* Prompt Section */}
        <section className="mt-10 animate-fade-up">
          <label
            htmlFor="prompt"
            className="block text-sm font-semibold mb-2 text-[var(--text-secondary)]"
          >
            Describe your fabric design
          </label>
          
          {editingImage && editingImage.url && (
            <div className="mb-3 px-3 py-2 rounded-lg bg-[var(--brand-glow)] border border-[var(--brand)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={editingImage.url} alt="Reference" className="w-10 h-10 rounded-md object-cover" />
                <span className="text-sm font-medium text-[var(--brand-light)]">Creating a variation of this design</span>
              </div>
              <button 
                onClick={() => setEditingImage(null)}
                className="text-[var(--brand-light)] hover:text-white p-1"
                aria-label="Remove reference image"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          )}

          <div className="relative">
            <textarea
              id="prompt"
              className="input-base w-full px-4 py-3.5 text-sm leading-relaxed"
              style={{ minHeight: "120px" }}
              placeholder='e.g. "Pastel floral dobby pattern with geometric symmetry, silk texture, soft watercolor tones"'
              value={prompt}
              maxLength={MAX_CHARS}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <span
              className="absolute bottom-3 right-3 text-xs"
              style={{ color: charCount > MAX_CHARS * 0.8 ? "var(--brand)" : "var(--text-secondary)" }}
            >
              {charCount}/{MAX_CHARS}
            </span>
          </div>

          {/* Suggestions */}
          <PromptSuggestions
            onSelect={(suggestion) => {
              setPrompt(suggestion);
              setError(null);
            }}
          />
        </section>

        {/* Model Selector */}
        <section className="mt-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <p className="text-sm font-semibold mb-3 text-[var(--text-secondary)]">
            Select AI models
          </p>
          <ModelSelector
            selected={selectedModels}
            onChange={setSelectedModels}
          />
        </section>

        {/* Error */}
        {error && (
          <div
            className="mt-5 rounded-xl px-4 py-3 text-sm flex items-start gap-2.5 animate-fade-up"
            style={{
              background: "rgba(255,107,107,0.08)",
              border: "1px solid rgba(255,107,107,0.3)",
              color: "#ff8f8f",
            }}
          >
            <svg className="shrink-0 mt-0.5" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="#ff6b6b" strokeWidth="1.5"/>
              <path d="M8 4.5v4M8 10.5v1" stroke="#ff6b6b" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            {error}
          </div>
        )}

        {/* Generate Button */}
        <div className="mt-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <button
            id="generate-btn"
            className="btn-brand w-full py-3.5 text-sm flex items-center justify-center gap-2.5"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Generating across {selectedModels.length} model{selectedModels.length > 1 ? "s" : ""}…
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1L10.2 5.5L15 6.2L11.5 9.6L12.4 14.4L8 12.1L3.6 14.4L4.5 9.6L1 6.2L5.8 5.5L8 1Z" fill="currentColor"/>
                </svg>
                Generate Fabric Design
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {(isGenerating || hasGenerated) && (
          <section className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Generated Designs
              </h2>
              {hasGenerated && !isGenerating && (
                <span
                  className="text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{ background: "var(--brand-glow)", color: "var(--brand-light)" }}
                >
                  {results.filter((r) => r.url && !r.error).length} of {results.length} succeeded
                </span>
              )}
            </div>
            <ResultsGrid 
              results={results} 
              isLoading={isGenerating} 
              models={selectedModels} 
              onEditImage={(img) => {
                setEditingImage(img);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>
        )}

        {/* Footer */}
        <footer className="mt-20 pb-8 text-center text-xs text-[var(--text-muted)]">
          FabricAI by Solerix · Powered by multiple AI models
        </footer>
      </div>
    </main>
  );
}
