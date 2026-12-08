/**
 * SpringLab Physics Engine (Pure JavaScript)
 * Implements 4th-order Runge-Kutta (RK4) integration for damped harmonic oscillators,
 * analytical damping classification, CSS linear() quantization, and multi-target codegen.
 */

export function simulateSpring({
  stiffness = 280,
  damping = 22,
  mass = 1,
  velocity = 0,
  maxDurationMs = 3000,
  stepMs = 4,
} = {}) {
  const k = Math.max(10, Number(stiffness) || 280);
  const c = Math.max(1, Number(damping) || 22);
  const m = Math.max(0.1, Number(mass) || 1);
  const v0 = Number(velocity) || 0;

  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  let regime = "Critically Damped";
  if (zeta < 0.98) regime = "Underdamped";
  else if (zeta > 1.02) regime = "Overdamped";

  const dt = stepMs / 1000;
  const maxSteps = Math.ceil(maxDurationMs / stepMs);
  const samples = [];

  let x = 0;
  let v = v0;

  const accel = (pos, vel) => (-k * (pos - 1) - c * vel) / m;

  let lastActiveIndex = 0;
  let maxX = 0;
  let minX = 0;
  let bounces = 0;
  let prevSign = -1;

  for (let i = 0; i <= maxSteps; i++) {
    const tMs = i * stepMs;
    samples.push({ tMs, x, v });

    if (x > maxX) maxX = x;
    if (x < minX) minX = x;

    const diff = x - 1;
    const sign = diff > 0.002 ? 1 : diff < -0.002 ? -1 : 0;
    if (i > 0 && sign !== 0 && prevSign !== 0 && sign !== prevSign) {
      bounces += 1;
    }
    if (sign !== 0) prevSign = sign;

    if (Math.abs(diff) > 0.002 || Math.abs(v) > 0.005) {
      lastActiveIndex = i;
    }

    // RK4 step
    const k1x = v;
    const k1v = accel(x, v);

    const k2x = v + 0.5 * dt * k1v;
    const k2v = accel(x + 0.5 * dt * k1x, k2x);

    const k3x = v + 0.5 * dt * k2v;
    const k3v = accel(x + 0.5 * dt * k2x, k3x);

    const k4x = v + dt * k3v;
    const k4v = accel(x + dt * k3x, k4x);

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);

    // Stop early once solidly settled for at least 120ms past last active sample
    if (i - lastActiveIndex > 30 && i > 20) {
      break;
    }
  }

  const settleIndex = Math.min(samples.length - 1, Math.max(12, lastActiveIndex + 6));
  const settleSamples = samples.slice(0, settleIndex + 1);
  const settleMs = Math.max(80, settleSamples[settleSamples.length - 1].tMs);
  const overshootPct = Math.max(0, (maxX - 1) * 100);

  return {
    params: { stiffness: k, damping: c, mass: m, velocity: v0 },
    metrics: {
      settleMs: Math.round(settleMs),
      overshootPct: Number(overshootPct.toFixed(1)),
      zeta: Number(zeta.toFixed(3)),
      omega0: Number(omega0.toFixed(2)),
      bounces,
      regime,
      minX: Number(minX.toFixed(3)),
      maxX: Number(maxX.toFixed(3)),
    },
    samples: settleSamples,
  };
}

export function buildCssLinearEasing(simulation, stopCount = 28) {
  const { samples } = simulation;
  if (!samples || samples.length < 2) return "linear(0, 1)";

  const count = Math.max(8, Math.min(64, stopCount));
  const values = [];
  for (let i = 0; i < count; i++) {
    const ratio = i / (count - 1);
    const exactIdx = ratio * (samples.length - 1);
    const lo = Math.floor(exactIdx);
    const hi = Math.min(samples.length - 1, lo + 1);
    const frac = exactIdx - lo;
    const val = samples[lo].x * (1 - frac) + samples[hi].x * frac;
    if (i === 0) values.push("0");
    else if (i === count - 1) values.push("1");
    else values.push(Number(val.toFixed(3)).toString());
  }

  return `linear(${values.join(", ")})`;
}

