"use client";

import { ImageResult } from "../page";

/**
 * ResultsGrid — Displays generated fabric images in a responsive grid.
 * Shows shimmer skeleton cards while loading, and image cards once done.
 * Each card shows model name, mock indicator, image, and a download button.
 */

const MODEL_LABELS: Record<string, { name: string; color: string }> = {
  stability: { name: "Stability AI", color: "#ff6b6b" },
};

interface Props {
  results: ImageResult[];
  isLoading: boolean;
  models: string[]; // currently selected model IDs (for skeleton placeholders)
  onEditImage: (image: ImageResult) => void;
}

export default function ResultsGrid({ results, isLoading, models, onEditImage }: Props) {
  if (isLoading) {
    // Generate 4 skeletons
    const skeletons = Array.from({ length: 4 }).map((_, i) => (
      <SkeletonCard key={`skel-${i}`} model={models[0] || "stability"} />
    ));

    return (
      <div
        className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      >
        {skeletons}
      </div>
    );
  }

  if (results.length === 0) return null;

  return (
    <div
      className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
    >
      {results.map((result, i) => (
        <ResultCard key={result.id || `var-${i}`} result={result} index={i} onEdit={onEditImage} />
      ))}
    </div>
  );
}

function SkeletonCard({ model }: { model: string }) {
  const meta = MODEL_LABELS[model] || { name: model, color: "#7c5cfc" };
  return (
    <div className="card overflow-hidden animate-fade-up">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--surface-border)" }}>
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: meta.color, boxShadow: `0 0 6px ${meta.color}` }}
        />
        <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          {meta.name}
        </span>
        <span className="ml-auto text-xs" style={{ color: "var(--text-muted)" }}>
          Generating…
        </span>
      </div>
      {/* Shimmer image area */}
      <div className="shimmer aspect-square w-full" />
      {/* Footer skeleton */}
      <div className="px-4 py-3 flex gap-2">
        <div className="shimmer h-8 flex-1 rounded-lg" />
      </div>
    </div>
  );
}

function ResultCard({ result, index, onEdit }: { result: ImageResult; index: number, onEdit: (r: ImageResult) => void }) {
  const meta = MODEL_LABELS[result.model] || { name: result.model, color: "#ff7e00" };

  const handleDownload = () => {
    if (!result.url) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = `fabricai-${result.model}-design.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="card overflow-hidden animate-fade-up"
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      {/* Card header */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid var(--surface-border)" }}
      >
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: meta.color, boxShadow: `0 0 6px ${meta.color}` }}
        />
        <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
          {meta.name}
        </span>
        {result.isMock && (
          <span
            className="ml-1 text-xs px-1.5 py-0.5 rounded font-medium"
            style={{ background: "rgba(255,179,71,0.12)", color: "#ffb347" }}
          >
            Mock
          </span>
        )}
        {result.error && (
          <span
            className="ml-auto text-xs"
            style={{ color: "#ff8f8f" }}
            title={result.error}
          >
            ⚠ Failed
          </span>
        )}
      </div>

      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-surface-raised">
        {result.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.url}
            alt={`Fabric design by ${meta.name}`}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-2"
            style={{ background: "var(--surface)" }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 8v4M12 16h.01" strokeLinecap="round"/>
            </svg>
            <p className="text-xs text-center px-4" style={{ color: "var(--text-secondary)" }}>
              {result.error || "Generation failed"}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 flex gap-2">
        <button
          onClick={() => onEdit(result)}
          disabled={!result.url || !!result.error}
          className="flex-1 flex items-center justify-center py-2 rounded-lg text-xs font-semibold transition-all duration-150"
          style={
            result.url && !result.error
              ? {
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--surface-border)",
                }
              : {
                  background: "var(--surface-raised)",
                  color: "var(--text-muted)",
                  border: "1px solid var(--surface-border)",
                  cursor: "not-allowed",
                }
          }
          onMouseEnter={(e) => {
            if (result.url && !result.error) {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--brand)";
            }
          }}
          onMouseLeave={(e) => {
            if (result.url && !result.error) {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--surface-border)";
            }
          }}
        >
          Variations
        </button>

        <button
          id={`download-${result.id}`}
          onClick={handleDownload}
          disabled={!result.url || !!result.error}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150"
          style={
            result.url && !result.error
              ? {
                  background: "var(--brand-glow)",
                  color: "var(--brand-light)",
                  border: "1px solid var(--brand-glow)",
                }
              : {
                  background: "var(--surface-raised)",
                  color: "var(--text-muted)",
                  border: "1px solid var(--surface-border)",
                  cursor: "not-allowed",
                }
          }
          onMouseEnter={(e) => {
            if (result.url && !result.error) {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255, 126, 0, 0.2)";
            }
          }}
          onMouseLeave={(e) => {
            if (result.url && !result.error) {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--brand-glow)";
            }
          }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6.5 1v8M3 6.5l3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M1 11h11" strokeLinecap="round"/>
          </svg>
          Download
        </button>
      </div>
    </div>
  );
}
