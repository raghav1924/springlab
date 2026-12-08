# SpringLab

> **Interactive Spring Physics & Micro-Interaction Motion Studio** — Tune RK4 damped harmonic oscillators, synthesize zero-JS CSS `linear()` easings, race curves side-by-side, and export production-ready **CSS**, **Framer Motion**, **Tailwind v4**, and **WAAPI** snippets with `prefers-reduced-motion` guards.

Built with **JavaScript** (Next.js 15 + React 19 + Tailwind CSS) and a lightweight **FastAPI** (`Python`) preset & telemetry backend.

---

## Screenshots

### Studio Overview
![SpringLab Studio Overview](docs/screenshots/01-studio-overview.png)

### Full Workbench & Production Code Export
![SpringLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Key Features

- **True RK4 Damped Harmonic Oscillator Engine (`lib/springPhysics.js`)**:
  - Real-time 4th-order Runge-Kutta numerical integration for `(stiffness, damping, mass, velocity)`.
  - Computes exact **Settle Time (ms)**, **Peak Overshoot (%)**, **Damping Ratio ($\zeta$)**, **Natural Frequency ($\omega_0$)**, **Bounce Count**, and regime classification (`Underdamped`, `Critically Damped`, `Overdamped`).
  - One-click **Snap $\zeta = 1.0$** for zero-overshoot critical damping.
- **Zero-JS CSS `linear(...)` Synthesizer**:
  - Automatically quantizes the exact RK4 displacement curve into a native CSS `linear(0, ..., 1)` easing function so you get authentic spring physics in pure CSS with zero runtime overhead.
- **6 Interactive Micro-Interaction Playgrounds**:
  1. **Magnetic Pill** (press-release detent & rebound)
  2. **Tactile Switch** (thumb travel & state morph)
  3. **Elastic Sheet** (slide-up drawer & backdrop)
  4. **Toast Stack** (staggered notification cards)
  5. **3D Tilt Card** (pointer-reactive spring return)
  6. **Morphing Bar** (Dynamic Island / Command Bar layout transition)
- **Side-by-Side Easing Race Track**:
  - Press `Space` or click **Run Race** to compare your RK4 Spring against `cubic-bezier(0.22, 1, 0.36, 1)` and `linear`.
- **Multi-Format Code Exporter + Accessibility**:
  - Instant copy & download for **CSS `linear()`**, **Framer Motion JSX**, **Tailwind v4 `@theme`**, and **Web Animations API (WAAPI)**, each with an optional `prefers-reduced-motion` guard.
- **Lightweight FastAPI Backend (`backend/main.py`)**:
  - Serves curated & custom motion presets (`GET /api/presets`, `POST /api/presets`, `DELETE /api/presets/{id}`) and server-side RK4 telemetry (`POST /api/analyze`), with graceful client-side fallback.

---

## Quick Start

### 1. Frontend (Next.js + JavaScript)
```bash
npm install
npm run dev
# Open http://localhost:8080
```

### 2. Backend (FastAPI + Python, optional)
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8081
```

### 3. Run Tests
```bash
npm test
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## Author

Built by **Jatin Sharma** ([https://jatinsh.netlify.app/](https://jatinsh.netlify.app/)) • MIT License
