import * as THREE from 'three';
import type { FinishPreset } from '../data/watches';

export interface WatchFinishStyle {
  label: string;
  caseColor: number;
  caseRoughness: number;
  dialBgTop: string;
  dialBgBottom: string;
  dialAccent: string;
  dialText: string;
  trackColor: string;
  subdialBg: string;
  strapColor: number;
  strapCrevice: string;
  swatch: string;
  handLume: boolean;
}

export const WATCH_FINISH_STYLES: Record<FinishPreset, WatchFinishStyle> = {
  'cobalt-rose': {
    label: 'Cobalt & Rose Gold',
    caseColor: 0xd99b66,
    caseRoughness: 0.16,
    dialBgTop: '#2E559B',
    dialBgBottom: '#213E75',
    dialAccent: '#D99E6A',
    dialText: '#FFF4E2',
    trackColor: '#F3F6FA',
    subdialBg: '#274986',
    strapColor: 0x563221,
    strapCrevice: '#2A140B',
    swatch: '#2C5191',
    handLume: true,
  },
  'rose-gold': {
    label: 'Noir & 18k Rose Gold',
    caseColor: 0xd99b6c,
    caseRoughness: 0.14,
    dialBgTop: '#1A1414',
    dialBgBottom: '#0C0909',
    dialAccent: '#DFAC7E',
    dialText: '#FFF0DC',
    trackColor: '#E5D3BC',
    subdialBg: '#120D0D',
    strapColor: 0x3b1d17,
    strapCrevice: '#1E0D09',
    swatch: '#D99B6C',
    handLume: true,
  },
  steel: {
    label: '316L Brushed Steel',
    caseColor: 0xd0d5dc,
    caseRoughness: 0.2,
    dialBgTop: '#292D35',
    dialBgBottom: '#181B20',
    dialAccent: '#E4E8EE',
    dialText: '#F8F9FA',
    trackColor: '#E4E8EE',
    subdialBg: '#1D2027',
    strapColor: 0x6f3e22,
    strapCrevice: '#391D0D',
    swatch: '#D0D5DC',
    handLume: true,
  },
  'champagne-gold': {
    label: 'Champagne Gold',
    caseColor: 0xdcc180,
    caseRoughness: 0.16,
    dialBgTop: '#FFF0DC',
    dialBgBottom: '#EAD2B0',
    dialAccent: '#790B13',
    dialText: '#1E1918',
    trackColor: '#790B13',
    subdialBg: '#F4DFC1',
    strapColor: 0x790b13,
    strapCrevice: '#430509',
    swatch: '#DCC180',
    handLume: false,
  },
};

function drawSubdial(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  labels: Array<{ angleRad: number; text: string }>,
  style: WatchFinishStyle,
  tickCount: number
) {
  ctx.save();
  ctx.fillStyle = style.subdialBg;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Concentric fine guilloche circles
  for (let r = 10; r < radius - 10; r += 3.5) {
    ctx.strokeStyle =
      style.handLume && style.dialAccent === '#790B13'
        ? 'rgba(121, 11, 19, 0.14)'
        : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Metallic gold bevel rim
  ctx.strokeStyle = style.dialAccent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Subdial ticks
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % (tickCount / 6) === 0 || i % 5 === 0;
    const rIn = radius - (isMajor ? 18 : 11);
    const rOut = radius - 3;
    ctx.strokeStyle = style.trackColor;
    ctx.lineWidth = isMajor ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * rIn, y + Math.sin(a) * rIn);
    ctx.lineTo(x + Math.cos(a) * rOut, y + Math.sin(a) * rOut);
    ctx.stroke();
  }

  // Subdial numerals
  ctx.fillStyle = style.trackColor;
  ctx.font = '600 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labelRadius = radius - 34;
  for (const lbl of labels) {
    ctx.fillText(
      lbl.text,
      x + Math.cos(lbl.angleRad) * labelRadius,
      y + Math.sin(lbl.angleRad) * labelRadius
    );
  }
  ctx.restore();
}

