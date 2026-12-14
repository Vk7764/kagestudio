import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sliders,
  Volume2,
  VolumeX,
  Download,
  Video,
  Eye,
  EyeOff,
  Code2,
  Copy,
  Check,
  Sparkles,
  RotateCcw,
  Activity,
  Disc,
  Zap
} from 'lucide-react';

/**
 * ============================================================================
 * KAGESTUDIO — EDITORIAL PALETTES, MODES, PHYSICS & ELECTRONIC GROOVES
 * ============================================================================
 */
const EDITORIAL_THEMES = [
  {
    id: 'obsidian-crimson',
    name: 'Obsidian Crimson',
    bg: '#050505',
    surface: '#0D0D0D',
    fg: '#F4F4F0',
    muted: 'rgba(244, 244, 240, 0.56)',
    hairline: 'rgba(244, 244, 240, 0.16)',
    accent: '#DC2626',
    accentGlow: 'rgba(220, 38, 38, 0.35)',
    accentContrast: '#F4F4F0',
    swatch: ['#050505', '#F4F4F0', '#DC2626'],
    inverted: false
  },
  {
    id: 'swiss-vermilion',
    name: 'Swiss Vermilion',
    bg: '#F2F0E8',
    surface: '#E6E3D8',
    fg: '#0A0A0A',
    muted: 'rgba(10, 10, 10, 0.58)',
    hairline: 'rgba(10, 10, 10, 0.18)',
    accent: '#E11D48',
    accentGlow: 'rgba(225, 29, 72, 0.28)',
    accentContrast: '#F2F0E8',
    swatch: ['#F2F0E8', '#0A0A0A', '#E11D48'],
    inverted: true
  },
  {
    id: 'acid-industrial',
    name: 'Acid Industrial',
    bg: '#070807',
    surface: '#111311',
    fg: '#E5E7EB',
    muted: 'rgba(229, 231, 235, 0.56)',
    hairline: 'rgba(229, 231, 235, 0.16)',
    accent: '#CCFF00',
    accentGlow: 'rgba(204, 255, 0, 0.32)',
    accentContrast: '#070807',
    swatch: ['#070807', '#E5E7EB', '#CCFF00'],
    inverted: false
  },
  {
    id: 'chrome-monochrome',
    name: 'Chrome Monochrome',
    bg: '#030304',
    surface: '#0E0F12',
    fg: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.55)',
    hairline: 'rgba(255, 255, 255, 0.18)',
    accent: '#D4D4D8',
    accentGlow: 'rgba(212, 212, 216, 0.30)',
    accentContrast: '#050505',
    swatch: ['#030304', '#FFFFFF', '#D4D4D8'],
    inverted: false
  }
];

const VISUAL_MODES = [
  { id: 'kinetic-type', label: 'Kinetic Type Warp', code: '01' },
  { id: 'halftone-matrix', label: 'Halftone Matrix', code: '02' },
  { id: 'brutalist-grid', label: 'Brutalist Grid', code: '03' },
  { id: 'oscilloscope-3d', label: '3D Oscilloscope', code: '04' },
  { id: 'particle-vortex', label: 'Particle Vortex', code: '05' }
];

const PHYSICS_PRESETS = [
  { id: 'wave-ripple', label: 'Wave Ripple' },
  { id: 'magnetic-repel', label: 'Magnetic Repel' },
  { id: 'glitch-slice', label: 'Glitch Slice' },
  { id: 'vortex', label: 'Vortex' }
];

const SYNTH_GROOVES = [
  {
    id: 'berlin-techno',
    name: 'Berlin Dark Techno',
    kickSteps: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    // Rolling 16th minor bassline (A1, A1, C2, G1, A1, E2, D2, C2)
    bassNotes: [55, 55, 65.41, 49.0, 55, 82.41, 73.42, 65.41, 55, 55, 65.41, 49.0, 55, 73.42, 65.41, 49.0],
    bassGates: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
    hatSteps: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 2],
    synthChords: {
      0: [110, 130.81, 164.81], // Am
      6: [98.0, 130.81, 146.83], // G/C
      10: [110, 130.81, 196.0], // Am7
      14: [87.31, 130.81, 164.81] // Fmaj7
    }
  },
  {
    id: 'acid-303',
    name: 'Acid 303 Hypnosis',
    kickSteps: [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0], // 2 = snare/clap layer
    bassNotes: [55, 110, 55, 65.41, 82.41, 55, 98.0, 110, 55, 65.41, 130.81, 55, 73.42, 82.41, 110, 98.0],
    bassGates: [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
    hatSteps: [1, 0, 2, 0, 1, 0, 2, 1, 1, 0, 2, 0, 1, 1, 2, 1],
    synthChords: {
      2: [220, 261.63],
      8: [196.0, 246.94],
      12: [174.61, 220]
    }
  },
  {
    id: 'industrial-break',
    name: 'Industrial Breakbeat',
    kickSteps: [1, 0, 0, 1, 2, 0, 1, 0, 0, 0, 1, 0, 2, 0, 1, 2],
    bassNotes: [41.2, 41.2, 0, 41.2, 49.0, 0, 55.0, 41.2, 41.2, 0, 61.74, 55.0, 49.0, 0, 41.2, 36.71],
    bassGates: [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    hatSteps: [1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 2, 2],
    synthChords: {
      0: [82.41, 123.47, 155.56],
      6: [82.41, 116.54, 146.83],
      11: [98.0, 146.83, 174.61]
    }
  },
  {
    id: 'deep-ambient',
    name: 'Deep Ambient Pulse',
    kickSteps: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    bassNotes: [55, 0, 0, 0, 55, 0, 0, 65.41, 49.0, 0, 0, 0, 43.65, 0, 0, 49.0],
    bassGates: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1],
    hatSteps: [0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 1, 0, 2],
    synthChords: {
      0: [110, 130.81, 164.81, 196.0, 246.94], // Am9
      4: [130.81, 164.81, 196.0, 246.94],
      8: [87.31, 130.81, 164.81, 196.0, 220], // Fmaj9
      12: [98.0, 123.47, 146.83, 196.0] // G6
    }
  }
];

const FONT_STACKS = {
  display: 'Impact, "Arial Narrow", "Helvetica Neue", Arial, sans-serif',
  editorial: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: '"Courier New", Courier, monospace'
};

/**
 * ============================================================================
 * OFFSCREEN 35MM FILM-GRAIN TEXTURE GENERATOR (RUNS ONCE ON MOUNT)
 * ============================================================================
 */
function createFilmGrainPattern(size = 256) {
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  let seed = 9021042;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    lum[i] = (nextRand() + nextRand() + nextRand()) / 3;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const right = y * size + ((x + 1) % size);
      const down = ((y + 1) % size) * size + x;
      const val = lum[idx] * 0.65 + lum[right] * 0.2 + lum[down] * 0.15;
      const contrasted = Math.max(0, Math.min(255, (val - 0.5) * 320 + 128));
      const p = idx * 4;
      data[p] = contrasted;
      data[p + 1] = contrasted;
      data[p + 2] = contrasted;
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tempCtx = document.createElement('canvas').getContext('2d');
  return tempCtx ? tempCtx.createPattern(offscreen, 'repeat') : null;
}

/**
 * ============================================================================
 * 900+ PARTICLE VORTEX INITIALIZER (3D ATTRACTOR FIELD)
 * ============================================================================
 */
function createVortexParticles(count = 940) {
  const particles = [];
  const glyphs = ['+', '×', '▪', '/', '0', '1', '▲', '—'];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const angle = i * 2.399963229728653; // Golden angle distribution
    const radius = 0.12 + Math.pow(u, 0.72) * 1.15;
    const z = 0.25 + ((i * 0.61803398875) % 1) * 2.6;
    particles.push({
      angle,
      baseRadius: radius,
      z,
      baseZ: z,
      speed: (0.28 + (i % 7) * 0.065) * (i % 2 === 0 ? 1 : -0.75),
      size: 1.5 + (i % 5) * 0.7,
      kind: i % 11 === 0 ? 'glyph' : i % 4 === 0 ? 'shard' : 'pixel',
      glyph: glyphs[i % glyphs.length],
      isAccent: i % 9 === 0,
      phase: (i * 0.37) % (Math.PI * 2)
    });
  }
  return particles;
}

/**
 * ============================================================================
 * TYPOGRAPHY & SHOCKWAVE GEOMETRY HELPERS
 * ============================================================================
 */
function drawTrackedText(ctx, text, x, y, tracking = 0, align = 'center', strokeOnly = false) {
  if (!text) return;
  const chars = String(text).split('');
  let totalWidth = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalWidth += w;
    return w;
  });
  totalWidth += tracking * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    if (strokeOnly) {
      ctx.strokeText(chars[i], cursorX, y);
    } else {
      ctx.fillText(chars[i], cursorX, y);
    }
    cursorX += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function fitFontToWidth(ctx, text, maxWidth, baseSize, minSize = 16, weight = '900') {
  let size = Math.max(minSize, baseSize);
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${FONT_STACKS.display}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function sampleShockwaves(ripples, px, py, now, maxRadius) {
  let radialDisplacement = 0;
  let accentHighlight = 0;

  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i];
    const age = now - r.birth;
    if (age < 0 || age > 1.8) continue;
    const waveRadius = age * maxRadius * 0.72;
    const bandWidth = Math.max(24, maxRadius * 0.14);
    const dist = Math.hypot(px - r.x, py - r.y);
    const delta = Math.abs(dist - waveRadius);
    if (delta < bandWidth) {
      const envelope = (1 - delta / bandWidth) * Math.pow(1 - age / 1.8, 1.35) * r.strength;
      radialDisplacement += envelope;
      accentHighlight = Math.max(accentHighlight, envelope);
    }
  }

  return { radialDisplacement, accentHighlight };
}

/**
 * ============================================================================
 * MODE 01: KINETIC TYPE WARP (4 MOTION PHYSICS PRESETS + CHROMATIC SHEAR)
 * ============================================================================
 */
