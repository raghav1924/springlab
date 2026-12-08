from __future__ import annotations

import json
import math
from pathlib import Path
from typing import List, Optional
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_DIR = Path(__file__).resolve().parent
CUSTOM_PRESETS_FILE = APP_DIR / "custom_presets.json"

app = FastAPI(
    title="SpringLab Motion API",
    version="1.0.0",
    description="Lightweight FastAPI physics telemetry & preset service for SpringLab.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUILTIN_PRESETS = [
    {
        "id": "tactile-snap",
        "name": "Tactile Snap",
        "category": "Buttons & Pills",
        "stiffness": 420,
        "damping": 26,
        "mass": 0.9,
        "velocity": 0.0,
        "description": "Crisp physical detent with minimal overshoot for primary CTAs and toggles.",
        "accent": "#f59e0b",
        "builtin": True,
    },
    {
        "id": "dynamic-island",
        "name": "Dynamic Island",
        "category": "Morphing HUD",
        "stiffness": 310,
        "damping": 22,
        "mass": 1.0,
        "velocity": 2.5,
        "description": "Fluid Apple-style container morph with expressive initial momentum.",
        "accent": "#38bdf8",
        "builtin": True,
    },
    {
        "id": "elastic-drawer",
        "name": "Elastic Sheet",
        "category": "Overlays & Modals",
        "stiffness": 240,
        "damping": 20,
        "mass": 1.1,
        "velocity": 0.0,
        "description": "Balanced sheet/drawer entrance that settles cleanly without jitter.",
        "accent": "#10b981",
        "builtin": True,
    },
    {
        "id": "rubber-bounce",
        "name": "Rubber Bounce",
        "category": "Playful Badges",
        "stiffness": 360,
        "damping": 12,
        "mass": 1.0,
        "velocity": 4.0,
        "description": "Underdamped celebratory spring for notifications, likes, and micro-rewards.",
        "accent": "#f43f5e",
        "builtin": True,
    },
    {
        "id": "swiss-precision",
        "name": "Swiss Precision",
        "category": "Enterprise UI",
        "stiffness": 380,
        "damping": 39,
        "mass": 1.0,
        "velocity": 0.0,
        "description": "Critically damped zero-overshoot glide for data tables and command palettes.",
        "accent": "#a78bfa",
        "builtin": True,
    },
    {
        "id": "heavy-card",
        "name": "Weighted Card",
        "category": "Spatial Bento",
        "stiffness": 180,
        "damping": 24,
        "mass": 1.8,
        "velocity": 0.0,
        "description": "High-mass momentum suitable for large bento surfaces and 3D tilt return.",
        "accent": "#22d3ee",
        "builtin": True,
    },
]


class SpringAnalyzeRequest(BaseModel):
    stiffness: float = Field(280, ge=10, le=2000)
    damping: float = Field(22, ge=1, le=200)
    mass: float = Field(1.0, ge=0.1, le=20)
    velocity: float = Field(0.0, ge=-20, le=20)
    stop_count: int = Field(26, ge=8, le=64)


class PresetCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=48)
    category: str = Field("Custom", min_length=2, max_length=32)
    stiffness: float = Field(..., ge=10, le=2000)
    damping: float = Field(..., ge=1, le=200)
    mass: float = Field(1.0, ge=0.1, le=20)
    velocity: float = Field(0.0, ge=-20, le=20)
    description: Optional[str] = Field("User-tuned spring curve saved from SpringLab Studio.", max_length=160)
    accent: str = Field("#f59e0b", max_length=16)


