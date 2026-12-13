'use client'

import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, Sparkles, Sun, Moon, Orbit } from 'lucide-react';
import {
  PILLAR_ORDER,
  PILLARS,
  getArchetypeForScores,
  getResonanceInfo,
} from '../data/meridianData';
import type { PillarId, PillarScores } from '../types/meridian';

interface HexRadarProps {
  scores: PillarScores;
  baselineScores?: PillarScores;
  projectedScores?: PillarScores;
  selectedPillar: PillarId;
  onSelectPillar?: (pillar: PillarId) => void;
  todayDelta?: PillarScores;
  anchorPillar?: PillarId;
  variant?: 'obsidian' | 'linen';
  onToggleVariant?: () => void;
  compact?: boolean;
  showReadout?: boolean;
  onArchetypeClick?: () => void;
  pulseKey?: number;
  eyebrow?: string;
  ghostLabel?: string;
}

const CX = 180;
const CY = 156;
const MAX_R = 104;

function getPoint(index: number, ratio: number): { x: number; y: number } {
  // Clockwise starting at 12 o'clock (-90deg)
  const angleDeg = -90 + index * 60;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + Math.cos(rad) * MAX_R * ratio,
    y: CY + Math.sin(rad) * MAX_R * ratio,
  };
}

function polygonPoints(ratios: number[]): string {
  return ratios
    .map((ratio, idx) => {
      const { x, y } = getPoint(idx, ratio);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function formatRating(num: number): string {
  return String(Math.max(0, Math.min(999, Math.round(num)))).padStart(3, '0');
}

function formatLevel(num: number): string {
  return String(num).padStart(2, '0');
}

export default function HexRadar({
  scores,
  baselineScores,
  projectedScores,
  selectedPillar,
  onSelectPillar,
  todayDelta,
  anchorPillar,
  variant = 'obsidian',
  onToggleVariant,
  compact = false,
  showReadout = true,
  onArchetypeClick,
  pulseKey = 0,
  eyebrow = 'SKILLS.',
  ghostLabel = 'Day-1 baseline',
}: HexRadarProps) {
  const [showProjection, setShowProjection] = useState(false);
  const isObsidian = variant === 'obsidian';
  const activeMeta = PILLARS[selectedPillar];
  const viewingProjection = Boolean(projectedScores && showProjection);
  const displayedScores = viewingProjection && projectedScores ? projectedScores : scores;
  const ghostScores = viewingProjection ? scores : baselineScores;

  const activeColor = viewingProjection
    ? isObsidian
      ? '#F2B950'
      : '#B97814'
    : isObsidian
      ? activeMeta.obsidianColor
      : activeMeta.linenColor;
  const activeIndex = PILLAR_ORDER.indexOf(selectedPillar);
  const { current: archetype } = getArchetypeForScores(displayedScores);
  const resonance = getResonanceInfo(displayedScores);

  // Map score (0..100) to visual radius (0.14..0.98) so even starter states look alive
  const ratios = PILLAR_ORDER.map((id) => {
    const clamped = Math.max(0, Math.min(100, displayedScores[id]));
    return 0.14 + (clamped / 100) * 0.84;
  });

  const hasGhostDiff = Boolean(
    ghostScores &&
      PILLAR_ORDER.some((id) => Math.abs(displayedScores[id] - ghostScores[id]) >= 2),
  );
  const ghostRatios = ghostScores
    ? PILLAR_ORDER.map((id) => {
        const clamped = Math.max(0, Math.min(100, ghostScores[id]));
        return 0.14 + (clamped / 100) * 0.84;
      })
    : null;

  const selectedPoint = getPoint(activeIndex, ratios[activeIndex]);
  const deltaForSelected = todayDelta ? todayDelta[selectedPillar] : 0;
  const totalDeltaToday = todayDelta
    ? PILLAR_ORDER.reduce((sum, id) => sum + todayDelta[id], 0)
    : 0;
  const projectionGain =
    viewingProjection && projectedScores
      ? projectedScores[selectedPillar] - scores[selectedPillar]
      : 0;
  const displayDelta = viewingProjection
    ? projectionGain
    : deltaForSelected > 0
      ? deltaForSelected
      : totalDeltaToday;

  const labelPositions: Record<
    PillarId,
    { x: number; y: number; anchor: 'middle' | 'start' | 'end' }
  > = {
    physical: { x: CX, y: CY - MAX_R - 20, anchor: 'middle' },
    social: { x: CX + MAX_R * 0.96 + 10, y: CY - MAX_R * 0.5 + 4, anchor: 'start' },
    discipline: { x: CX + MAX_R * 0.96 + 10, y: CY + MAX_R * 0.5 + 8, anchor: 'start' },
    mental: { x: CX, y: CY + MAX_R + 28, anchor: 'middle' },
    intellect: { x: CX - MAX_R * 0.96 - 10, y: CY + MAX_R * 0.5 + 8, anchor: 'end' },
    ambition: { x: CX - MAX_R * 0.96 - 10, y: CY - MAX_R * 0.5 + 4, anchor: 'end' },
  };

  const ringStroke = isObsidian ? 'rgba(246, 241, 231, 0.14)' : 'rgba(33, 27, 22, 0.14)';
  const spokeStroke = isObsidian ? 'rgba(246, 241, 231, 0.08)' : 'rgba(33, 27, 22, 0.09)';

  return (
    <div
      className={`relative overflow-hidden rounded-[28px] transition-colors duration-300 ${
        isObsidian
          ? 'bg-[#161412] text-[#F6F1E7] border border-[#2C2621] shadow-[0_24px_60px_-24px_rgba(22,20,18,0.65)]'
          : 'bg-[#FCF9F3] text-[#211B16] border border-[#E4D9C8] shadow-[0_20px_50px_-28px_rgba(33,27,22,0.22)]'
      } ${compact ? 'p-4' : 'p-6 sm:p-7'}`}
    >
      {/* Ambient radial glow tinted by currently inspected pillar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: activeColor,
          opacity: isObsidian ? 0.12 : 0.09,
        }}
      />

      {/* Instrument Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`font-mono text-xs tracking-[0.22em] uppercase ${
              isObsidian ? 'text-[#F6F1E7]/90' : 'text-[#211B16]/85'
            }`}
          >
            {eyebrow}
          </span>
          {resonance.isResonant && !compact && (
            <span
              title={`Harmony ${resonance.harmonyPct}% across all six pillars`}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase ${
                isObsidian
                  ? 'bg-[#F2B950]/15 text-[#F4C86A] border border-[#F2B950]/25'
                  : 'bg-[#FBF1DA] text-[#9D6A0E] border border-[#EAD4A4]'
              }`}
            >
              <Orbit className="h-2.5 w-2.5" />
              Resonant
            </span>
          )}
          {!resonance.isResonant && anchorPillar && !compact && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] tracking-wider uppercase ${
                isObsidian
                  ? 'bg-white/[0.06] text-[#D8CFC2]'
                  : 'bg-[#EFE7DA] text-[#63574B]'
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" style={{ color: activeColor }} />
              Focus: {PILLARS[anchorPillar].shortLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {projectedScores && !compact && (
            <div
              className={`inline-flex rounded-full p-0.5 font-mono text-[9.5px] tracking-wider uppercase ${
                isObsidian ? 'bg-white/[0.07]' : 'bg-[#EFE7DA]'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowProjection(false)}
                className={`inline-flex min-h-[32px] cursor-pointer items-center rounded-full px-2.5 py-1 transition-all ${
                  !viewingProjection
                    ? isObsidian
                      ? 'bg-[#F6F1E7] text-[#161412] font-semibold'
                      : 'bg-[#211B16] text-[#FCF9F3] font-semibold'
                    : isObsidian
                      ? 'text-[#BEB4A6] hover:text-white'
                      : 'text-[#6E6154] hover:text-[#211B16]'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setShowProjection(true)}
                className={`inline-flex min-h-[32px] cursor-pointer items-center rounded-full px-2.5 py-1 transition-all ${
                  viewingProjection
                    ? 'bg-[#E8A246] text-[#161412] font-semibold'
                    : isObsidian
                      ? 'text-[#BEB4A6] hover:text-white'
                      : 'text-[#6E6154] hover:text-[#211B16]'
                }`}
              >
                90 Days
              </button>
            </div>
          )}

          {onToggleVariant && (
            <button
              type="button"
              onClick={onToggleVariant}
              title={isObsidian ? 'Switch to Sunlit Paper' : 'Switch to Studio Obsidian'}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors cursor-pointer ${
                isObsidian
                  ? 'bg-white/[0.06] text-[#CFC6B8] hover:bg-white/[0.12]'
                  : 'bg-[#EFE7DA] text-[#63574B] hover:bg-[#E6DAC7]'
              }`}
            >
              {isObsidian ? (
                <>
                  <Sun className="h-3 w-3 text-[#F0C038]" />
                  Paper
                </>
              ) : (
                <>
                  <Moon className="h-3 w-3 text-[#63574B]" />
                  Obsidian
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Hex Radar SVG */}
      <div className={`relative z-10 mx-auto ${compact ? 'my-1 max-w-[260px]' : 'my-3 max-w-[360px]'}`}>
        <svg
          viewBox="-24 0 408 312"
          className="w-full h-auto overflow-visible select-none"
          role="group"
          aria-label="Six pillar living hex chart. Tab to a pillar name, then press Enter to inspect it."
        >
          <defs>
            <radialGradient id={`hexFill-${variant}`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={activeColor} stopOpacity={isObsidian ? 0.5 : 0.32} />
              <stop offset="100%" stopColor={activeColor} stopOpacity={isObsidian ? 0.14 : 0.1} />
            </radialGradient>
            <filter id="hexGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 3 Concentric Hexagon Rings */}
          {resonance.isResonant && (
            <polygon
              points={polygonPoints([1.055, 1.055, 1.055, 1.055, 1.055, 1.055])}
              fill="none"
              stroke={isObsidian ? '#F2B950' : '#D29225'}
              strokeOpacity={isObsidian ? 0.32 : 0.4}
              strokeWidth={1.6}
              strokeDasharray="3 5"
              filter={isObsidian ? 'url(#hexGlow)' : undefined}
            />
          )}
          {[1, 0.66, 0.33].map((ringRatio, idx) => (
            <polygon
              key={ringRatio}
              points={polygonPoints([ringRatio, ringRatio, ringRatio, ringRatio, ringRatio, ringRatio])}
              fill="none"
              stroke={
                idx === 0 && resonance.isResonant
                  ? isObsidian
                    ? 'rgba(242, 185, 80, 0.38)'
                    : 'rgba(185, 120, 20, 0.34)'
                  : ringStroke
              }
              strokeWidth={idx === 0 ? 1.35 : 1}
            />
          ))}

          {/* Subtle Radial Spokes */}
          {PILLAR_ORDER.map((pillarId, idx) => {
            const outer = getPoint(idx, 1);
            const isSelected = pillarId === selectedPillar;
            return (
              <line
                key={`spoke-${pillarId}`}
                x1={CX}
                y1={CY}
                x2={outer.x}
                y2={outer.y}
                stroke={isSelected ? activeColor : spokeStroke}
                strokeOpacity={isSelected ? 0.35 : 1}
                strokeWidth={isSelected ? 1.25 : 0.9}
              />
            );
          })}

          {/* Growth Pulse Ring on score change */}
          {pulseKey > 0 && (
            <motion.polygon
              key={`pulse-${pulseKey}`}
              points={polygonPoints(ratios)}
              fill="none"
              stroke={activeColor}
              strokeWidth={2}
              initial={{ opacity: 0.75, scale: 0.92 }}
              animate={{ opacity: 0, scale: 1.12 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* Day-1 Ghost Silhouette (or Current Shape when previewing 90 Days) */}
          {hasGhostDiff && ghostRatios && (
            <polygon
              points={polygonPoints(ghostRatios)}
              fill={isObsidian ? 'rgba(246, 241, 231, 0.04)' : 'rgba(33, 27, 22, 0.04)'}
              stroke={isObsidian ? 'rgba(246, 241, 231, 0.44)' : 'rgba(33, 27, 22, 0.38)'}
              strokeWidth={1.35}
              strokeDasharray="4 4"
              strokeLinejoin="round"
            />
          )}

          {/* Living Filled Radar Polygon */}
          <motion.polygon
            animate={{ points: polygonPoints(ratios) }}
            transition={{ type: 'spring', stiffness: 130, damping: 18 }}
            fill={`url(#hexFill-${variant})`}
            stroke={activeColor}
            strokeWidth={1.85}
            strokeLinejoin="round"
            filter={isObsidian ? 'url(#hexGlow)' : undefined}
          />

          {/* Active Pillar Luminous Needle (echoing the reference image centerpiece) */}
          <motion.line
            x1={CX}
            y1={CY}
            animate={{ x2: selectedPoint.x, y2: selectedPoint.y }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            stroke={activeColor}
            strokeWidth={3}
            strokeLinecap="round"
            filter={isObsidian ? 'url(#hexGlow)' : undefined}
          />

          {/* Center Pin */}
          <circle
            cx={CX}
            cy={CY}
            r={3.2}
            fill={isObsidian ? '#F6F1E7' : '#211B16'}
            stroke={activeColor}
            strokeWidth={1.5}
          />

          {/* Vertex Dots for all 6 pillars */}
          {PILLAR_ORDER.map((pillarId, idx) => {
            const pt = getPoint(idx, ratios[idx]);
            const col = isObsidian ? PILLARS[pillarId].obsidianColor : PILLARS[pillarId].linenColor;
            const isSelected = pillarId === selectedPillar;
            return (
              <motion.g
                key={`dot-${pillarId}`}
                aria-hidden="true"
                animate={{ x: pt.x, y: pt.y }}
                transition={{ type: 'spring', stiffness: 140, damping: 19 }}
                className={onSelectPillar ? 'cursor-pointer' : undefined}
                onClick={() => onSelectPillar?.(pillarId)}
              >
                {isSelected && (
                  <circle cx={0} cy={0} r={9} fill={col} fillOpacity={0.22} />
                )}
                <circle
                  cx={0}
                  cy={0}
                  r={isSelected ? 4.8 : 3.1}
                  fill={col}
                  stroke={isObsidian ? '#161412' : '#FCF9F3'}
                  strokeWidth={1.5}
                />
              </motion.g>
            );
          })}

          {/* Interactive Colored Axis Labels */}
          {PILLAR_ORDER.map((pillarId) => {
            const pos = labelPositions[pillarId];
            const meta = PILLARS[pillarId];
            const col = isObsidian ? meta.obsidianColor : meta.linenColor;
            const isSelected = pillarId === selectedPillar;
            const isAnchor = pillarId === anchorPillar;

            return (
              <g
                key={`label-${pillarId}`}
                role={onSelectPillar ? 'button' : undefined}
                tabIndex={onSelectPillar ? 0 : -1}
                aria-label={
                  onSelectPillar
                    ? `${meta.label}, score ${Math.round(displayedScores[pillarId])}${isSelected ? ', selected' : ''}. Activate to inspect.`
                    : undefined
                }
                aria-pressed={onSelectPillar ? isSelected : undefined}
                onClick={() => onSelectPillar?.(pillarId)}
                onFocus={() => onSelectPillar?.(pillarId)}
                onKeyDown={(e) => {
                  if (!onSelectPillar) return
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectPillar(pillarId)
                  }
                }}
                className={onSelectPillar ? 'hex-pillar-btn cursor-pointer group' : undefined}
              >
                {onSelectPillar && (
                  <>
                    <rect x={pos.x - 38} y={pos.y - 14} width={76} height={28} fill="transparent" />
                    <circle
                      cx={pos.x}
                      cy={pos.y - 4}
                      r={17}
                      fill="none"
                      stroke={col}
                      strokeWidth={1.2}
                      strokeDasharray="3 3"
                      className="hex-focus-ring"
                      aria-hidden="true"
                    />
                  </>
                )}
                <text
                  x={pos.x}
                  y={pos.y}
                  textAnchor={pos.anchor}
                  fill={col}
                  fontFamily="var(--font-mono)"
                  fontSize={compact ? 11 : 12.2}
                  fontWeight={isSelected ? 600 : 500}
                  letterSpacing="0.11em"
                  opacity={isSelected ? 1 : 0.78}
                  className="transition-opacity duration-200 group-hover:opacity-100"
                >
                  {meta.label}
                </text>
                {isSelected && !compact && (
                  <text
                    x={pos.x}
                    y={pos.y + 13}
                    textAnchor={pos.anchor}
                    fill={isObsidian ? 'rgba(246,241,231,0.55)' : 'rgba(33,27,22,0.52)'}
                    fontFamily="var(--font-mono)"
                    fontSize={9.5}
                    letterSpacing="0.08em"
                  >
                    {formatRating(displayedScores[pillarId])}
                    {isAnchor ? ' · ANCHOR' : ''}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Subtle Ghost Legend when comparing Day-1 or 90-Day projection */}
      {hasGhostDiff && !compact && (
        <div className="relative z-10 mb-2 flex items-center justify-center gap-3 font-mono text-[10px]">
          <span
            className={`inline-flex items-center gap-1.5 ${
              isObsidian ? 'text-[#B4AA9D]' : 'text-[#7A6D60]'
            }`}
          >
            <span
              className={`inline-block w-4 border-t border-dashed ${
                isObsidian ? 'border-[#F6F1E7]/55' : 'border-[#211B16]/45'
              }`}
            />
            {viewingProjection ? 'Today' : ghostLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 ${
              isObsidian ? 'text-[#F6F1E7]' : 'text-[#211B16]'
            }`}
          >
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: activeColor }}
            />
            {viewingProjection ? '90-Day Shape' : 'Current Shape'}
          </span>
        </div>
      )}

      {/* Reference-Inspired Precision Rating Readout */}
      {showReadout && (
        <div className="relative z-10 mt-1 text-center">
          <p
            className={`font-mono text-[11px] tracking-[0.22em] uppercase ${
              isObsidian ? 'text-[#CFC6B8]/80' : 'text-[#63574B]'
            }`}
          >
            {viewingProjection ? `90-DAY ${activeMeta.label} FORECAST` : `${activeMeta.label} RATING`}
          </p>

          <motion.div
            key={`${selectedPillar}-${displayedScores[selectedPillar]}-${viewingProjection}`}
            initial={{ opacity: 0.65, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="mt-1 font-mono text-[3.1rem] sm:text-[3.5rem] font-medium leading-none tracking-[0.06em] tabular-nums"
            style={{
              color: activeColor,
              textShadow: isObsidian ? `0 0 28px ${activeColor}44` : 'none',
            }}
          >
            {formatRating(displayedScores[selectedPillar])}
          </motion.div>

          {/* Footer Row: LVL 02.  |  THE STARTER (v)  |  +08 */}
          <div
            className={`mt-5 flex items-center justify-between border-t pt-4 font-mono text-xs tracking-[0.14em] ${
              isObsidian ? 'border-white/10' : 'border-[#211B16]/10'
            }`}
          >
            <span className={isObsidian ? 'text-[#A39A8E]' : 'text-[#7A6D60]'}>
              LVL {formatLevel(archetype.level)}.
            </span>

            <button
              type="button"
              onClick={onArchetypeClick}
              className={`inline-flex items-center gap-1.5 font-medium tracking-[0.16em] uppercase transition-opacity ${
                onArchetypeClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
              } ${isObsidian ? 'text-[#F6F1E7]' : 'text-[#211B16]'}`}
            >
              {archetype.title}
              {onArchetypeClick && (
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                    isObsidian ? 'border-white/25' : 'border-[#211B16]/25'
                  }`}
                >
                  <ChevronDown className="h-2.5 w-2.5" />
                </span>
              )}
            </button>

            <span
              className="font-semibold tabular-nums"
              style={{
                color:
                  displayDelta > 0
                    ? isObsidian
                      ? '#2EE59D'
                      : '#19875E'
                    : isObsidian
                      ? '#8F8274'
                      : '#8F8274',
              }}
            >
              +{String(displayDelta).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