function renderKineticTypeWarp(ctx, w, h, config, theme, physics, energy) {
  const { headline, subLabel, warpIntensity, physicsPreset, bpm } = config;
  const { time, effX, effY, vx, vy, ripples, glyphSprings } = physics;
  const warpNorm = warpIntensity / 100; // 0.0 .. 1.5
  const pad = Math.min(w, h) * 0.05;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top telemetry header
  ctx.fillStyle = theme.muted;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(
    ctx,
    `KAGESTUDIO // ${physicsPreset.toUpperCase()}`,
    pad + 14,
    pad + 22,
    2,
    'left'
  );
  drawTrackedText(
    ctx,
    `WARP ${Math.round(warpIntensity)}% • ${Math.round(bpm)} BPM`,
    w - pad - 14,
    pad + 22,
    2,
    'right'
  );

  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'AUDIOVISUAL KINETIC LAB').toUpperCase();
  const rows = [
    { text: cleanHeadline, style: 'solid', scale: 1.0 },
    { text: cleanHeadline, style: 'outline', scale: 1.0 },
    { text: cleanHeadline, style: 'accent-band', scale: 0.96 },
    { text: cleanHeadline, style: 'solid', scale: 1.0 },
    { text: cleanHeadline, style: 'outline', scale: 1.0 }
  ];

  const stackTop = h * 0.15;
  const stackBottom = h * 0.85;
  const rowHeight = (stackBottom - stackTop) / rows.length;
  const baseFontSize = fitFontToWidth(
    ctx,
    cleanHeadline,
    w * 0.82,
    Math.round(rowHeight * 0.86),
    20
  );

  const speedMag = Math.hypot(vx, vy);
  const shearAmount = Math.max(-0.48, Math.min(0.48, (vx / Math.max(w, 400)) * 2.3 * warpNorm));
  const chromaSplit = Math.min(
    30,
    (speedMag * 0.03 + energy.bass * 20 + energy.treble * 10) * (0.25 + warpNorm * 0.85)
  );

  rows.forEach((row, rIdx) => {
    // Perspective Ribbon preset applies 3D depth scaling across stacked rows
    const depthNorm = (rIdx + 1) / rows.length; // 0.2 .. 1.0
    const zVal =
      physicsPreset === 'vortex'
        ? 0.55 + Math.abs(Math.sin(time * 1.4 + rIdx * 0.7)) * 0.85
        : 1.0;
    const safeZ = Math.max(0.2, zVal);
    const perspScale =
      physicsPreset === 'vortex' ? (0.68 + depthNorm * 0.42) / safeZ : 1.0;

    const centerY = stackTop + rowHeight * (rIdx + 0.5);
    const wavePhase = time * (bpm / 60) * Math.PI + rIdx * 0.88;

    let rowOffsetX =
      Math.sin(wavePhase) *
      (16 * warpNorm + energy.bass * 26) *
      (rIdx % 2 === 0 ? 1 : -1);

    // Glitch Slice preset adds sharp quantized horizontal slice jumps on beat transients
    if (physicsPreset === 'glitch-slice') {
      const sliceStep = Math.floor(time * (bpm / 15) + rIdx * 3.7);
      const pseudoNoise = Math.sin(sliceStep * 19.19 + rIdx * 7.3);
      if (Math.abs(pseudoNoise) > 0.55 - energy.bass * 0.35) {
        rowOffsetX += pseudoNoise * 54 * warpNorm * (0.5 + energy.bass);
      }
    }

    // Accent banner strip on center row
    if (row.style === 'accent-band') {
      const bandH = rowHeight * 0.82;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(pad + 1, centerY - bandH / 2, w - (pad + 1) * 2, bandH);
    }

    const fontSize = Math.max(14, Math.round(baseFontSize * row.scale * Math.min(1.35, perspScale)));
    ctx.font = `900 ${fontSize}px ${FONT_STACKS.display}`;
    const chars = row.text.split('');
    const tracking = Math.max(2, fontSize * 0.045);
    const charWidths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      charWidths.reduce((acc, cw) => acc + cw, 0) + tracking * Math.max(0, chars.length - 1);

    let cursorX = w * 0.5 - totalW / 2 + rowOffsetX;

    chars.forEach((ch, cIdx) => {
      const cw = charWidths[cIdx];
      const homeX = cursorX + cw / 2;
      const homeY = centerY + fontSize * 0.34;
      const springKey = `${rIdx}-${cIdx}`;

      let sp = glyphSprings.get(springKey);
      if (!sp) {
        sp = { dx: 0, dy: 0, vx: 0, vy: 0 };
        glyphSprings.set(springKey, sp);
      }

      let targetDx = 0;
      let targetDy = 0;
      const influenceRadius = Math.min(w, h) * (0.28 + warpNorm * 0.22);
      const dxMouse = homeX - effX;
      const dyMouse = homeY - effY;
      const dist = Math.hypot(dxMouse, dyMouse);

      if (physicsPreset === 'wave-ripple') {
        targetDy += Math.sin(time * 3.6 + cIdx * 0.55 + rIdx * 0.8) * (14 * warpNorm + energy.mid * 16);
        if (dist < influenceRadius && dist > 0.001) {
          const falloff = Math.pow(1 - dist / influenceRadius, 2);
          targetDx += (dxMouse / dist) * falloff * (45 * warpNorm);
          targetDy += (dyMouse / dist) * falloff * (32 * warpNorm);
        }
      } else if (physicsPreset === 'magnetic-repel') {
        if (dist < influenceRadius * 1.25 && dist > 0.001) {
          const falloff = Math.pow(1 - dist / (influenceRadius * 1.25), 1.8);
          const push = falloff * (78 + warpNorm * 105);
          targetDx += (dxMouse / dist) * push + vx * falloff * 0.14;
          targetDy += (dyMouse / dist) * push * 0.72 + vy * falloff * 0.1;
        }
      } else if (physicsPreset === 'glitch-slice') {
        const glitchTick = Math.floor(time * 14 + cIdx * 1.7 + rIdx * 5.1);
        const gVal = Math.cos(glitchTick * 12.9898);
        if (gVal > 0.68) {
          targetDx += Math.sin(glitchTick * 4.1) * 28 * warpNorm;
          targetDy += (cIdx % 2 === 0 ? -1 : 1) * 10 * warpNorm * (0.4 + energy.treble);
        }
      } else if (physicsPreset === 'vortex') {
        const relX = homeX - w * 0.5;
        const relY = homeY - h * 0.5;
        const ang = Math.atan2(relY, relX) + Math.sin(time * 1.8 + rIdx * 0.5) * 0.35 * warpNorm;
        const rad = Math.hypot(relX, relY) * (1 + energy.bass * 0.16 * warpNorm);
        targetDx += Math.cos(ang) * rad - relX;
        targetDy += Math.sin(ang) * rad - relY;
      }

      // Click shockwaves displace glyphs outward radially
      const shock = sampleShockwaves(ripples, homeX, homeY, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.001) {
        const lastRipple = ripples[ripples.length - 1];
        if (lastRipple) {
          const ang = Math.atan2(homeY - lastRipple.y, homeX - lastRipple.x);
          targetDx += Math.cos(ang) * shock.radialDisplacement * 52;
          targetDy += Math.sin(ang) * shock.radialDisplacement * 38;
        }
      }

      // Critically-damped spring integration
      sp.vx = (sp.vx + (targetDx - sp.dx) * 0.18) * 0.74;
      sp.vy = (sp.vy + (targetDy - sp.dy) * 0.18) * 0.74;
      sp.dx += sp.vx;
      sp.dy += sp.vy;

      const drawX = homeX + sp.dx;
      const drawY = homeY + sp.dy;
      const glyphDisp = Math.hypot(sp.dx, sp.dy);

      ctx.save();
      ctx.translate(drawX, drawY);
      const localShear = shearAmount + (sp.vx / Math.max(fontSize, 24)) * 0.35;
      ctx.transform(1, 0, localShear, 1, 0, 0);
      ctx.textAlign = 'center';

      // Theme-accent chromatic split ghost pass
      if (chromaSplit > 1.2 || glyphDisp > 3.5 || shock.accentHighlight > 0.1) {
        const splitX = chromaSplit * 0.65 + sp.dx * 0.18;
        ctx.fillStyle = row.style === 'accent-band' ? theme.bg : theme.accent;
        ctx.globalAlpha = 0.78;
        ctx.fillText(ch, splitX, 0);
        ctx.globalAlpha = 1;
      }

      // Main glyph render
      if (row.style === 'outline') {
        ctx.strokeStyle = shock.accentHighlight > 0.25 ? theme.accent : theme.fg;
        ctx.lineWidth = Math.max(1.4, fontSize * 0.022);
        ctx.strokeText(ch, 0, 0);
      } else if (row.style === 'accent-band') {
        ctx.fillStyle = theme.accentContrast;
        ctx.fillText(ch, 0, 0);
      } else {
        ctx.fillStyle = theme.fg;
        ctx.fillText(ch, 0, 0);
      }

      ctx.restore();
      cursorX += cw + tracking;
    });

    if (
      rIdx < rows.length - 1 &&
      row.style !== 'accent-band' &&
      rows[rIdx + 1].style !== 'accent-band'
    ) {
      ctx.strokeStyle = theme.hairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad + 14, stackTop + rowHeight * (rIdx + 1));
      ctx.lineTo(w - pad - 14, stackTop + rowHeight * (rIdx + 1));
      ctx.stroke();
    }
  });

  // Bottom sub-label & coordinate bar
  ctx.fillStyle = theme.accent;
  ctx.fillRect(pad + 14, h - pad - 28, 8, 8);
  ctx.fillStyle = theme.fg;
  ctx.font = `700 ${Math.max(11, Math.round(Math.min(w, h) * 0.017))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, pad + 30, h - pad - 20, 2.4, 'left');

  ctx.fillStyle = theme.muted;
  drawTrackedText(
    ctx,
    `X:${Math.round(effX)} Y:${Math.round(effY)}`,
    w - pad - 14,
    h - pad - 20,
    2,
    'right'
  );

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 02: HALFTONE MATRIX (OPTICAL DOT-MATRIX, CROSSHAIRS & FFT FIELD)
 * ============================================================================
 */
function renderHalftoneMatrix(ctx, w, h, config, theme, physics, energy) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, effX, effY, ripples, freqBins } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.048;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const targetSpacing = Math.max(17, Math.round(Math.min(w, h) / 30));
  const innerW = w - pad * 2.5;
  const innerH = h - pad * 2.5;
  const cols = Math.max(12, Math.floor(innerW / targetSpacing));
  const rows = Math.max(12, Math.floor(innerH / targetSpacing));
  const stepX = innerW / (cols - 1);
  const stepY = innerH / (rows - 1);
  const startX = (w - innerW) / 2;
  const startY = (h - innerH) / 2;
  const maxDotR = Math.min(stepX, stepY) * 0.45;
  const centerX = w * 0.5;
  const centerY = h * 0.5;
  const maxStageDist = Math.hypot(centerX, centerY);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = startX + c * stepX;
      const gy = startY + r * stepY;

      const distCenter = Math.hypot(gx - centerX, gy - centerY);
      const normCenter = distCenter / Math.max(1, maxStageDist);

      // Map column to FFT frequency band
      const binIdx = Math.min(freqBins.length - 1, Math.floor((c / cols) * freqBins.length * 0.7));
      const fftVal = (freqBins[binIdx] || 0) / 255;

      const wave =
        Math.sin(distCenter * 0.026 - time * (bpm / 28)) * 0.5 +
        Math.cos((c - r) * 0.36 + time * 1.7) * 0.5;
      const audioBoost =
        energy.bass * Math.max(0, 1 - Math.abs(normCenter - 0.38) * 2.4) * 0.92 +
        energy.treble * 0.28 +
        fftVal * 0.45;

      let scale = 0.24 + (wave * 0.5 + 0.5) * 0.34 * (0.35 + warpNorm) + audioBoost;
      let angle = wave * 0.65 + time * 0.45;
      let isAccent = false;

      // Interactive Cursor Gravity Lens
      const dx = gx - effX;
      const dy = gy - effY;
      const dMouse = Math.hypot(dx, dy);
      const lensR = Math.min(w, h) * (0.24 + warpNorm * 0.22);
      if (dMouse < lensR) {
        const lensFactor = Math.pow(1 - dMouse / lensR, 1.7);
        scale += lensFactor * (0.74 + warpNorm * 0.45);
        angle = Math.atan2(dy, dx);
        if (lensFactor > 0.48) isAccent = true;
      }

      // Click shockwave ring energy
      const shock = sampleShockwaves(ripples, gx, gy, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.01) {
        scale += shock.radialDisplacement * 0.85;
        angle += shock.radialDisplacement * Math.PI;
        if (shock.accentHighlight > 0.2) isAccent = true;
      }

      const clampedScale = Math.max(0.08, Math.min(1.22, scale));
      const radius = maxDotR * clampedScale;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(angle);

      if (isAccent) {
        ctx.fillStyle = theme.accent;
        ctx.strokeStyle = theme.accent;
      } else {
        ctx.fillStyle = theme.fg;
        ctx.strokeStyle = theme.muted;
      }

      const parity = (r + c) % 4;
      if (parity === 0 && clampedScale > 0.68) {
        const barLen = radius * 2.1;
        const barThick = Math.max(1.6, radius * 0.42);
        ctx.fillRect(-barLen / 2, -barThick / 2, barLen, barThick);
      } else if (parity === 2 && clampedScale < 0.48) {
        const arm = Math.max(2.5, radius * 1.4);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-arm, 0);
        ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm);
        ctx.lineTo(0, arm);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.2, radius), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // Central Brutalist Typographic Lockup Plate
  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'AUDIOVISUAL KINETIC LAB').toUpperCase();
  const plateW = Math.min(
    w * 0.8,
    Math.max(w * 0.48, cleanHeadline.length * Math.min(w, h) * 0.044)
  );
  const plateH = Math.min(h * 0.28, Math.max(112, Math.min(w, h) * 0.23));
  const plateX = centerX - plateW / 2;
  const plateY = centerY - plateH / 2;

  ctx.fillStyle = theme.bg;
  ctx.fillRect(plateX, plateY, plateW, plateH);
  ctx.strokeStyle = theme.fg;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(plateX, plateY, plateW, plateH);

  ctx.fillStyle = theme.accent;
  ctx.fillRect(plateX, plateY, 12, plateH);

  const hlSize = fitFontToWidth(
    ctx,
    cleanHeadline,
    plateW * 0.84,
    Math.round(plateH * 0.46),
    18
  );
  ctx.fillStyle = theme.fg;
  ctx.font = `900 ${hlSize}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, centerX + 6, centerY + hlSize * 0.14, 3, 'center');

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(plateH * 0.1))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, centerX + 6, plateY + plateH * 0.82, 2.2, 'center');

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 03: BRUTALIST GRID (SWISS EDITORIAL, MARQUEES & WIREFRAME GEOMETRY)
 * ============================================================================
 */
