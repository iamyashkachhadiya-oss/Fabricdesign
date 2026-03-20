"use client";

/**
 * PromptSuggestions — Clickable chips that populate the prompt textarea.
 * Organized by fabric style category.
 */

const SUGGESTIONS = [
  { label: "Dobby", prompt: "Dobby weave pattern with geometric motifs, crisp cotton texture, navy and white colorway" },
  { label: "Jacquard", prompt: "Elaborate Jacquard brocade with floral damask motifs, gold thread on deep burgundy silk" },
  { label: "Floral", prompt: "Delicate watercolor floral print on chiffon, soft pastels, roses and peonies scattered design" },
  { label: "Geometric", prompt: "Bold geometric ikat pattern, triangles and diamonds in terracotta and indigo, ethnic weave texture" },
  { label: "Paisley", prompt: "Intricate paisley pattern with jewel tones, detailed vintage boteh motifs on dark emerald ground" },
  { label: "Batik", prompt: "Hand-drawn batik wax resist pattern, tropical leaves and abstract shapes in teal and ochre" },
];

interface Props {
  onSelect: (prompt: string) => void;
}

export default function PromptSuggestions({ onSelect }: Props) {
  return (
    <div className="mt-3">
      <p className="text-xs mb-2 text-[var(--text-secondary)]">
        Quick suggestions:
      </p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.label}
            id={`suggestion-${s.label.toLowerCase()}`}
            className="chip px-3 py-1.5"
            onClick={() => onSelect(s.prompt)}
            title={s.prompt}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
