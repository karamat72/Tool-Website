# ToolNest Backend Integration Guide

This document provides the complete technical handoff for connecting a standalone backend server to the **ToolNest** React frontend. All client-side request helpers, authentication token headers, and service abstractions are pre-built so an API server can be attached with minimal changes.

---

## 1. Environment Variables

Configure the frontend environment in `.env` (see `.env.example`):

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for all backend REST calls (no trailing slash). When empty, local sandbox mode is active. | `https://api.yourdomain.com/api` |
| `VITE_GOOGLE_CLIENT_ID` | Optional Google OAuth 2.0 Web Client ID for "Continue with Google" sign-in. | `123456-abc.apps.googleusercontent.com` |

---

## 2. Frontend API Layer & Entry Points

- **Config & HTTP Client**: `src/config/api.ts`
  - Exports `API_BASE_URL`, `API_ENDPOINTS`, `ApiRequestError`, and `apiRequest<T>(path, options)`.
  - Automatically injects `Authorization: Bearer <token>` from `localStorage.getItem('toolnest_auth_token')`.
  - Leaves `Content-Type` unset when `options.body` is a `FormData` instance so browsers set multipart boundaries automatically; sets `application/json` otherwise.
- **State Integration**: `src/context/AppContext.tsx`
  - Hydrates session state (`toolnest_user`, `toolnest_auth_token`, `toolnest_favorites`, `toolnest_history`, `toolnest_workflows`).
  - Falls back gracefully to client-side local preview state when `VITE_API_BASE_URL` is unset or offline.

### Implemented Service Modules (`src/services/`)

| Module | File | Purpose |
| --- | --- | --- |
| Auth Service | `src/services/authService.ts` | Email/password login, registration, Google ID token exchange, logout, password reset, email verification, `/auth/me`. |
| Tool Service | `src/services/toolService.ts` | Catalog hydration (`GET /tools`), server-side tool execution (`POST /tools/:toolId/process`), tool suggestion submissions. |
| File Service | `src/services/fileService.ts` | Direct multipart uploads (`POST /files/upload`), async job polling (`GET /jobs/:jobId`), download URL resolution. |
| User Service | `src/services/userService.ts` | Profile updates, avatar upload, user preferences sync, password updates, account deletion, contact form tickets. |
| Favorite Service | `src/services/favoriteService.ts` | Saved tool IDs (`GET/POST/DELETE /user/favorites`) and custom multi-tool workflow presets. |
| History Service | `src/services/historyService.ts` | Execution log persistence, single-entry deletion, and full history clear. |

---

## 3. Proposed Backend API Contract

The endpoints below represent the expected REST contracts consumed by `src/services/*`. Standard HTTP error codes (`400`, `401`, `403`, `404`, `422`, `500`) should return JSON matching `ApiErrorPayload`:

```json
{
  "message": "Human-readable error explanation",
  "code": "VALIDATION_ERROR",
  "status": 422,
  "fieldErrors": {
    "email": "Invalid email address format"
  }
}
```

### 3.1 Authentication (`/auth/*`)

- `POST /auth/register` — Body: `{ name, email, password }` → `201 { token, user }`
- `POST /auth/login` — Body: `{ email, password, rememberMe? }` → `200 { token, user }`
- `POST /auth/oauth/google` — Body: `{ idToken }` → `200 { token, user }`
- `POST /auth/logout` — Authenticated → `204 No Content`
- `POST /auth/forgot-password` — Body: `{ email }` → `200 { message }`
- `POST /auth/reset-password` — Body: `{ token, newPassword }` → `200 { message }`
- `POST /auth/verify-email` — Body: `{ email, code }` → `200 { verified: true }`
- `POST /auth/resend-verification` — Body: `{ email }` → `200 { message }`
- `GET /auth/me` — Authenticated → `200 AuthUser`

### 3.2 Tool Processing & File Jobs (`/tools/*`, `/files/*`, `/jobs/*`)