function renderBrutalistGrid(ctx, w, h, config, theme, physics, energy) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, effX, effY, vx, ripples, gridInverted, freqBins } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.045;

  const baseBg = gridInverted ? theme.fg : theme.bg;
  const baseFg = gridInverted ? theme.bg : theme.fg;
  const baseHairline = gridInverted
    ? theme.inverted
      ? 'rgba(242,240,232,0.22)'
      : 'rgba(5,5,5,0.22)'
    : theme.hairline;

  ctx.save();
  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, w, h);

  const gridX = pad;
  const gridY = pad;
  const gridW = w - pad * 2;
  const gridH = h - pad * 2;

  const marqueeH = Math.max(30, gridH * 0.075);
  const splitX = gridX + gridW * 0.62;
  const midY = gridY + marqueeH + (gridH - marqueeH * 2) * 0.56;

  ctx.strokeStyle = baseFg;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(gridX, gridY, gridW, gridH);

  const drawMarqueeBand = (y, bandH, text, direction = 1, accentBand = false) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(gridX, y, gridW, bandH);
    ctx.clip();

    if (accentBand) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(gridX, y, gridW, bandH);
    }

    const fontSize = Math.round(bandH * 0.56);
    ctx.font = `900 ${fontSize}px ${FONT_STACKS.display}`;
    const unitText = `${text}  ///  `;
    const unitW = Math.max(40, ctx.measureText(unitText).width);
    const speed =
      (65 + bpm * 0.6 + Math.abs(vx) * 0.32 + energy.bass * 125) * (0.35 + warpNorm * 0.8);
    const offset = (((time * speed * direction) % unitW) + unitW) % unitW;

    ctx.fillStyle = accentBand ? theme.accentContrast : baseFg;
    let drawX = gridX - offset;
    while (drawX < gridX + gridW + unitW) {
      ctx.fillText(unitText, drawX, y + bandH * 0.72);
      drawX += unitW;
    }
    ctx.restore();

    ctx.strokeStyle = baseFg;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(gridX, y, gridW, bandH);
  };

  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'AUDIOVISUAL KINETIC LAB').toUpperCase();

  drawMarqueeBand(gridY, marqueeH, `${cleanHeadline} • ${cleanSub}`, 1, false);
  drawMarqueeBand(
    gridY + gridH - marqueeH,
    marqueeH,
    `SWISS BRUTALIST SYSTEM • CLICK STAGE TO INVERT POLARITY`,
    -1,
    true
  );

  // Structural internal grid dividers
  ctx.strokeStyle = baseHairline;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(splitX, gridY + marqueeH);
  ctx.lineTo(splitX, gridY + gridH - marqueeH);
  ctx.moveTo(gridX, midY);
  ctx.lineTo(gridX + gridW, midY);
  ctx.stroke();

  // Cell 1: Monumental Brutalist Headline
  const c1X = gridX + 20;
  const c1Y = gridY + marqueeH + 22;
  const c1W = Math.max(80, splitX - gridX - 40);
  const c1H = Math.max(80, midY - (gridY + marqueeH) - 44);

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, 'MODULE 01 // TYPOGRAPHIC CORE', c1X, c1Y + 12, 2, 'left');

  const bigSize = fitFontToWidth(ctx, cleanHeadline, c1W, Math.round(c1H * 0.44), 20);
  ctx.fillStyle = baseFg;
  ctx.font = `900 ${bigSize}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, c1X, c1Y + c1H * 0.56, 2, 'left');

  ctx.fillStyle = baseFg;
  ctx.globalAlpha = 0.74;
  ctx.font = `700 ${Math.max(11, Math.round(Math.min(w, h) * 0.016))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, c1X, c1Y + c1H * 0.85, 1.8, 'left');
  ctx.globalAlpha = 1;

  // Cell 2: Rotating Octagonal Wireframe Geometry
  const c2CX = splitX + (gridX + gridW - splitX) / 2;
  const c2CY = gridY + marqueeH + (midY - (gridY + marqueeH)) / 2;
  const maxR = Math.max(
    24,
    Math.min(gridX + gridW - splitX, midY - (gridY + marqueeH)) * 0.38
  );

  ctx.save();
  ctx.translate(c2CX, c2CY);
  const mouseTilt = ((effX - c2CX) / Math.max(w, 300)) * 1.4;
  const rot = time * (0.45 + warpNorm * 0.65) + mouseTilt;

  [1.0, 0.74, 0.48].forEach((scale, idx) => {
    ctx.save();
    ctx.rotate(idx % 2 === 0 ? rot : -rot * 1.3);
    ctx.strokeStyle = idx === 1 ? theme.accent : baseFg;
    ctx.lineWidth = idx === 1 ? 2.2 : 1.2;
    ctx.beginPath();
    const sides = idx === 0 ? 8 : idx === 1 ? 6 : 4;
    const pulseR = maxR * scale * (1 + energy.bass * 0.16);
    for (let s = 0; s < sides; s++) {
      const a = (Math.PI * 2 * s) / sides;
      const px = Math.cos(a) * pulseR;
      const py = Math.sin(a) * pulseR;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  });

  ctx.strokeStyle = baseHairline;
  ctx.beginPath();
  ctx.moveTo(-maxR * 1.15, 0);
  ctx.lineTo(maxR * 1.15, 0);
  ctx.moveTo(0, -maxR * 1.15);
  ctx.lineTo(0, maxR * 1.15);
  ctx.stroke();
  ctx.restore();

  // Cell 3: Live Coordinate & Frequency Telemetry
  const c3X = gridX + 20;
  const c3Y = midY + 20;
  const c3H = Math.max(60, gridY + gridH - marqueeH - midY - 32);
  const dominantFreq = Math.round(55 + energy.bass * 210 + (effY / Math.max(h, 1)) * 420);

  const telemetry = [
    {
      k: 'CURSOR VECTOR',
      v: `X:${String(Math.round(effX)).padStart(4, '0')}  Y:${String(Math.round(effY)).padStart(4, '0')}`
    },
    { k: 'TEMPO / CLOCK', v: `${bpm} BPM // ${(time % 60).toFixed(2)}S` },
    {
      k: 'SPECTRAL PEAK',
      v: `${dominantFreq} HZ // GAIN ${Math.round((0.35 + energy.bass) * 100)}%`
    },
    { k: 'POLARITY STATE', v: gridInverted ? 'INVERTED [01]' : 'STANDARD [00]' }
  ];

  telemetry.forEach((row, idx) => {
    const ry = c3Y + (c3H / telemetry.length) * (idx + 0.65);
    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.014))}px ${FONT_STACKS.mono}`;
    drawTrackedText(ctx, row.k, c3X, ry, 1.8, 'left');

    ctx.fillStyle = baseFg;
    drawTrackedText(ctx, row.v, splitX - 20, ry, 1.5, 'right');
  });

  // Cell 4: 16-Bar Live FFT & Kinetic Spectrum Matrix
  const c4X = splitX + 18;
  const c4Y = midY + 18;
  const c4W = Math.max(40, gridX + gridW - splitX - 36);
  const c4H = Math.max(40, gridY + gridH - marqueeH - midY - 36);
  const bars = 16;
  const barStep = c4W / bars;
  const barW = Math.max(3, barStep * 0.58);

  for (let b = 0; b < bars; b++) {
    const binIdx = Math.min(freqBins.length - 1, Math.floor((b / bars) * freqBins.length * 0.72));
    const fftNorm = (freqBins[binIdx] || 0) / 255;
    const phase = time * (bpm / 15) + b * 0.55;
    const val =
      0.18 +
      (Math.sin(phase) * 0.5 + 0.5) * 0.46 * (0.35 + warpNorm * 0.7) +
      energy.bass * (b % 4 === 0 ? 0.55 : 0.24) +
      fftNorm * 0.55;
    const clamped = Math.min(1, val);
    const bh = Math.max(6, c4H * clamped);

    ctx.fillStyle = b % 4 === 0 ? theme.accent : baseFg;
    ctx.fillRect(c4X + b * barStep, c4Y + c4H - bh, barW, bh);
  }

  // Click shockwaves
  ripples.forEach((r) => {
    const age = time - r.birth;
    if (age >= 0 && age <= 1.6) {
      const radius = age * Math.max(w, h) * 0.65;
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = (1 - age / 1.6) * 0.85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 04: 3D OSCILLOSCOPE (FIXED & UPGRADED — 36 PERSPECTIVE RIBBON WAVES)
 * Clamped safeZ perspective math + glowing horizon grid + guaranteed Frame 1 geometry
 * ============================================================================
 */
function renderOscilloscope3D(ctx, w, h, config, theme, physics, energy) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, effX, effY, ripples, freqBins } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.048;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'AUDIOVISUAL KINETIC LAB').toUpperCase();

  // Header lockup
  ctx.fillStyle = theme.fg;
  ctx.font = `900 ${Math.max(18, Math.round(Math.min(w, h) * 0.042))}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, pad + 18, pad + Math.min(w, h) * 0.055, 3, 'left');

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(
    ctx,
    `3D OSC-36 // ${bpm} BPM`,
    w - pad - 18,
    pad + Math.min(w, h) * 0.048,
    2,
    'right'
  );

  // 1. Glowing 3D Perspective Horizon Grid
  const horizonY = h * 0.22;
  const floorBottomY = h * 0.86;
  const vanishX = w * 0.5 + ((effX - w * 0.5) / Math.max(w, 1)) * (w * 0.14);
  const gridCols = 14;

  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;

  // Horizon baseline
  ctx.beginPath();
  ctx.moveTo(pad + 12, horizonY);
  ctx.lineTo(w - pad - 12, horizonY);
  ctx.stroke();

  // Perspective converging floor rays
  for (let i = 0; i <= gridCols; i++) {
    const t = i / gridCols;
    const bottomX = pad + 12 + t * (w - pad * 2 - 24);
    const topX = vanishX + (t - 0.5) * (w * 0.34);
    ctx.beginPath();
    ctx.moveTo(topX, horizonY);
    ctx.lineTo(bottomX, floorBottomY);
    ctx.stroke();
  }
  ctx.restore();

  // 2. 36 Perspective-Projected 3D Frequency Ribbon Waves (back-to-front painter's order)
  const numWaves = 36;
  const samples = 96;
  const fov = 1.15;
  const maxPeakHeight = (floorBottomY - horizonY) * (0.28 + warpNorm * 0.22);

  for (let waveIdx = 0; waveIdx < numWaves; waveIdx++) {
    // depthNorm: 0 = farthest horizon, 1 = closest foreground
    const depthNorm = waveIdx / (numWaves - 1);
    const rawZ = 2.4 - depthNorm * 1.65; // 2.4 -> 0.75
    const safeZ = Math.max(0.2, rawZ); // Mandatory clamped perspective division
    const perspective = fov / safeZ;

    const baseY = horizonY + Math.pow(depthNorm, 1.12) * (floorBottomY - horizonY);
    const spanW = Math.min(w - pad * 2.2, (w * 0.56) * perspective);
    const leftX = w * 0.5 - spanW / 2 + ((effX - w * 0.5) * 0.08 * (1 - depthNorm));

    ctx.beginPath();
    ctx.moveTo(leftX, baseY + 38);
    ctx.lineTo(leftX, baseY);

    let peakElevation = 0;

    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const x = leftX + u * spanW;

      // Sculptural central envelope so edges taper smoothly onto the grid
      const centerEnv = Math.pow(Math.sin(u * Math.PI), 1.85);

      // Blend real FFT bins (when audio active) + guaranteed procedural multi-harmonic wave
      const binIdx = Math.min(freqBins.length - 1, Math.floor(u * freqBins.length * 0.72));
      const fftNorm = (freqBins[binIdx] || 0) / 255;

      const h1 = Math.sin(u * 13.0 - time * (bpm / 22) + waveIdx * 0.38);
      const h2 = Math.cos(u * 27.0 + time * 2.8 - waveIdx * 0.24);
      const h3 = Math.sin(u * 48.0 - time * 4.6 + waveIdx * 0.58);

      const harmonicRidge =
        Math.abs(h1 * 0.54 + h2 * 0.3 + h3 * 0.16) *
        (0.45 + warpNorm * 0.75 + energy.bass * 1.1 + energy.mid * 0.45);

      let elevation = centerEnv * maxPeakHeight * (harmonicRidge * 0.74 + fftNorm * 0.85);

      // Interactive Cursor Gravity Well
      const dMouse = Math.hypot(x - effX, baseY - effY);
      const wellRadius = Math.min(w, h) * (0.21 + warpNorm * 0.16);
      if (dMouse < wellRadius) {
        const pull = Math.pow(1 - dMouse / wellRadius, 2);
        elevation += pull * maxPeakHeight * (0.78 + warpNorm * 0.48);
      }

      // Click Shockwave Ripples
      const shock = sampleShockwaves(ripples, x, baseY, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.01) {
        elevation += shock.radialDisplacement * maxPeakHeight * 0.8;
      }

      peakElevation = Math.max(peakElevation, elevation);
      ctx.lineTo(x, baseY - elevation);
    }

    ctx.lineTo(leftX + spanW, baseY);
    ctx.lineTo(leftX + spanW, baseY + 38);
    ctx.closePath();

    // Solid background occlusion creates clean 3D hidden-surface removal
    ctx.fillStyle = theme.bg;
    ctx.fill();

    // Depth-faded stroke opacity + active theme accent highlight on energetic peaks
    const isAccentWave =
      (waveIdx % 6 === 0 && energy.bass > 0.22) ||
      peakElevation > maxPeakHeight * 0.88;
    ctx.strokeStyle = isAccentWave ? theme.accent : theme.fg;
    ctx.globalAlpha = 0.24 + depthNorm * 0.76;
    ctx.lineWidth = isAccentWave ? 1.9 : 1.0 + depthNorm * 0.65;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Bottom technical telemetry footer
  ctx.strokeStyle = theme.hairline;
  ctx.beginPath();
  ctx.moveTo(pad + 18, h - pad - 36);
  ctx.lineTo(w - pad - 18, h - pad - 36);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, pad + 18, h - pad - 16, 2, 'left');
  drawTrackedText(
    ctx,
    `BASS ${Math.round(energy.bass * 100)}% // MESH 36×96`,
    w - pad - 18,
    h - pad - 16,
    2,
    'right'
  );

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 05: PARTICLE VORTEX (900+ 3D ATTRACTOR GLYPHS & VECTOR SHARDS)
 * Explodes outward on every kick hit and swirls around the user's cursor
 * ============================================================================
 */
