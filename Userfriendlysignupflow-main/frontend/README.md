# Frontend (guidance)

This project already contains a React + Vite app at the repository root. If you want to split the frontend into this `frontend/` folder, you have two options:

Option A — Move existing app into `frontend/`:
1. Move these items into `frontend/`:
   - `index.html`
   - `package.json`, `vite.config.ts`, and any root config files you want
   - `src/` folder (all source files)
2. From `frontend/` run:

```bash
npm install
npm run dev
```

Option B — Keep current root app and use `backend/` as a separate server:
- No further action required. The root app can call `http://localhost:4000/api/*` once the backend is running.

If you want, I can automatically move the current app into `frontend/` for you and update paths; confirm and I will proceed.
