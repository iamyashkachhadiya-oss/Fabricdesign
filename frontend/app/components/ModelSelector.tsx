"use client";

/**
 * ModelSelector — Multi-select checkbox cards for choosing AI models.
 * Each card shows the model name, icon color, and a short description.
 */

interface Model {
  id: string;
  name: string;
  description: string;
  color: string;
  glowColor: string;
  icon: React.ReactNode;
}

const MODELS: Model[] = [
  {
    id: "stability",
    name: "Stability AI",
    description: "Stable Diffusion · Artistic & detailed",
    color: "#ff6b6b",
    glowColor: "rgba(255,107,107,0.15)",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M8 12 C8 8 16 8 16 12 C16 16 8 16 8 12"/>
      </svg>
    ),
  },
];

interface Props {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function ModelSelector({ selected, onChange }: Props) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      // Keep at least one selected
      if (selected.length === 1) return;
      onChange(selected.filter((m) => m !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {MODELS.map((model) => {
        const isSelected = selected.includes(model.id);
        return (
          <button
            key={model.id}
            id={`model-${model.id}`}
            onClick={() => toggle(model.id)}
            className={`model-card p-4 text-left flex items-start gap-3 ${isSelected ? "selected" : ""}`}
            aria-pressed={isSelected}
            style={
              isSelected
                ? {
                    borderColor: model.color,
                    background: model.glowColor,
                    boxShadow: `0 0 0 1px ${model.color}30 inset`,
                  }
                : {}
            }
          >
            {/* Icon */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              style={{
                background: isSelected ? model.color + "22" : "var(--surface-border)",
                color: isSelected ? model.color : "var(--text-muted)",
              }}
            >
              {model.icon}
            </div>

            {/* Text */}
            <div className="min-w-0">
              <div
                className="font-semibold text-sm transition-colors duration-200"
                style={{ color: isSelected ? "var(--text-primary)" : "var(--text-secondary)" }}
              >
                {model.name}
              </div>
              <div
                className="text-xs mt-0.5 leading-snug transition-colors duration-200"
                style={{ color: isSelected ? "var(--text-secondary)" : "var(--text-muted)" }}
              >
                {model.description}
              </div>
            </div>

            {/* Checkmark */}
            {isSelected && (
              <div
                className="ml-auto shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: model.color }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