function renderParticleVortex(ctx, w, h, config, theme, physics, energy) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, effX, effY, ripples, particles } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.048;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Subtle orbital reticle rings around vortex center
  const cx = w * 0.5 + (effX - w * 0.5) * 0.28;
  const cy = h * 0.5 + (effY - h * 0.5) * 0.28;
  const baseScale = Math.min(w, h) * 0.44;
  const kickExplosion = 1 + energy.bass * (0.42 + warpNorm * 0.35);

  [0.36, 0.68, 1.0].forEach((rMult, idx) => {
    ctx.save();
    ctx.strokeStyle = idx === 1 ? theme.accent : theme.hairline;
    ctx.globalAlpha = idx === 1 ? 0.35 : 0.7;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, baseScale * rMult * kickExplosion, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Render 940+ 3D-projected orbiting glyphs, pixels, and vector shards
  const fov = 1.25;
  ctx.font = `700 10px ${FONT_STACKS.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];

    // Orbital swirl acceleration + kick drum radial burst
    const theta =
      pt.angle +
      time * pt.speed * (0.55 + warpNorm * 0.85) +
      Math.sin(time * 1.4 + pt.phase) * 0.35 * warpNorm;

    const radialPulse =
      pt.baseRadius *
      baseScale *
      kickExplosion *
      (1 + Math.sin(time * 2.2 + pt.phase) * 0.08 * warpNorm);

    // 3D depth oscillation with safeZ clamp
    const rawZ =
      pt.baseZ + Math.sin(time * 1.3 + pt.phase) * 0.45 - energy.bass * 0.32;
    const safeZ = Math.max(0.2, rawZ);
    const persp = fov / safeZ;

    let px = cx + Math.cos(theta) * radialPulse * persp;
    let py = cy + Math.sin(theta) * radialPulse * 0.84 * persp;

    // Interactive Cursor Swirl / Repulsion Field
    const dx = px - effX;
    const dy = py - effY;
    const dist = Math.hypot(dx, dy);
    const fieldR = Math.min(w, h) * (0.24 + warpNorm * 0.16);
    let nearCursor = false;

    if (dist < fieldR && dist > 0.001) {
      const f = Math.pow(1 - dist / fieldR, 1.6);
      const swirlAngle = Math.atan2(dy, dx) + f * 1.25;
      const newDist = dist + f * 36 * (0.4 + warpNorm);
      px = effX + Math.cos(swirlAngle) * newDist;
      py = effY + Math.sin(swirlAngle) * newDist;
      nearCursor = f > 0.38;
    }

    // Click shockwave impulse
    const shock = sampleShockwaves(ripples, px, py, time, Math.max(w, h));
    if (shock.radialDisplacement > 0.01) {
      const ang = Math.atan2(py - cy, px - cx);
      px += Math.cos(ang) * shock.radialDisplacement * 44;
      py += Math.sin(ang) * shock.radialDisplacement * 44;
      nearCursor = true;
    }

    // Skip particles outside inner frame
    if (px < pad + 6 || px > w - pad - 6 || py < pad + 6 || py > h - pad - 6) continue;

    const alpha = Math.max(0.18, Math.min(0.96, (1.35 / safeZ) * 0.65));
    const pSize = Math.max(1.2, pt.size * persp * 0.85);
    const useAccent = pt.isAccent || nearCursor || (energy.bass > 0.55 && i % 5 === 0);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = useAccent ? theme.accent : theme.fg;
    ctx.strokeStyle = useAccent ? theme.accent : theme.fg;

    if (pt.kind === 'glyph') {
      ctx.fillText(pt.glyph, px, py);
    } else if (pt.kind === 'shard') {
      ctx.translate(px, py);
      ctx.rotate(theta + Math.PI / 2);
      ctx.lineWidth = Math.max(1, pSize * 0.45);
      ctx.beginPath();
      ctx.moveTo(-pSize * 2.2, 0);
      ctx.lineTo(pSize * 2.2, 0);
      ctx.stroke();
    } else {
      ctx.fillRect(px - pSize / 2, py - pSize / 2, pSize, pSize);
    }
    ctx.restore();
  }

  // Central Brutalist Typography Lockup floating cleanly over the vortex core
  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'AUDIOVISUAL KINETIC LAB').toUpperCase();
  const hlSize = fitFontToWidth(
    ctx,
    cleanHeadline,
    w * 0.72,
    Math.round(Math.min(w, h) * 0.115),
    22
  );

  // Subtle dark/light halo behind central type for razor-sharp readability
  ctx.save();
  ctx.fillStyle = theme.bg;
  ctx.globalAlpha = 0.78;
  const pillW = Math.min(w * 0.78, cleanHeadline.length * hlSize * 0.62 + 48);
  const pillH = hlSize * 1.65;
  ctx.fillRect(w * 0.5 - pillW / 2, h * 0.5 - pillH / 2, pillW, pillH);
  ctx.restore();

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(w * 0.5 - pillW / 2, h * 0.5 - pillH / 2, pillW, pillH);

  ctx.fillStyle = theme.fg;
  ctx.font = `900 ${hlSize}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, w * 0.5, h * 0.5 + hlSize * 0.16, 4, 'center');

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(
    ctx,
    `${cleanSub} // ${bpm} BPM`,
    w * 0.5,
    h * 0.5 + pillH * 0.36,
    2.2,
    'center'
  );

  ctx.restore();
}