def _load_custom_presets() -> List[dict]:
    if not CUSTOM_PRESETS_FILE.exists():
        return []
    try:
        return json.loads(CUSTOM_PRESETS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_custom_presets(items: List[dict]) -> None:
    CUSTOM_PRESETS_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


def analyze_spring_rk4(stiffness: float, damping: float, mass: float, velocity: float, stop_count: int = 26) -> dict:
    omega0 = math.sqrt(stiffness / mass)
    zeta = damping / (2.0 * math.sqrt(stiffness * mass))
    regime = "Critically Damped"
    if zeta < 0.98:
        regime = "Underdamped"
    elif zeta > 1.02:
        regime = "Overdamped"

    step_ms = 4
    dt = step_ms / 1000.0
    max_steps = 750
    x = 0.0
    v = velocity
    samples = []

    def accel(pos: float, vel: float) -> float:
        return (-stiffness * (pos - 1.0) - damping * vel) / mass

    last_active = 0
    max_x = 0.0
    for i in range(max_steps + 1):
        samples.append({"tMs": i * step_ms, "x": x, "v": v})
        if x > max_x:
            max_x = x
        if abs(x - 1.0) > 0.002 or abs(v) > 0.005:
            last_active = i

        k1x = v
        k1v = accel(x, v)
        k2x = v + 0.5 * dt * k1v
        k2v = accel(x + 0.5 * dt * k1x, k2x)
        k3x = v + 0.5 * dt * k2v
        k3v = accel(x + 0.5 * dt * k2x, k3x)
        k4x = v + dt * k3v
        k4v = accel(x + dt * k3x, k4x)

        x += (dt / 6.0) * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += (dt / 6.0) * (k1v + 2 * k2v + 2 * k3v + k4v)

        if i - last_active > 30 and i > 20:
            break

    settle_idx = min(len(samples) - 1, max(12, last_active + 6))
    settled = samples[: settle_idx + 1]
    settle_ms = max(80, settled[-1]["tMs"])
    overshoot_pct = round(max(0.0, (max_x - 1.0) * 100.0), 1)

    stops = []
    for i in range(stop_count):
        ratio = i / (stop_count - 1)
        exact = ratio * (len(settled) - 1)
        lo = int(math.floor(exact))
        hi = min(len(settled) - 1, lo + 1)
        frac = exact - lo
        val = settled[lo]["x"] * (1 - frac) + settled[hi]["x"] * frac
        if i == 0:
            stops.append("0")
        elif i == stop_count - 1:
            stops.append("1")
        else:
            stops.append(str(round(val, 3)))

    return {
        "metrics": {
            "settleMs": settle_ms,
            "overshootPct": overshoot_pct,
            "zeta": round(zeta, 3),
            "omega0": round(omega0, 2),
            "regime": regime,
        },
        "cssLinear": f"linear({', '.join(stops)})",
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "springlab-api", "version": "1.0.0"}


@app.get("/api/presets")
def list_presets():
    return {"presets": BUILTIN_PRESETS + _load_custom_presets()}


@app.post("/api/presets", status_code=201)
def create_preset(payload: PresetCreateRequest):
    custom = _load_custom_presets()
    new_item = {
        "id": f"custom-{uuid4().hex[:8]}",
        "name": payload.name.strip(),
        "category": payload.category.strip(),
        "stiffness": payload.stiffness,
        "damping": payload.damping,
        "mass": payload.mass,
        "velocity": payload.velocity,
        "description": payload.description,
        "accent": payload.accent,
        "builtin": False,
    }
    custom.append(new_item)
    _save_custom_presets(custom)
    return new_item


@app.delete("/api/presets/{preset_id}")
def delete_preset(preset_id: str):
    custom = _load_custom_presets()
    remaining = [p for p in custom if p.get("id") != preset_id]
    if len(remaining) == len(custom):
        raise HTTPException(status_code=404, detail="Custom preset not found")
    _save_custom_presets(remaining)
    return {"deleted": preset_id}


@app.post("/api/analyze")
def analyze_spring(payload: SpringAnalyzeRequest):
    return analyze_spring_rk4(
        stiffness=payload.stiffness,
        damping=payload.damping,
        mass=payload.mass,
        velocity=payload.velocity,
        stop_count=payload.stop_count,
    )
