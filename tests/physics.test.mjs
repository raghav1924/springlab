import test from "node:test";
import assert from "node:assert/strict";
import {
  simulateSpring,
  buildCssLinearEasing,
  generateCodeExport,
} from "../lib/springPhysics.js";

test("simulateSpring classifies underdamped, critically damped, and overdamped regimes", () => {
  const under = simulateSpring({ stiffness: 360, damping: 12, mass: 1 });
  assert.equal(under.metrics.regime, "Underdamped");
  assert.ok(under.metrics.overshootPct > 5);

  const critical = simulateSpring({ stiffness: 400, damping: 40, mass: 1 });
  assert.equal(critical.metrics.regime, "Critically Damped");
  assert.ok(critical.metrics.overshootPct < 0.5);

  const over = simulateSpring({ stiffness: 200, damping: 60, mass: 1 });
  assert.equal(over.metrics.regime, "Overdamped");
  assert.equal(over.metrics.overshootPct, 0);
});

test("buildCssLinearEasing outputs valid linear() syntax starting at 0 and ending at 1", () => {
  const sim = simulateSpring({ stiffness: 300, damping: 20, mass: 1 });
  const css = buildCssLinearEasing(sim, 20);
  assert.ok(css.startsWith("linear(0, "));
  assert.ok(css.endsWith(", 1)"));
});

test("generateCodeExport includes reduced-motion guard when enabled across formats", () => {
  const sim = simulateSpring({ stiffness: 280, damping: 22, mass: 1 });
  const css = generateCodeExport({ format: "css", simulation: sim, includeReducedMotion: true });
  assert.ok(css.includes("prefers-reduced-motion: reduce"));

  const framer = generateCodeExport({ format: "framer", simulation: sim, includeReducedMotion: true });
  assert.ok(framer.includes("useReducedMotion"));

  const waapi = generateCodeExport({ format: "waapi", simulation: sim, includeReducedMotion: true });
  assert.ok(waapi.includes("prefers-reduced-motion: reduce"));
});