/**
 * ============================================================================
 * MASTER HIGH-DPI CANVAS COMPOSITOR (NEVER BLANKS ON RESIZE OR MODE SWITCH)
 * ============================================================================
 */
function renderMasterStage(ctx, w, h, config, theme, physics, energy, grainPattern) {
  ctx.save();

  // Solid theme background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  // Dispatch active visual mode
  switch (config.mode) {
    case 'halftone-matrix':
      renderHalftoneMatrix(ctx, w, h, config, theme, physics, energy);
      break;
    case 'brutalist-grid':
      renderBrutalistGrid(ctx, w, h, config, theme, physics, energy);
      break;
    case 'oscilloscope-3d':
      renderOscilloscope3D(ctx, w, h, config, theme, physics, energy);
      break;
    case 'particle-vortex':
      renderParticleVortex(ctx, w, h, config, theme, physics, energy);
      break;
    case 'kinetic-type':
    default:
      renderKineticTypeWarp(ctx, w, h, config, theme, physics, energy);
      break;
  }

  // Adjustable Film Grain & Atmospheric Accent Glow
  const grainNorm = (config.grainGlow ?? 45) / 100;
  if (grainNorm > 0.01) {
    // Subtle radial atmospheric glow in active theme accent
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.08,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    grad.addColorStop(0, theme.accentGlow);
    grad.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = grainNorm * (0.28 + energy.bass * 0.35);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 35mm silver-halide grain overlay
    if (grainPattern) {
      ctx.save();
      ctx.globalCompositeOperation = theme.inverted ? 'multiply' : 'overlay';
      ctx.globalAlpha = (theme.inverted ? 0.24 : 0.42) * grainNorm;
      ctx.fillStyle = grainPattern;
      const jx = Math.sin(physics.time * 47.3) * 10;
      const jy = Math.cos(physics.time * 39.1) * 10;
      ctx.translate(jx, jy);
      ctx.fillRect(-24, -24, w + 48, h + 48);
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * ============================================================================
 * 4-TRACK 16-STEP WEB AUDIO GROOVE ENGINE (PRECISE LOOKAHEAD SCHEDULER)
 * ============================================================================
 */
function useFourTrackGrooveEngine(enabled, bpm, grooveId, trackMutes, onStepChange) {
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamDestRef = useRef(null);
  const schedulerTimerRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const current16thStepRef = useRef(0);
  const noiseBufferRef = useRef(null);

  const energyRef = useRef({
    bass: 0,
    mid: 0,
    treble: 0,
    freqBins: new Uint8Array(64)
  });

  const paramsRef = useRef({ bpm, grooveId, trackMutes, onStepChange });
  paramsRef.current = { bpm, grooveId, trackMutes, onStepChange };

  // Synthesize individual instrument voices at exact Web Audio timestamp `t`
  const scheduleVoice = useCallback((ctx, analyser, stepIndex, t) => {
    const { bpm: curBpm, grooveId: curGrooveId, trackMutes: mutes } = paramsRef.current;
    const groove = SYNTH_GROOVES.find((g) => g.id === curGrooveId) || SYNTH_GROOVES[0];
    const stepDur = 60 / curBpm / 4;

    // Ensure reusable white-noise buffer for hi-hats & snares
    if (!noiseBufferRef.current) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      noiseBufferRef.current = buf;
    }

    // 1. KICK (and snare/clap layer when kickSteps[step] === 2)
    const kickTrig = groove.kickSteps[stepIndex];
    if (kickTrig > 0 && !mutes.kick) {
      energyRef.current.bass = 1.0;

      // Sub-kick body
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(138, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.3);

      gain.gain.setValueAtTime(0.62, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(gain);
      gain.connect(analyser);
      osc.start(t);
      osc.stop(t + 0.35);

      // Industrial / Acid snare/clap snap on step value 2
      if (kickTrig === 2 && noiseBufferRef.current) {
        energyRef.current.mid = Math.max(energyRef.current.mid, 0.9);
        const snareSrc = ctx.createBufferSource();
        snareSrc.buffer = noiseBufferRef.current;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1650, t);
        bp.Q.setValueAtTime(1.4, t);

        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.28, t);
        sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

        snareSrc.connect(bp);
        bp.connect(sGain);
        sGain.connect(analyser);
        snareSrc.start(t);
        snareSrc.stop(t + 0.17);
      }
    }

    // 2. BASS (Rolling minor / squelchy 303 / FM growl)
    const bassFreq = groove.bassNotes[stepIndex];
    const bassGate = groove.bassGates[stepIndex];
    if (bassFreq > 0 && bassGate > 0 && !mutes.bass) {
      energyRef.current.mid = Math.max(energyRef.current.mid, 0.85);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      const isAcid = curGrooveId === 'acid-303';
      osc.type = isAcid ? 'sawtooth' : curGrooveId === 'deep-ambient' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(bassFreq, t);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(isAcid ? 11.5 : 5.5, t);
      const cutoffPeak = isAcid ? 1350 : curGrooveId === 'industrial-break' ? 780 : 480;
      filter.frequency.setValueAtTime(110, t);
      filter.frequency.exponentialRampToValueAtTime(cutoffPeak, t + stepDur * 0.35);
      filter.frequency.exponentialRampToValueAtTime(115, t + stepDur * 1.35);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isAcid ? 0.24 : 0.28, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.4);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(analyser);
      osc.start(t);
      osc.stop(t + stepDur * 1.45);
    }

    // 3. HATS (Closed metallic ticks + open off-beat hats)
    const hatTrig = groove.hatSteps[stepIndex];
    if (hatTrig > 0 && !mutes.hats && noiseBufferRef.current) {
      energyRef.current.treble = Math.max(
        energyRef.current.treble,
        hatTrig === 2 ? 0.95 : 0.55
      );
      const src = ctx.createBufferSource();
      src.buffer = noiseBufferRef.current;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(hatTrig === 2 ? 6200 : 8200, t);

      const dur = hatTrig === 2 ? 0.14 : 0.038;
      const g = ctx.createGain();
      g.gain.setValueAtTime(hatTrig === 2 ? 0.14 : 0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(hp);
      hp.connect(g);
      g.connect(analyser);
      src.start(t);
      src.stop(t + dur + 0.01);
    }

    // 4. SYNTH (Dark minor stabs / polyphonic chords / ambient pads)
    const chord = groove.synthChords[stepIndex];
    if (chord && !mutes.synth) {
      energyRef.current.mid = Math.max(energyRef.current.mid, 0.8);
      energyRef.current.treble = Math.max(energyRef.current.treble, 0.72);

      const chordDur = curGrooveId === 'deep-ambient' ? stepDur * 3.8 : stepDur * 1.8;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.2, t);
      filter.frequency.setValueAtTime(320, t);
      filter.frequency.exponentialRampToValueAtTime(1650, t + chordDur * 0.3);
      filter.frequency.exponentialRampToValueAtTime(280, t + chordDur);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, t);
      masterGain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      masterGain.gain.exponentialRampToValueAtTime(0.001, t + chordDur);

      filter.connect(masterGain);
      masterGain.connect(analyser);

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.detune.setValueAtTime((idx - 1) * 7, t);
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + chordDur + 0.02);
      });
    }
  }, []);

  // Immediate tactile preview trigger when clicking an unmuted track pad
  const triggerTrackPreview = useCallback((trackName) => {
    const ctx = audioCtxRef.current;
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;

    if (trackName === 'kick') {
      energyRef.current.bass = 1.0;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.25);
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(analyser);
      osc.start(now);
      osc.stop(now + 0.29);
    } else if (trackName === 'bass') {
      energyRef.current.mid = 0.9;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65.41, now);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(analyser);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (trackName === 'hats' && noiseBufferRef.current) {
      energyRef.current.treble = 0.9;
      const src = ctx.createBufferSource();
      src.buffer = noiseBufferRef.current;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7200, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      src.connect(hp);
      hp.connect(g);
      g.connect(analyser);
      src.start(now);
      src.stop(now + 0.09);
    } else if (trackName === 'synth') {
      energyRef.current.treble = 0.85;
      [220, 261.63, 329.63].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(g);
        g.connect(analyser);
        osc.start(now);
        osc.stop(now + 0.33);
      });
    }
  }, []);

  // Lookahead scheduler lifecycle
  useEffect(() => {
    if (enabled) {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.78;
          analyser.connect(ctx.destination);

          try {
            const dest = ctx.createMediaStreamDestination();
            analyser.connect(dest);
            streamDestRef.current = dest;
          } catch {
            streamDestRef.current = null;
          }

          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          energyRef.current.freqBins = new Uint8Array(analyser.frequencyBinCount);
        }
      }

      const ctx = audioCtxRef.current;
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        nextNoteTimeRef.current = ctx.currentTime + 0.03;
        current16thStepRef.current = 0;

        const lookaheadMs = 25;
        const scheduleAheadSec = 0.1;

        schedulerTimerRef.current = window.setInterval(() => {
          if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
          const curCtx = audioCtxRef.current;
          while (nextNoteTimeRef.current < curCtx.currentTime + scheduleAheadSec) {
            const step = current16thStepRef.current;
            scheduleVoice(curCtx, analyserRef.current, step, nextNoteTimeRef.current);
            paramsRef.current.onStepChange?.(step);

            const secPer16th = 60 / paramsRef.current.bpm / 4;
            nextNoteTimeRef.current += secPer16th;
            current16thStepRef.current = (step + 1) % 16;
          }
        }, lookaheadMs);
      }
    } else {
      if (schedulerTimerRef.current) {
        clearInterval(schedulerTimerRef.current);
        schedulerTimerRef.current = null;
      }
      paramsRef.current.onStepChange?.(-1);
    }

    return () => {
      if (schedulerTimerRef.current) {
        clearInterval(schedulerTimerRef.current);
        schedulerTimerRef.current = null;
      }
    };
  }, [enabled, scheduleVoice]);

  // Hybrid Energy Sampler: Always returns lively, non-zero energy from Frame 1
  const sampleHybridEnergy = useCallback(
    (time, currentBpm) => {
      const e = energyRef.current;
      const beatPhase = (time * (currentBpm / 60)) % 1;
      const idleBass = Math.pow(1 - beatPhase, 3.2) * 0.45;
      const idleMid = (Math.sin(time * (currentBpm / 30) * Math.PI) * 0.5 + 0.5) * 0.32;
      const idleTreble =
        (Math.cos(time * (currentBpm / 15) * Math.PI + 0.7) * 0.5 + 0.5) * 0.25;

      const audioActive =
        enabled && analyserRef.current && audioCtxRef.current?.state === 'running';

      if (audioActive) {
        analyserRef.current.getByteFrequencyData(e.freqBins);
        e.bass *= 0.87;
        e.mid *= 0.87;
        e.treble *= 0.84;

        return {
          bass: Math.max(e.bass, idleBass * 0.35),
          mid: Math.max(e.mid, idleMid * 0.35),
          treble: Math.max(e.treble, idleTreble * 0.35),
          freqBins: e.freqBins
        };
      }

      // Synthetic procedural FFT spectrum when audio is OFF so bars & waves stay rich
      for (let i = 0; i < e.freqBins.length; i++) {
        const norm = i / e.freqBins.length;
        const val =
          (Math.sin(time * 4.2 + i * 0.45) * 0.5 + 0.5) * (1 - norm * 0.65) * 140 * idleBass +
          28;
        e.freqBins[i] = Math.min(255, Math.max(0, Math.round(val)));
      }

      return {
        bass: idleBass,
        mid: idleMid,
        treble: idleTreble,
        freqBins: e.freqBins
      };
    },
    [enabled]
  );

  return { sampleHybridEnergy, streamDestRef, triggerTrackPreview };
}