- `GET /tools` → Catalog metadata array (optional server overrides for `src/data/tools.ts`).
- `POST /tools/:toolId/process` — `multipart/form-data` containing `file` (or multiple `files`) plus tool option fields → `200` or `202`:
  ```json
  {
    "jobId": "job_9f82a1",
    "status": "completed",
    "outputUrl": "https://cdn.yourdomain.com/exports/output.pdf",
    "outputFileName": "output.pdf",
    "metadata": { "originalBytes": 240120, "outputBytes": 61200 }
  }
  ```
- `POST /tools/suggest` — Body: `{ toolName, category, description, email? }` → `201 { id, message }`
- `POST /files/upload` — `multipart/form-data` (`file`) → `201 { fileId, fileName, mimeType, sizeBytes }`
- `GET /jobs/:jobId` → `200 { jobId, status: "queued" | "processing" | "completed" | "failed", progress: 0..100, downloadUrl?, errorMessage? }`
- `GET /files/:fileId/download` → Binary file stream with `Content-Disposition: attachment`.

### 3.3 User Profile, Favorites & History (`/user/*`, `/contact`)

- `PATCH /user/profile` — Body: `{ name, email? }` → `200 { user }`
- `POST /user/avatar` — `multipart/form-data` (`avatar`) → `200 { avatarUrl }`
- `PATCH /user/preferences` — Body: `Partial<{ theme, saveHistory, defaultExportQuality, editorTabSize }>`
- `POST /user/security` — Body: `{ currentPassword, newPassword }` → `200 { message }`
- `DELETE /user/account` → `204 No Content`
- `GET /user/favorites` → `string[]` (array of `toolId` values)
- `POST /user/favorites/:toolId` & `DELETE /user/favorites/:toolId` → `{ favorites: string[] }`
- `GET /user/workflows` → `WorkflowPreset[]`
- `GET /user/history`, `POST /user/history`, `DELETE /user/history`, `DELETE /user/history/:entryId`
- `POST /contact` — Body: `{ name, email, subject, message }` → `201 { ticketId }`

---

## 4. Client-Side vs. Hybrid / Server-Recommended Execution Matrix

| Category / Tool Group | Execution Mode | Notes |
| --- | --- | --- |
| PDF Organize (Compress, Merge, Split, Rotate, Reorder, Page Numbers, Crop, Watermark, JPG ↔ PDF, Sign) | Client-Side (`pdf-lib`) | Runs completely in browser memory with instant Blob download. |
| PDF Heavy Conversion (`pdf-to-word`, `word-to-pdf`, `pdf-ocr`, `pdf-unlock`, `remove-pdf-stamps`) | Hybrid | Client preview/text extraction works offline; backend LibreOffice/Tesseract/QPDF worker recommended for complex layouts. |
| Image Suite (Resize, Compress, Convert, Crop, Upscale, Beautifier, Color Picker, Collage, Meme, Watermark, Corners, Bokeh, Passport, EXIF Strip, Brush Eraser) | Client-Side (HTML5 Canvas) | Real-time local Canvas rendering and download. |
| Background Segmentation (`background-remover`) | Hybrid | Local color-threshold segmentation included; optional ONNX/U2-Net backend endpoint supported. |
| Audio & Video (Trimmer, Waveform, Extract Frames, TTS, Image GIF Sequencer) | Client-Side (WebAudio / Canvas / WebSpeech) | Runs natively in browser. |
| Heavy Media Transcoding (`mp4-to-mp3`, `video-compressor`, `video-converter`, `video-to-gif`, `gif-compressor`, `audio-video-to-text`) | Hybrid | Workspace & configuration UI ready; connect FFmpeg / Whisper worker on `POST /tools/:toolId/process`. |
| File Tools (`zip-extractor`, `create-zip`, `file-hash-verifier`, `file-signature-detector`) | Client-Side (`jszip`, WebCrypto) | Full browser execution; `archive-extractor` accepts `.rar`/`.7z`/`.tar` via backend worker. |
| Developer & Text, Calculators, Blockchain & Web3, Creator & Business | 100% Client-Side | All math, formatting, QR rendering, encoders, and exports run instantly in browser. |