export function createDialColorTexture(
  finish: FinishPreset,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const style = WATCH_FINISH_STYLES[finish];
  const cx = size / 2;
  const cy = size / 2;

  // Sunray satin dial base
  const grad = ctx.createRadialGradient(cx, cy - 40, 40, cx, cy, size * 0.5);
  grad.addColorStop(0, style.dialBgTop);
  grad.addColorStop(0.72, style.dialBgTop);
  grad.addColorStop(1, style.dialBgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle sunray sheen streaks
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 200; i++) {
    ctx.rotate((Math.PI * 2) / 200);
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 255, 255, 0.025)' : 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(485, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Outer 1/5th-second railroad chronograph track
  ctx.strokeStyle = style.trackColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 466, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 240; i++) {
    const a = (i / 240) * Math.PI * 2 - Math.PI / 2;
    const isSec = i % 4 === 0;
    const isFive = i % 20 === 0;
    const rIn = isFive ? 430 : isSec ? 436 : 448;
    const rOut = 466;
    ctx.strokeStyle = style.trackColor;
    ctx.lineWidth = isFive ? 3.2 : isSec ? 2.1 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.stroke();
  }

  // Luminous framed baton markers at the 12 hours on the outer ring
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 451, cy + Math.sin(a) * 451);
    ctx.rotate(a + Math.PI / 2);
    if (h === 0) {
      // Double luminous baton at 12 o'clock
      for (const ox of [-9, 9]) {
        ctx.fillStyle = style.dialAccent;
        ctx.fillRect(ox - 6, -15, 12, 30);
        ctx.fillStyle = '#F7EFE0';
        ctx.fillRect(ox - 3.5, -12, 7, 24);
      }
    } else {
      ctx.fillStyle = style.dialAccent;
      ctx.fillRect(-6, -14, 12, 28);
      ctx.fillStyle = '#F7EFE0';
      ctx.fillRect(-3.5, -11, 7, 22);
    }
    ctx.restore();
  }

  // Applied radial Roman numerals (XII .. XI) matching reference dial
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    const radialDist = h === 3 ? 386 : 362;
    const rx = cx + Math.cos(a) * radialDist;
    const ry = cy + Math.sin(a) * radialDist;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(a + Math.PI / 2);

    // Subtle dark drop shadow beneath raised gold numeral
    ctx.font = '600 56px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillText(numerals[h], 1.5, 2.5);

    ctx.fillStyle = style.dialAccent;
    ctx.fillText(numerals[h], 0, 0);
    ctx.restore();
  }

  // Three Chronograph Subdials (12h / 9h / 6h) matching reference layout
  drawSubdial(
    ctx,
    cx,
    cy - 188,
    108,
    [
      { angleRad: -Math.PI / 2, text: '0' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) * 0.2, text: '2' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) * 0.4, text: '4' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) * 0.6, text: '6' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) * 0.8, text: '8' },
    ],
    style,
    50
  );

  drawSubdial(
    ctx,
    cx - 210,
    cy + 14,
    108,
    [
      { angleRad: -Math.PI / 2, text: '60' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) / 3, text: '20' },
      { angleRad: -Math.PI / 2 + (Math.PI * 4) / 3, text: '40' },
    ],
    style,
    60
  );

  drawSubdial(
    ctx,
    cx,
    cy + 204,
    108,
    [
      { angleRad: -Math.PI / 2, text: '60' },
      { angleRad: -Math.PI / 2 + (Math.PI * 2) / 3, text: '20' },
      { angleRad: -Math.PI / 2 + (Math.PI * 4) / 3, text: '40' },
    ],
    style,
    60
  );

  // Recessed 3 o'clock Date Window
  const dateX = cx + 225;
  const dateY = cy;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(dateX - 38, dateY - 29, 76, 58);
  ctx.strokeStyle = style.dialAccent;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(dateX - 36, dateY - 27, 72, 54);
  ctx.fillStyle = '#F7F5F2';
  ctx.fillRect(dateX - 31, dateY - 22, 62, 44);
  ctx.fillStyle = '#1B1716';
  ctx.font = '700 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(new Date().getDate()), dateX, dateY + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createDialBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const subCoords: Array<[number, number, number]> = [
    [256, 256 - 94, 54],
    [256 - 105, 256 + 7, 54],
    [256, 256 + 102, 54],
  ];
  for (const [sx, sy, sr] of subCoords) {
    for (let r = 6; r < sr - 4; r += 3) {
      ctx.strokeStyle = r % 6 === 0 ? '#ADADAD' : '#585858';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createCasebackTextures(
  finish: FinishPreset,
  maxAnisotropy: number
): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 1024;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const style = WATCH_FINISH_STYLES[finish];
  const baseHex = `#${new THREE.Color(style.caseColor).getHexString()}`;
  const cx = size / 2;
  const cy = size / 2;

  // Radial brushed satin backplate
  const grad = cCtx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.8, baseHex);
  grad.addColorStop(1, '#8D6142');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let r = 20; r < 490; r += 4) {
    cCtx.strokeStyle = r % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    cCtx.lineWidth = 1.5;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.stroke();
  }

  // Arched engraved text ("SAPPHIRE CRYSTAL" and "WATERRESISTANT 30M")
  const drawArcText = (
    text: string,
    startAngle: number,
    stepAngle: number,
    radius: number,
    invertOrientation: boolean
  ) => {
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const a = startAngle + i * stepAngle;
      for (const [targetCtx, color] of [
        [cCtx, 'rgba(65, 38, 22, 0.58)'],
        [bCtx, '#303030'],
      ] as const) {
        targetCtx.save();
        targetCtx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        targetCtx.rotate(a + (invertOrientation ? -Math.PI / 2 : Math.PI / 2));
        targetCtx.font = '600 42px sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = color;
        targetCtx.fillText(ch, 0, 0);
        targetCtx.restore();
      }
    }
  };

  // Left/Upper arc: SAPPHIRE CRYSTAL
  const drawEngraving = (
    text: string,
    startAngle: number,
    stepAngle: number,
    radius: number,
    invertOrientation: boolean
  ) => {
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const a = startAngle + i * stepAngle;
      for (const [targetCtx, color] of [
        [cCtx, 'rgba(54, 28, 14, 0.76)'],
        [bCtx, '#222222'],
      ] as const) {
        targetCtx.save();
        targetCtx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        targetCtx.rotate(a + (invertOrientation ? -Math.PI / 2 : Math.PI / 2));
        targetCtx.font = '700 44px sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = color;
        targetCtx.fillText(ch, 0, 0);
        targetCtx.restore();
      }
    }
  };

  // Left/Crown arc (screen-left when rotated upright): SAPPHIRE CRYSTAL
  drawEngraving('SAPPHIRE CRYSTAL', -Math.PI * 0.22, 0.105, 345, false);
  // Right/Strap arc (screen-right when rotated upright): WATERRESISTANT 30M
  drawEngraving('WATERRESISTANT 30M', Math.PI * 0.56, 0.095, 345, false);

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

