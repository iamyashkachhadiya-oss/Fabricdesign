# FabricAI Studio

A multi-model AI platform for generating **fabric and textile designs** using OpenAI, Google Gemini, and Stability AI — with side-by-side comparison and download.

---

## 🗂 Project Structure

```
fabricai-studio/
├── backend/              # Node.js + Express API server
│   ├── server.js         # Entry point (port 4000)
│   ├── routes/
│   │   └── generate.js   # POST /generate
│   └── services/
│       ├── generateImage.js  # Unified dispatcher
│       ├── openai.js
│       ├── gemini.js
│       └── stability.js
├── frontend/             # Next.js 14 + Tailwind CSS
│   └── app/
│       ├── page.tsx          # Main page
│       ├── layout.tsx
│       ├── globals.css
│       └── components/
│           ├── Header.tsx
│           ├── ModelSelector.tsx
│           ├── PromptSuggestions.tsx
│           └── ResultsGrid.tsx
└── .env.example          # API key template
```

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
# Install backend dependencies
cd fabricai-studio/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure API Keys

```bash
# In backend/
cp ../.env.example .env
# Edit .env and add your API keys (optional — mocks work without them)
```

### 3. Start Backend

```bash
cd fabricai-studio/backend
node server.js
# Server running at http://localhost:4000
```

### 4. Start Frontend

```bash
cd fabricai-studio/frontend
npm run dev
# Open http://localhost:3000
```

---

## 🔌 API Keys (Optional)

The app works fully **without API keys** using deterministic mock images.
Add real keys to `backend/.env` to enable real generation:

| Variable | Provider |
|---|---|
| `OPENAI_API_KEY` | OpenAI (gpt-image-1) |
| `GEMINI_API_KEY` | Google Gemini (Imagen 3) |
| `STABILITY_API_KEY` | Stability AI Core |

---

## 🚀 API Reference

### `POST /generate`

**Request:**
```json
{
  "prompt": "Dobby weave pattern with geometric motifs",
  "models": ["openai", "gemini", "stability"]
}
```

**Response:**
```json
{
  "images": [
    { "model": "openai", "url": "data:image/png;base64,...", "isMock": false },
    { "model": "gemini", "url": "https://picsum.photos/seed/...", "isMock": true },
    { "model": "stability", "url": "...", "isMock": false }
  ]
}
```

---

## 🧩 Adding a New Model

1. Create `backend/services/mymodel.js` with a `generate(prompt)` function
2. Add entry to `MODEL_MAP` in `backend/services/generateImage.js`
3. Add the model card to `frontend/app/components/ModelSelector.tsx`

That's it — the rest (routing, parallel calls, grid display) is automatic.