export function evaluateCubicBezier(t, p1x = 0.22, p1y = 1, p2x = 0.36, p2y = 1) {
  const clamped = Math.max(0, Math.min(1, t));
  // Binary search for parameter u such that Bx(u) == clamped
  let lo = 0;
  let hi = 1;
  let u = clamped;
  for (let i = 0; i < 16; i++) {
    u = 0.5 * (lo + hi);
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u;
    if (bx < clamped) lo = u;
    else hi = u;
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u;
}

export function generateCodeExport({
  format = "css",
  simulation,
  presetName = "Tactile Snap",
  includeReducedMotion = true,
}) {
  const { params, metrics } = simulation;
  const linearFn = buildCssLinearEasing(simulation, 26);

  if (format === "css") {
    const reducedBlock = includeReducedMotion
      ? `\n\n@media (prefers-reduced-motion: reduce) {\n  .spring-surface {\n    transition-duration: 0.01ms;\n    transform: none;\n  }\n}`
      : "";
    return `/* SpringLab: ${presetName} (${metrics.regime}, ${metrics.settleMs}ms settle) */\n:root {\n  --ease-spring: ${linearFn};\n  --duration-spring: ${metrics.settleMs}ms;\n}\n\n.spring-surface {\n  transition: transform var(--duration-spring) var(--ease-spring),\n              opacity 180ms ease-out;\n  will-change: transform;\n}${reducedBlock}`;
  }

  if (format === "framer") {
    const reducedHook = includeReducedMotion
      ? `import { motion, useReducedMotion } from "framer-motion";\n\nexport function SpringCard({ children }) {\n  const shouldReduce = useReducedMotion();\n  return (\n    <motion.div\n      whileHover={shouldReduce ? undefined : { y: -4, scale: 1.015 }}\n      whileTap={shouldReduce ? undefined : { scale: 0.97 }}\n      transition={{\n        type: "spring",\n        stiffness: ${params.stiffness},\n        damping: ${params.damping},\n        mass: ${params.mass},\n        velocity: ${params.velocity},\n      }}\n    >\n      {children}\n    </motion.div>\n  );\n}`
      : `import { motion } from "framer-motion";\n\nexport const springTransition = {\n  type: "spring",\n  stiffness: ${params.stiffness},\n  damping: ${params.damping},\n  mass: ${params.mass},\n  velocity: ${params.velocity},\n};\n\nexport function SpringCard({ children }) {\n  return (\n    <motion.div\n      whileHover={{ y: -4, scale: 1.015 }}\n      whileTap={{ scale: 0.97 }}\n      transition={springTransition}\n    >\n      {children}\n    </motion.div>\n  );\n}`;
    return reducedHook;
  }

  if (format === "tailwind") {
    return `/* Tailwind v4 @theme token for "${presetName}" */\n@theme {\n  --ease-spring-lab: ${linearFn};\n  --animate-spring-pop: spring-pop ${metrics.settleMs}ms var(--ease-spring-lab) both;\n}\n\n@keyframes spring-pop {\n  0% { opacity: 0; transform: translateY(12px) scale(0.96); }\n  100% { opacity: 1; transform: translateY(0) scale(1); }\n}`;
  }

  // WAAPI
  const guard = includeReducedMotion
    ? `const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n`
    : "";
  return `// Web Animations API (Zero-Dependency JS)\n${guard}export function animateSpring(element, keyframes) {\n  return element.animate(keyframes, {\n    duration: ${includeReducedMotion ? `prefersReduced ? 1 : ${metrics.settleMs}` : metrics.settleMs},\n    easing: "${linearFn}",\n    fill: "both",\n  });\n}`;
}