export function createGenevaStripesTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const stripeW = 32;
  for (let x = 0; x < size; x += stripeW) {
    const g = ctx.createLinearGradient(x, 0, x + stripeW, 0);
    g.addColorStop(0, '#555555');
    g.addColorStop(0.5, '#D4D4D4');
    g.addColorStop(1, '#555555');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, stripeW, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function drawRoundedScale(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.4, h * 0.4);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function createAlligatorLeatherTextures(
  hexColor: number,
  creviceHex: string
): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const base = `#${new THREE.Color(hexColor).getHexString()}`;
  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#9A9A9A';
  bCtx.fillRect(0, 0, size, size);

  // Subtle side-border edge-paint shading (leaves clean margins for saddle stitching)
  const sideGrad = cCtx.createLinearGradient(0, 0, size, 0);
  sideGrad.addColorStop(0, 'rgba(20, 10, 5, 0.55)');
  sideGrad.addColorStop(0.08, 'rgba(20, 10, 5, 0.08)');
  sideGrad.addColorStop(0.5, 'rgba(255, 224, 190, 0.12)');
  sideGrad.addColorStop(0.92, 'rgba(20, 10, 5, 0.08)');
  sideGrad.addColorStop(1, 'rgba(20, 10, 5, 0.55)');
  cCtx.fillStyle = sideGrad;
  cCtx.fillRect(0, 0, size, size);

  // Organic alligator belly tiles down center + tapered flank scales
  const marginX = 44;
  const usableW = size - marginX * 2;
  const rowRatios = [0.16, 0.19, 0.15, 0.18, 0.17, 0.15];
  let curY = 0;

  rowRatios.forEach((ratio, rIdx) => {
    const rowH = size * ratio;
    const colSplits = rIdx % 2 === 0 ? [0.18, 0.5, 0.82, 1.0] : [0.22, 0.49, 0.78, 1.0];
    let prevFrac = 0;

    colSplits.forEach((nextFrac, cIdx) => {
      const colW = (nextFrac - prevFrac) * usableW;
      const x0 = marginX + prevFrac * usableW;
      prevFrac = nextFrac;
      const skew = ((rIdx + cIdx) % 2 === 0 ? 1 : -1) * 3;
      const pad = 4;
      const sx = x0 + pad + (cIdx === 0 ? 2 : 0);
      const sy = curY + pad + skew * 0.4;
      const sw = colW - pad * 2;
      const sh = rowH - pad * 2;

      // Soft burnished center patina gradient per scale
      const g = cCtx.createRadialGradient(
        sx + sw * 0.5,
        sy + sh * 0.45,
        4,
        sx + sw * 0.5,
        sy + sh * 0.5,
        Math.max(sw, sh) * 0.65
      );
      g.addColorStop(0, 'rgba(255, 224, 188, 0.22)');
      g.addColorStop(0.62, 'rgba(0, 0, 0, 0.02)');
      g.addColorStop(1, 'rgba(24, 11, 6, 0.45)');
      cCtx.fillStyle = g;
      drawRoundedScale(cCtx, sx, sy, sw, sh, 16);
      cCtx.fill();

      cCtx.strokeStyle = creviceHex;
      cCtx.lineWidth = 4.5;
      drawRoundedScale(cCtx, sx, sy, sw, sh, 16);
      cCtx.stroke();

      // Micro patina cracks inside wide center tiles
      if (sw > 90) {
        cCtx.strokeStyle = 'rgba(30, 14, 8, 0.28)';
        cCtx.lineWidth = 1.6;
        cCtx.beginPath();
        cCtx.moveTo(sx + sw * 0.18, sy + sh * 0.52);
        cCtx.quadraticCurveTo(sx + sw * 0.5, sy + sh * 0.46, sx + sw * 0.84, sy + sh * 0.56);
        cCtx.stroke();
      }

      bCtx.fillStyle = '#D6D6D6';
      drawRoundedScale(bCtx, sx, sy, sw, sh, 16);
      bCtx.fill();
      bCtx.strokeStyle = '#363636';
      bCtx.lineWidth = 6;
      drawRoundedScale(bCtx, sx, sy, sw, sh, 16);
      bCtx.stroke();
    });

    curY += rowH;
  });

  // Fine organic leather grain pores across entire surface
  for (let i = 0; i < 3600; i++) {
    const x = ((i * 73) % 509) + (i % 3);
    const y = ((i * 137) % 509) + (i % 5);
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.1)' : 'rgba(255,240,220,0.05)';
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? '#747474' : '#BABABA';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Pressed crease lines where saddle stitching sits
  for (const gx of [32, size - 32]) {
    cCtx.strokeStyle = creviceHex;
    cCtx.lineWidth = 3;
    cCtx.beginPath();
    cCtx.moveTo(gx, 0);
    cCtx.lineTo(gx, size);
    cCtx.stroke();

    bCtx.strokeStyle = '#404040';
    bCtx.lineWidth = 3;
    bCtx.beginPath();
    bCtx.moveTo(gx, 0);
    bCtx.lineTo(gx, size);
    bCtx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.ClampToEdgeWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1, 2.2);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 2.2);

  return { colorMap, bumpMap };
}

export function createCalfskinLiningTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  cCtx.fillStyle = '#A88460';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2000; i++) {
    const x = (i * 53) % size;
    const y = (i * 97) % size;
    cCtx.fillStyle = i % 2 === 0 ? 'rgba(92, 60, 32, 0.1)' : 'rgba(255, 240, 222, 0.07)';
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = i % 2 === 0 ? '#6E6E6E' : '#969696';
    bCtx.fillRect(x, y, 2, 2);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 5);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 5);

  return { colorMap, bumpMap };
}
