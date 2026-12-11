# ToolNest — Privacy-First Browser Utility Suite

ToolNest is a multi-category web application providing 100+ document, image, audio/video, file, developer, calculator, Web3, creator, and business utilities in a clean, responsive React interface.

## Key Features

- **11 Tool Categories**: PDF Tools, Image Tools, Removal Tools, Audio & Video, File Tools, Blockchain & Crypto, Calculators, Creator Tools, Developer & Text, Editors, and Business Tools.
- **Dedicated Workspaces**: Each tool renders a purpose-built interactive interface tailored to its workflow (drag-and-drop file uploaders, live canvas previews, split-pane editors, interactive sliders, and instant downloads).
- **Client-Side Execution**: Built on native Web APIs (`pdf-lib`, `jszip`, `qrcode`, HTML5 Canvas, WebCrypto, WebAudio, and Web Speech).
- **Account Portal & Collections**: Search results, category pages, popular/new collections, favorites, run history, custom workflow presets, and light/dark theme toggle.
- **Backend Ready**: Modular service layer in `src/services/` configured via `VITE_API_BASE_URL`.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` if connecting an external API server:

```bash
cp .env.example .env
```

- `VITE_API_BASE_URL` — Optional backend REST base URL (leave blank to run in client-side mode).
- `VITE_GOOGLE_CLIENT_ID` — Optional Google OAuth Web Client ID.

### Available Scripts

- `npm run dev` — Start the Vite development server on port 3000.
- `npm run lint` — Type-check the TypeScript codebase (`tsc --noEmit`).
- `npm run build` — Build optimized production assets into `dist/`.

## Project Structure

```text
src/
├── assets/images/        # Sample assets & avatars
├── components/           # Shared UI primitives, layouts, cards, and tool shells
├── config/               # API base URL and endpoint registry
├── context/              # Global app state (theme, auth, favorites, history)
├── data/                 # Category and tool catalog definitions
├── pages/                # Route pages (Home, Directory, Search, Auth, Account, Info)
├── services/             # Modular API integration layer
├── tool-pages/           # Specialized interactive workspaces grouped by domain
└── utils/                # Icon mappings and client-side file download helpers
```
