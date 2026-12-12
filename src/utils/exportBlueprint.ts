import { PILLAR_ORDER, PILLARS, getArchetypeForScores } from '../data/meridianData';
import type { PillarId, PillarScores } from '../types/meridian';

interface BlueprintExportOptions {
  name: string;
  scores: PillarScores;
  baselineScores?: PillarScores;
  anchorPillar: PillarId;
  futurePromise: string;
  subtitle?: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Renders a crisp 1200x1500 Meridian Keepsake PNG and downloads it */
export function downloadBlueprintKeepsake({
  name,
  scores,
  baselineScores,
  anchorPillar,
  futurePromise,
  subtitle,
}: BlueprintExportOptions): void {
  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { current: archetype } = getArchetypeForScores(scores);
  const anchorMeta = PILLARS[anchorPillar];
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
    .format(new Date())
    .toUpperCase();

  // Outer Warm Sunlit Linen Mat
  ctx.fillStyle = '#F6F1E7';
  ctx.fillRect(0, 0, width, height);

  // Inner Warm Obsidian Instrument Card
  const pad = 64;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const r = 44;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cardX + r, cardY);
  ctx.lineTo(cardX + cardW - r, cardY);
  ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + r);
  ctx.lineTo(cardX + cardW, cardY + cardH - r);
  ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - r, cardY + cardH);
  ctx.lineTo(cardX + r, cardY + cardH);
  ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - r);
  ctx.lineTo(cardX, cardY + r);
  ctx.quadraticCurveTo(cardX, cardY, cardX + r, cardY);
  ctx.closePath();
  ctx.fillStyle = '#161412';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2F2924';
  ctx.stroke();
  ctx.clip();

  // Subtle top ambient glow in anchor color
  const glow = ctx.createRadialGradient(width / 2, 420, 20, width / 2, 420, 420);
  glow.addColorStop(0, `${anchorMeta.obsidianColor}2E`);
  glow.addColorStop(1, 'rgba(22, 20, 18, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Top Eyebrow Header
  ctx.fillStyle = '#A89D90';
  ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('MERIDIAN · LIVING MAP', cardX + 64, cardY + 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#C85A32';
  ctx.fillText(subtitle || dateLabel, cardX + cardW - 64, cardY + 86);

  // Name & Archetype
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6F1E7';
  ctx.font = '400 62px "Fraunces", Georgia, serif';
  ctx.fillText(`${name}'s Shape`, width / 2, cardY + 184);

  ctx.fillStyle = '#E8A252';
  ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(
    `LVL ${String(archetype.level).padStart(2, '0')}.  ·  ${archetype.title}`,
    width / 2,
    cardY + 230,
  );

  // Living Six-Pillar Hex
  const cx = width / 2;
  const cy = cardY + 615;
  const maxR = 260;

  const getPt = (idx: number, ratio: number) => {
    const angle = ((-90 + idx * 60) * Math.PI) / 180;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  // 3 Concentric Rings
  [1, 0.66, 0.33].forEach((ring, i) => {
    ctx.beginPath();
    for (let idx = 0; idx < 6; idx++) {
      const p = getPt(idx, ring);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(246, 241, 231, 0.16)';
    ctx.lineWidth = i === 0 ? 2.5 : 1.6;
    ctx.stroke();
  });

  // Radial Spokes
  for (let idx = 0; idx < 6; idx++) {
    const outer = getPt(idx, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(outer.x, outer.y);
    ctx.strokeStyle = 'rgba(246, 241, 231, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Optional Day-1 Ghost Silhouette
  const hasGhost =
    baselineScores &&
    PILLAR_ORDER.some((id) => Math.abs(scores[id] - baselineScores[id]) >= 2);
  if (hasGhost && baselineScores) {
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    PILLAR_ORDER.forEach((id, idx) => {
      const ratio = 0.14 + (Math.max(0, Math.min(100, baselineScores[id])) / 100) * 0.84;
      const p = getPt(idx, ratio);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(246, 241, 231, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  // Current Filled Radar Polygon
  ctx.beginPath();
  const pts = PILLAR_ORDER.map((id, idx) => {
    const ratio = 0.14 + (Math.max(0, Math.min(100, scores[id])) / 100) * 0.84;
    return getPt(idx, ratio);
  });
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  const polyGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
  polyGrad.addColorStop(0, `${anchorMeta.obsidianColor}66`);
  polyGrad.addColorStop(1, `${anchorMeta.obsidianColor}1F`);
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.strokeStyle = anchorMeta.obsidianColor;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Anchor Needle
  const anchorIdx = PILLAR_ORDER.indexOf(anchorPillar);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(pts[anchorIdx].x, pts[anchorIdx].y);
  ctx.strokeStyle = anchorMeta.obsidianColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Vertex Dots & Colored Labels
  const labelOffsets: { x: number; y: number; align: CanvasTextAlign }[] = [
    { x: cx, y: cy - maxR - 52, align: 'center' },
    { x: cx + maxR * 0.94 + 28, y: cy - maxR * 0.5, align: 'left' },
    { x: cx + maxR * 0.94 + 28, y: cy + maxR * 0.5 + 14, align: 'left' },
    { x: cx, y: cy + maxR + 58, align: 'center' },
    { x: cx - maxR * 0.94 - 28, y: cy + maxR * 0.5 + 14, align: 'right' },
    { x: cx - maxR * 0.94 - 28, y: cy - maxR * 0.5, align: 'right' },
  ];

  PILLAR_ORDER.forEach((id, idx) => {
    const meta = PILLARS[id];
    const p = pts[idx];
    ctx.beginPath();
    ctx.arc(p.x, p.y, id === anchorPillar ? 9 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle = meta.obsidianColor;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#161412';
    ctx.stroke();

    const lbl = labelOffsets[idx];
    ctx.textAlign = lbl.align;
    ctx.fillStyle = meta.obsidianColor;
    ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(meta.label, lbl.x, lbl.y);

    ctx.fillStyle = 'rgba(246, 241, 231, 0.62)';
    ctx.font = '500 18px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(String(Math.round(scores[id])).padStart(3, '0'), lbl.x, lbl.y + 26);
  });

  // Center Pin
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#F6F1E7';
  ctx.fill();

  // Bottom Divider + 90-Day Promise
  const footerTop = cardY + cardH - 310;
  ctx.strokeStyle = 'rgba(246, 241, 231, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 76, footerTop);
  ctx.lineTo(cardX + cardW - 76, footerTop);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#A89D90';
  ctx.font = '500 17px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('MY 90-DAY PROMISE', width / 2, footerTop + 56);

  ctx.fillStyle = '#F6F1E7';
  ctx.font = 'italic 400 32px "Fraunces", Georgia, serif';
  const quote = `"I'm glad we didn't give up on ${futurePromise.replace(/\.$/, '')}."`;
  const lines = wrapText(ctx, quote, cardW - 180).slice(0, 3);
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, footerTop + 114 + i * 44);
  });

  // Subtle Signature Footer
  ctx.fillStyle = '#7C7267';
  ctx.font = '500 16px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(
    `ANCHOR: ${anchorMeta.label}   ·   MERIDIAN LIVING MAP`,
    width / 2,
    cardY + cardH - 48,
  );

  ctx.restore();

  // Trigger download
  const link = document.createElement('a');
  const safeName = (name.trim() || 'meridian').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `${safeName}-meridian-map.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