/**
 * ============================================================================
 * CUSTOM GEOMETRIC KAGESTUDIO LOGO MARK (DYNAMIC THEME ACCENT)
 * ============================================================================
 */
function KageGeometricMark({ accent }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect x="2" y="2" width="24" height="24" stroke="#F4F4F0" strokeWidth="1.8" fill="#050505" />
      <circle cx="14" cy="14" r="6.5" stroke="rgba(244,244,240,0.35)" strokeWidth="1.2" />
      <line x1="22" y1="6" x2="6" y2="22" stroke={accent} strokeWidth="2.5" />
      <rect x="12.5" y="12.5" width="3" height="3" fill="#F4F4F0" />
    </svg>
  );
}

/**
 * ============================================================================
 * EXPORT JSX MODAL
 * ============================================================================
 */
function ExportJSXModal({ isOpen, onClose, config, activeTheme }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const exportedCode = `import React, { useEffect, useRef } from 'react';

// KageStudio — Audiovisual Kinetic Typography & Optical Brutalist Component
export function KageAudiovisualStage({
  headline = "${config.headline}",
  subLabel = "${config.subLabel}",
  mode = "${config.mode}", // "kinetic-type" | "halftone-matrix" | "brutalist-grid" | "oscilloscope-3d" | "particle-vortex"
  physicsPreset = "${config.physicsPreset}",
  theme = "${config.themeId}",
  accentColor = "${activeTheme.accent}",
  aspectRatio = "${config.aspectRatio}",
  warpIntensity = ${config.warpIntensity},
  grainGlow = ${config.grainGlow},
  bpm = ${config.bpm}
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId;
    const render = (now) => {
      const t = now * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // High-DPI kinetic render loop synced at 60fps
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [headline, subLabel, mode, physicsPreset, theme, accentColor, aspectRatio, warpIntensity, grainGlow, bpm]);

  return (
    <div className="relative w-full h-full bg-[#050505] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(exportedCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-[#090909] border border-white/20 text-[#F4F4F0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 bg-[#050505]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2" style={{ backgroundColor: activeTheme.accent }} />
            <span className="font-mono text-xs tracking-[0.18em] uppercase">
              EXPORT // &lt;KageAudiovisualStage /&gt; JSX
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              style={
                copied
                  ? { backgroundColor: activeTheme.accent, color: activeTheme.accentContrast }
                  : undefined
              }
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161616] text-[#F4F4F0] border border-white/15 text-[11px] font-mono uppercase tracking-wider transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'COPIED' : 'COPY JSX'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider border border-white/20 hover:border-white/50 transition-colors"
            >
              ESC
            </button>
          </div>
        </div>
        <pre className="p-4 bg-[#050505] text-[11px] font-mono text-[#F4F4F0]/85 overflow-auto leading-relaxed">
          {exportedCode}
        </pre>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * MAIN APPLICATION: KageStudio — Audiovisual Kinetic & Optical Brutalist Lab
 * ============================================================================
 */
export default function App() {
  // Persisted Mode, Groove & Theme in localStorage
  const [mode, setMode] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_visual_mode');
      if (saved && VISUAL_MODES.some((m) => m.id === saved)) return saved;
    } catch {
      // Ignore
    }
    return 'kinetic-type';
  });

  const [grooveId, setGrooveId] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_synth_groove');
      if (saved && SYNTH_GROOVES.some((g) => g.id === saved)) return saved;
    } catch {
      // Ignore
    }
    return 'berlin-techno';
  });

  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_editorial_theme');
      if (saved && EDITORIAL_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // Ignore
    }
    return 'obsidian-crimson';
  });

  // Studio Parameters
  const [headline, setHeadline] = useState('KAGE STUDIO');
  const [subLabel, setSubLabel] = useState('AUDIOVISUAL KINETIC LAB');
  const [physicsPreset, setPhysicsPreset] = useState('wave-ripple');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [warpIntensity, setWarpIntensity] = useState(75);
  const [grainGlow, setGrainGlow] = useState(45);
  const [bpm, setBpm] = useState(128);

  // Audio & UI Controls
  const [synthEnabled, setSynthEnabled] = useState(false);
  const [autoMotion, setAutoMotion] = useState(true);
  const [trackMutes, setTrackMutes] = useState({
    kick: false,
    bass: false,
    hats: false,
    synth: false
  });
  const [activeBeatStep, setActiveBeatStep] = useState(-1);
  const [hideHud, setHideHud] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Refs for Zero-Flicker 60fps Canvas Loop
  const stageWrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const grainPatternRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const physicsRef = useRef({
    time: 0,
    lastFrameTime: null,
    mx: 0,
    my: 0,
    targetMx: 0,
    targetMy: 0,
    effX: 0,
    effY: 0,
    vx: 0,
    vy: 0,
    isHovering: false,
    ripples: [],
    glyphSprings: new Map(),
    gridInverted: false,
    particles: createVortexParticles(940),
    freqBins: new Uint8Array(64)
  });

  // Persist mode, groove, and theme
  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_visual_mode', mode);
    } catch {
      // Ignore
    }
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_synth_groove', grooveId);
    } catch {
      // Ignore
    }
  }, [grooveId]);

  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_editorial_theme', themeId);
    } catch {
      // Ignore
    }
  }, [themeId]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && exportModalOpen) setExportModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportModalOpen]);

  // Generate 35mm film-grain texture once on mount
  useEffect(() => {
    grainPatternRef.current = createFilmGrainPattern(256);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  // 4-Track 16-Step Web Audio Groove Engine
  const { sampleHybridEnergy, streamDestRef, triggerTrackPreview } = useFourTrackGrooveEngine(
    synthEnabled,
    bpm,
    grooveId,
    trackMutes,
    setActiveBeatStep
  );

  const activeTheme =
    EDITORIAL_THEMES.find((t) => t.id === themeId) || EDITORIAL_THEMES[0];

  const config = {
    mode,
    themeId,
    headline,
    subLabel,
    physicsPreset,
    aspectRatio,
    warpIntensity,
    grainGlow,
    bpm,
    autoMotion,
    hideHud
  };
  const configRef = useRef(config);
  configRef.current = config;

  // Synchronized Canvas Sizing Helper (prevents any blank frames on resize/aspect change)
  const syncCanvasDimensions = useCallback(() => {
    const wrapper = stageWrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return { logicalW: 0, logicalH: 0, dpr: 1 };

    const rect = wrapper.getBoundingClientRect();
    const pad = configRef.current.hideHud ? 16 : 24;
    const availW = Math.max(240, rect.width - pad);
    const availH = Math.max(200, rect.height - pad);

    const ratio = configRef.current.aspectRatio === '4:5' ? 4 / 5 : 16 / 9;
    let cssW = availW;
    let cssH = cssW / ratio;

    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * ratio;
    }

    const logicalW = Math.max(240, Math.floor(cssW));
    const logicalH = Math.max(200, Math.floor(cssH));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(logicalW * dpr);
    const targetH = Math.floor(logicalH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.style.width = `${logicalW}px`;
      canvas.style.height = `${logicalH}px`;
      canvas.width = targetW;
      canvas.height = targetH;
    }

    return { logicalW, logicalH, dpr };
  }, []);

  // ResizeObserver ensures instant response to layout/viewport changes
  useEffect(() => {
    syncCanvasDimensions();
    const ro = new ResizeObserver(() => syncCanvasDimensions());
    if (stageWrapperRef.current) ro.observe(stageWrapperRef.current);
    window.addEventListener('resize', syncCanvasDimensions);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCanvasDimensions);
    };
  }, [syncCanvasDimensions, aspectRatio, hideHud]);

  // Decoupled 60fps requestAnimationFrame Loop (renders immediately after sizing)
  useEffect(() => {
    let rafId;

    const tick = (now) => {
      const canvas = canvasRef.current;
      const p = physicsRef.current;
      const cfg = configRef.current;
      const theme =
        EDITORIAL_THEMES.find((t) => t.id === cfg.themeId) || EDITORIAL_THEMES[0];

      if (p.lastFrameTime === null) {
        p.lastFrameTime = now;
      }
      const dt = Math.min(0.08, (now - p.lastFrameTime) / 1000);
      p.lastFrameTime = now;
      p.time += dt;

      const { logicalW, logicalH, dpr } = syncCanvasDimensions();

      if (canvas && logicalW > 0 && logicalH > 0) {
        // Compute effective focal point: live mouse cursor when hovering, or smooth Auto-Motion Lissajous orbit
        if (p.isHovering) {
          p.mx += (p.targetMx - p.mx) * 0.22;
          p.my += (p.targetMy - p.my) * 0.22;
        } else if (cfg.autoMotion) {
          const autoX =
            logicalW * 0.5 + Math.cos(p.time * 0.85) * (logicalW * 0.28);
          const autoY =
            logicalH * 0.5 + Math.sin(p.time * 1.15) * (logicalH * 0.24);
          p.mx += (autoX - p.mx) * 0.08;
          p.my += (autoY - p.my) * 0.08;
        } else {
          p.mx += (logicalW * 0.5 - p.mx) * 0.08;
          p.my += (logicalH * 0.5 - p.my) * 0.08;
        }

        const prevEffX = p.effX || p.mx;
        const prevEffY = p.effY || p.my;
        p.effX = p.mx;
        p.effY = p.my;
        p.vx = (p.effX - prevEffX) / Math.max(dt, 0.008);
        p.vy = (p.effY - prevEffY) / Math.max(dt, 0.008);

        if (p.ripples.length > 0) {
          p.ripples = p.ripples.filter((r) => p.time - r.birth <= 1.85);
        }

        const energy = sampleHybridEnergy(p.time, cfg.bpm);
        p.freqBins = energy.freqBins;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderMasterStage(
            ctx,
            logicalW,
            logicalH,
            cfg,
            theme,
            p,
            energy,
            grainPatternRef.current
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [syncCanvasDimensions, sampleHybridEnergy]);

  // Pointer & Touch Interactions
  const updatePointerCoords = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    physicsRef.current.targetMx = x;
    physicsRef.current.targetMy = y;
    physicsRef.current.isHovering = true;
    return { x, y };
  };

  const handlePointerMove = (e) => {
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    physicsRef.current.isHovering = false;
  };

  const handleCanvasClick = (e) => {
    const { x, y } = updatePointerCoords(e.clientX, e.clientY);
    const p = physicsRef.current;
    p.ripples.push({
      x,
      y,
      birth: p.time,
      strength: 1.0
    });
    if (p.ripples.length > 6) p.ripples.shift();
    if (configRef.current.mode === 'brutalist-grid') {
      p.gridInverted = !p.gridInverted;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Toggle Live Track Mute/Trigger Pad
  const handleToggleTrack = (trackKey) => {
    setTrackMutes((prev) => {
      const nextMuted = !prev[trackKey];
      if (!nextMuted && synthEnabled) {
        triggerTrackPreview(trackKey);
      }
      return { ...prev, [trackKey]: nextMuted };
    });
  };

  // Reset Physics
  const handleResetPhysics = () => {
    const p = physicsRef.current;
    p.ripples = [];
    p.glyphSprings.clear();
    p.gridInverted = false;
    p.vx = 0;
    p.vy = 0;
    showToast('PHYSICS & SPRINGS RESET');
  };

  // Export High-Resolution PNG
  const handleSavePNG = () => {
    const [exportW, exportH] = aspectRatio === '4:5' ? [1440, 1800] : [1920, 1080];
    const offCanvas = document.createElement('canvas');
    offCanvas.width = exportW;
    offCanvas.height = exportH;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) return;

    const p = physicsRef.current;
    const liveCanvas = canvasRef.current;
    const scaleX = liveCanvas && liveCanvas.clientWidth > 0 ? exportW / liveCanvas.clientWidth : 1;
    const scaleY = liveCanvas && liveCanvas.clientHeight > 0 ? exportH / liveCanvas.clientHeight : 1;

    const scaledPhysics = {
      ...p,
      effX: p.effX * scaleX,
      effY: p.effY * scaleY,
      vx: p.vx * scaleX,
      vy: p.vy * scaleY,
      ripples: p.ripples.map((r) => ({ ...r, x: r.x * scaleX, y: r.y * scaleY })),
      glyphSprings: new Map()
    };

    const energy = sampleHybridEnergy(p.time, bpm);
    renderMasterStage(
      ctx,
      exportW,
      exportH,
      configRef.current,
      activeTheme,
      scaledPhysics,
      energy,
      grainPatternRef.current
    );

    const link = document.createElement('a');
    link.download = `kagestudio-${mode}-${aspectRatio.replace(':', 'x')}.png`;
    link.href = offCanvas.toDataURL('image/png');
    link.click();
    showToast(`SAVED ${exportW}×${exportH} PNG`);
  };

  // Record 8s Seamless Loop (.webm) including Web Audio stream if ON
  const handleRecord8sLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      showToast('WEBM CAPTURE UNSUPPORTED');
      return;
    }

    try {
      const videoStream = canvas.captureStream(30);
      const tracks = [...videoStream.getVideoTracks()];

      if (synthEnabled && streamDestRef.current) {
        const audioTracks = streamDestRef.current.stream.getAudioTracks();
        if (audioTracks.length > 0) {
          tracks.push(audioTracks[0]);
        }
      }

      const combinedStream = new MediaStream(tracks);
      const mimeTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const recorder = supportedMime
        ? new MediaRecorder(combinedStream, { mimeType: supportedMime, videoBitsPerSecond: 6000000 })
        : new MediaRecorder(combinedStream);

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kagestudio-${mode}-8s-loop.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsRecording(false);
        showToast('8S LOOP (.WEBM) DOWNLOADED');
      };

      setIsRecording(true);
      recorder.start(200);
      showToast(
        synthEnabled ? 'RECORDING 8.0S VIDEO + AUDIO...' : 'RECORDING 8.0S MOTION LOOP...'
      );

      setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 8000);
    } catch {
      setIsRecording(false);
      showToast('UNABLE TO START WEBM CAPTURE');
    }
  };

  return (
    <div
      style={{ '--kage-accent': activeTheme.accent }}
      className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#050505] text-[#F4F4F0] flex flex-col select-none"
    >
      {/* ====================================================================
          TOP STUDIO BAR (5 MODES + AUDIO VISUALIZER + AUTO-MOTION + EXPORTS)
      ==================================================================== */}
      {!hideHud ? (
        <header className="h-12 shrink-0 px-3 sm:px-4 border-b border-white/15 bg-[#050505]/95 backdrop-blur-md flex items-center justify-between gap-2 z-30">
          {/* Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <KageGeometricMark accent={activeTheme.accent} />
            <span className="font-bold tracking-[0.14em] text-xs sm:text-sm uppercase text-[#F4F4F0]">
              KageStudio
            </span>
          </div>

          {/* 5 Visual Mode Switcher Pills */}
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {VISUAL_MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`px-2 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#F4F4F0] text-[#050505] border-[#F4F4F0] font-bold'
                      : 'bg-[#0C0C0C] text-[#F4F4F0]/75 border-white/15 hover:border-white/40 hover:text-[#F4F4F0]'
                  }`}
                >
                  <span
                    style={{
                      color: active ? '#050505' : activeTheme.accent
                    }}
                    className="font-bold"
                  >
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Studio Utility Toggles */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Synth Audio ON/OFF with Live Mini Visualizer Bars */}
            <button
              type="button"
              onClick={() => setSynthEnabled((prev) => !prev)}
              style={
                synthEnabled
                  ? {
                      backgroundColor: activeTheme.accent,
                      color: activeTheme.accentContrast,
                      borderColor: activeTheme.accent
                    }
                  : undefined
              }
              className={`px-2.5 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                synthEnabled
                  ? 'font-bold'
                  : 'bg-[#0C0C0C] text-[#F4F4F0]/80 border-white/15 hover:border-white/40'
              }`}
              title="Toggle 4-Track 16-Step Electronic Groove Engine"
            >
              {synthEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                Synth Audio: {synthEnabled ? 'ON' : 'OFF'}
              </span>
              {/* Live Mini Visualizer Bars */}
              <span className="flex items-end gap-0.5 h-3 ml-0.5">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    style={{
                      backgroundColor: synthEnabled
                        ? activeTheme.accentContrast
                        : activeTheme.accent,
                      height: synthEnabled
                        ? `${35 + ((activeBeatStep + bar * 3) % 4) * 22}%`
                        : '30%'
                    }}
                    className="w-0.5 transition-all duration-75"
                  />
                ))}
              </span>
            </button>

            {/* Auto-Motion Toggle */}
            <button
              type="button"
              onClick={() => setAutoMotion((prev) => !prev)}
              style={
                autoMotion
                  ? {
                      borderColor: activeTheme.accent,
                      color: activeTheme.accent
                    }
                  : undefined
              }
              className={`px-2 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider border transition-colors flex items-center gap-1 ${
                autoMotion
                  ? 'bg-[#0E0E0E] font-bold'
                  : 'bg-[#0C0C0C] text-[#F4F4F0]/60 border-white/15 hover:border-white/40'
              }`}
              title="Hands-free orbital kinetic physics"
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Auto-Motion</span>
            </button>

            {/* Hide HUD Toggle */}
            <button
              type="button"
              onClick={() => setHideHud(true)}
              className="px-2 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider bg-[#0C0C0C] text-[#F4F4F0]/75 border border-white/15 hover:border-white/40 hover:text-[#F4F4F0] transition-colors flex items-center gap-1"
              title="Hide Studio HUD"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Hide HUD</span>
            </button>

            {/* Export JSX Modal Trigger */}
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="px-2 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider bg-[#0C0C0C] text-[#F4F4F0]/85 border border-white/15 hover:border-white/45 transition-colors flex items-center gap-1"
            >
              <Code2 className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
              <span className="hidden sm:inline">Export JSX</span>
            </button>
          </div>
        </header>
      ) : (
        /* Floating Restore HUD Bar when HUD is hidden */
        <div className="fixed top-3 right-3 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSynthEnabled((prev) => !prev)}
            style={
              synthEnabled
                ? {
                    backgroundColor: activeTheme.accent,
                    color: activeTheme.accentContrast,
                    borderColor: activeTheme.accent
                  }
                : undefined
            }
            className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-widest border border-white/20 bg-[#050505]/85 backdrop-blur-md flex items-center gap-1.5"
          >
            {synthEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{synthEnabled ? 'SYNTH ON' : 'SYNTH OFF'}</span>
          </button>
          <button
            type="button"
            onClick={() => setHideHud(false)}
            className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest bg-[#050505]/85 text-[#F4F4F0] border border-white/25 backdrop-blur-md flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
            <span>SHOW HUD</span>
          </button>
        </div>
      )}

      {/* ====================================================================
          MAIN FULL-BLEED INTERACTIVE CANVAS STAGE
      ==================================================================== */}
      <main
        ref={stageWrapperRef}
        className="relative flex-1 w-full h-full flex items-center justify-center bg-[#030303] overflow-hidden"
      >
        {/* Subtle alignment dot grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(rgba(244, 244, 240, 0.18) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* High-DPI Interactive Canvas */}
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          onTouchMove={handleTouchMove}
          className="relative z-10 block cursor-crosshair shadow-[0_0_60px_rgba(0,0,0,0.9)] border border-white/15"
        />

        {/* Recording Badge */}
        {isRecording && (
          <div
            style={{
              backgroundColor: activeTheme.accent,
              color: activeTheme.accentContrast
            }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg"
          >
            <span className="w-2 h-2 rounded-full bg-current animate-ping" />
            <span>REC 8.0S LOOP (.WEBM)</span>
          </div>
        )}

        {/* Toast Status Pill */}
        {toastMsg && !isRecording && (
          <div
            style={{ borderColor: activeTheme.accent }}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-[#0A0A0A]/95 border text-[#F4F4F0] font-mono text-[10px] uppercase tracking-[0.2em] shadow-lg"
          >
            {toastMsg}
          </div>
        )}

        {/* ==================================================================
            COMPACT LEFT CREATIVE & GROOVE CONTROL DOCK
        ================================================================== */}
        {!hideHud && (
          <aside className="absolute left-3 bottom-3 z-30 w-[290px] sm:w-[308px] max-h-[calc(100%-24px)] flex flex-col bg-[#080808]/92 backdrop-blur-md border border-white/20 shadow-2xl">
            {/* Dock Header */}
            <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-white/15 bg-[#050505]">
              <button
                type="button"
                onClick={() => setDockExpanded((prev) => !prev)}
                className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#F4F4F0]"
              >
                <Sliders className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
                <span>STUDIO & GROOVE LAB</span>
                <span className="text-[#F4F4F0]/40">{dockExpanded ? '[—]' : '[+]'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetPhysics}
                className="p-1 border border-white/15 hover:border-white/45 text-[#F4F4F0]/80 hover:text-[#F4F4F0] transition-colors"
                title="Reset Springs & Shockwaves"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            {dockExpanded && (
              <div className="p-3 flex flex-col gap-2.5 text-xs overflow-y-auto">
                {/* 1. Headline & Sub-label */}
                <div className="grid grid-cols-1 gap-1.5">
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                      HEADLINE
                    </label>
                    <input
                      type="text"
                      value={headline}
                      maxLength={22}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040404] border border-white/15 focus:border-white/50 focus:outline-none font-mono text-xs text-[#F4F4F0] uppercase tracking-wider"
                      placeholder="KAGE STUDIO"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                      SUB-LABEL
                    </label>
                    <input
                      type="text"
                      value={subLabel}
                      maxLength={36}
                      onChange={(e) => setSubLabel(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040404] border border-white/15 focus:border-white/50 focus:outline-none font-mono text-[11px] text-[#F4F4F0]/90 uppercase tracking-wider"
                      placeholder="AUDIOVISUAL KINETIC LAB"
                    />
                  </div>
                </div>

                {/* 2. Motion Physics Presets */}
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                    MOTION PHYSICS
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {PHYSICS_PRESETS.map((preset) => {
                      const active = physicsPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setPhysicsPreset(preset.id);
                            if (preset.id === 'vortex' && mode !== 'kinetic-type') {
                              setMode('particle-vortex');
                            }
                          }}
                          style={
                            active
                              ? {
                                  backgroundColor: activeTheme.accent,
                                  color: activeTheme.accentContrast,
                                  borderColor: activeTheme.accent
                                }
                              : undefined
                          }
                          className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                            active
                              ? 'font-bold'
                              : 'bg-[#050505] text-[#F4F4F0]/75 border-white/15 hover:border-white/40'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. 4-Track Electronic Groove Engine + Live Track Pads + 16-Step LED Strip */}
                <div className="p-2 bg-[#050505] border border-white/15 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/65 flex items-center gap-1">
                      <Disc className="w-3 h-3" style={{ color: activeTheme.accent }} />
                      <span>GROOVE ENGINE</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSynthEnabled((prev) => !prev)}
                      style={
                        synthEnabled
                          ? { color: activeTheme.accent }
                          : undefined
                      }
                      className="font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/50 hover:text-[#F4F4F0]"
                    >
                      {synthEnabled ? '● LIVE' : '○ CLICK TO ARM'}
                    </button>
                  </div>

                  {/* Groove Selector */}
                  <select
                    value={grooveId}
                    onChange={(e) => setGrooveId(e.target.value)}
                    className="w-full px-2 py-1 bg-[#0B0B0B] border border-white/20 text-[11px] font-mono text-[#F4F4F0] focus:outline-none"
                  >
                    {SYNTH_GROOVES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>

                  {/* 4 Interactive Live Track Mute/Trigger Pads */}
                  <div className="grid grid-cols-4 gap-1">
                    {(['kick', 'bass', 'hats', 'synth']).map((trk) => {
                      const isMuted = trackMutes[trk];
                      return (
                        <button
                          key={trk}
                          type="button"
                          onClick={() => handleToggleTrack(trk)}
                          style={
                            !isMuted
                              ? {
                                  borderColor: activeTheme.accent,
                                  backgroundColor: 'rgba(255,255,255,0.06)',
                                  color: '#F4F4F0'
                                }
                              : undefined
                          }
                          className={`py-1 text-[9px] font-mono font-bold uppercase tracking-wider border transition-colors flex items-center justify-center gap-1 ${
                            isMuted
                              ? 'bg-[#040404] border-white/10 text-[#F4F4F0]/30 line-through'
                              : ''
                          }`}
                          title={`Toggle ${trk.toUpperCase()} track`}
                        >
                          <Zap
                            className="w-2.5 h-2.5"
                            style={{ color: isMuted ? 'transparent' : activeTheme.accent }}
                          />
                          <span>{trk}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 16-Step Beat LED Strip */}
                  <div className="grid grid-cols-16 gap-0.5 pt-0.5">
                    {Array.from({ length: 16 }).map((_, idx) => {
                      const isCurrent = activeBeatStep === idx;
                      const isQuarter = idx % 4 === 0;
                      return (
                        <div
                          key={idx}
                          style={{
                            backgroundColor: isCurrent
                              ? activeTheme.accent
                              : isQuarter
                                ? 'rgba(255,255,255,0.24)'
                                : 'rgba(255,255,255,0.08)'
                          }}
                          className="h-1.5 transition-colors duration-75"
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 4. Sliders: Warp (0-150%), Film Grain & Glow (0-100%), Tempo (85-155 BPM) */}
                <div className="flex flex-col gap-2">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/60 mb-0.5">
                      <span>WARP INTENSITY</span>
                      <span className="text-[#F4F4F0]">{warpIntensity}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="150"
                      value={warpIntensity}
                      onChange={(e) => setWarpIntensity(Number(e.target.value))}
                      style={{ accentColor: activeTheme.accent }}
                      className="w-full h-1 bg-white/15 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/60 mb-0.5">
                        <span>GRAIN / GLOW</span>
                        <span className="text-[#F4F4F0]">{grainGlow}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={grainGlow}
                        onChange={(e) => setGrainGlow(Number(e.target.value))}
                        style={{ accentColor: activeTheme.accent }}
                        className="w-full h-1 bg-white/15 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/60 mb-0.5">
                        <span>TEMPO</span>
                        <span className="text-[#F4F4F0]">{bpm} BPM</span>
                      </div>
                      <input
                        type="range"
                        min="85"
                        max="155"
                        value={bpm}
                        onChange={(e) => setBpm(Number(e.target.value))}
                        style={{ accentColor: activeTheme.accent }}
                        className="w-full h-1 bg-white/15 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Stage Format & 4 Color Themes */}
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: '16:9', label: 'Wide (16:9)' },
                    { id: '4:5', label: 'Poster (4:5)' }
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setAspectRatio(fmt.id)}
                      className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                        aspectRatio === fmt.id
                          ? 'bg-[#F4F4F0] text-[#050505] border-[#F4F4F0] font-bold'
                          : 'bg-[#050505] text-[#F4F4F0]/70 border-white/15 hover:border-white/40'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                    <span>PALETTE</span>
                    <span className="text-[#F4F4F0]/85">{activeTheme.name}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {EDITORIAL_THEMES.map((t) => {
                      const isSelected = t.id === themeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setThemeId(t.id)}
                          title={t.name}
                          style={isSelected ? { borderColor: t.accent } : undefined}
                          className={`p-1 border flex items-center justify-center gap-0.5 transition-all ${
                            isSelected
                              ? 'bg-white/10 scale-[1.03]'
                              : 'border-white/15 bg-[#050505] hover:border-white/40'
                          }`}
                        >
                          {t.swatch.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 border border-white/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6. Export Actions */}
                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/15">
                  <button
                    type="button"
                    onClick={handleSavePNG}
                    className="px-2 py-2 bg-[#F4F4F0] hover:bg-white text-[#050505] font-mono font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>High-Res PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRecord8sLoop}
                    disabled={isRecording}
                    style={
                      isRecording
                        ? {
                            backgroundColor: activeTheme.accent,
                            color: activeTheme.accentContrast,
                            borderColor: activeTheme.accent
                          }
                        : undefined
                    }
                    className={`px-2 py-2 font-mono font-bold text-[10px] uppercase tracking-wider border flex items-center justify-center gap-1 transition-colors ${
                      isRecording
                        ? 'cursor-wait'
                        : 'bg-[#121212] hover:bg-white/10 text-[#F4F4F0] border-white/20'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{isRecording ? 'Rec 8s...' : '8s Loop .webm'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[9px] font-mono text-[#F4F4F0]/45">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" style={{ color: activeTheme.accent }} />
                    CLICK CANVAS FOR SHOCKWAVE
                  </span>
                  <span>60FPS</span>
                </div>
              </div>
            )}
          </aside>
        )}
      </main>

      {/* Export JSX Modal */}
      <ExportJSXModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        config={config}
        activeTheme={activeTheme}
      />
    </div>
  );
}