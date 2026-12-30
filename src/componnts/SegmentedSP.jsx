import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

// Bold geometric S and P paths widened cleanly toward canvas edges (viewBox 16 14 768 492)
const S_GLYPH_PATH =
  'M 26 68 L 72 22 L 348 22 L 392 66 L 392 126 L 314 126 L 314 94 L 106 94 L 106 172 L 348 172 L 392 216 L 392 348 L 348 392 L 72 392 L 26 346 L 26 286 L 106 286 L 106 320 L 314 320 L 314 246 L 72 246 L 26 200 Z';

const P_GLYPH_PATH =
  'M 408 128 L 728 128 L 774 174 L 774 308 L 728 354 L 486 354 L 486 496 L 408 496 Z M 486 200 L 696 200 L 696 282 L 486 282 Z';

// Parallel 45-degree bands + vertical strips with per-segment black contrast & assembly vectors
const SP_PIECES = [
  // Letter S slices
  { id: 's-band-1', clipId: 'hero-sp-s-band-1', points: '18,16 226,16 18,224', isBlack: true, fillOpacity: 0.92, fromX: -64, fromY: -64 },
  { id: 's-band-2', clipId: 'hero-sp-s-band-2', points: '242,16 398,16 398,28 100,326 18,326 18,240', isBlack: false, fillOpacity: 0.085, fromX: 68, fromY: -68 },
  { id: 's-strip-a', clipId: 'hero-sp-s-strip-a', points: '26,396 86,336 96,336 96,400 26,400', isBlack: false, fillOpacity: 0.14, fromX: 0, fromY: 72 },
  { id: 's-strip-b', clipId: 'hero-sp-s-strip-b', points: '108,400 108,320 176,252 176,400', isBlack: true, fillOpacity: 0.9, fromX: 0, fromY: 96 },
  { id: 's-strip-c', clipId: 'hero-sp-s-strip-c', points: '188,400 188,240 256,172 256,400', isBlack: false, fillOpacity: 0.08, fromX: 0, fromY: 64 },
  { id: 's-band-3', clipId: 'hero-sp-s-band-3', points: '268,160 398,30 398,266 268,396', isBlack: false, fillOpacity: 0.11, fromX: -72, fromY: 72 },
  { id: 's-corner-br', clipId: 'hero-sp-s-corner', points: '286,400 398,288 398,400', isBlack: true, fillOpacity: 0.94, fromX: 76, fromY: 76 },

  // Letter P slices
  { id: 'p-band-1', clipId: 'hero-sp-p-band-1', points: '402,120 584,120 402,302', isBlack: false, fillOpacity: 0.1, fromX: -64, fromY: -64 },
  { id: 'p-band-2', clipId: 'hero-sp-p-band-2', points: '600,120 774,120 488,406 402,406 402,318', isBlack: false, fillOpacity: 0.085, fromX: 76, fromY: -76 },
  { id: 'p-strip-a', clipId: 'hero-sp-p-strip-a', points: '408,488 472,424 472,502 408,502', isBlack: true, fillOpacity: 0.92, fromX: 0, fromY: 88 },
  { id: 'p-strip-b', clipId: 'hero-sp-p-strip-b', points: '484,502 484,412 560,336 560,502', isBlack: false, fillOpacity: 0.11, fromX: 0, fromY: 72 },
  { id: 'p-band-3', clipId: 'hero-sp-p-band-3', points: '572,324 780,116 780,292 572,500', isBlack: true, fillOpacity: 0.9, fromX: 84, fromY: -84 },
  { id: 'p-corner-br', clipId: 'hero-sp-p-corner', points: '684,398 780,302 780,400 684,400', isBlack: false, fillOpacity: 0.15, fromX: 68, fromY: 68 },
];

// Heavy diagonal black structural shards matching MaskedProfilePhoto
const SP_BLACK_SHARDS = [
  { points: '18,164 146,36 172,36 18,190', fromX: -78, fromY: -78 },
  { points: '212,262 378,96 378,116 232,262', fromX: 88, fromY: -88 },
  { points: '20,348 72,296 72,318 34,356', fromX: -70, fromY: 70 },
  { points: '398,252 518,132 542,132 398,276', fromX: -82, fromY: -82 },
  { points: '556,374 772,158 772,178 576,374', fromX: 96, fromY: -96 },
  { points: '398,464 460,402 478,402 416,464', fromX: -66, fromY: 66 },
];

// Portfolio Orange (#ea580c) cyber slashes matching MaskedProfilePhoto
const SP_ORANGE_ACCENTS = [
  { points: '118,224 210,132 224,132 132,224', opacity: 0.92, fromX: 84, fromY: -84 },
  { points: '254,334 302,334 302,346 254,346', opacity: 0.9, fromX: -52, fromY: 0 },
  { points: '488,342 570,260 584,260 502,342', opacity: 0.92, fromX: 78, fromY: -78 },
  { points: '642,216 686,216 686,227 642,227', opacity: 0.88, fromX: 56, fromY: 0 },
];

const SegmentedSP = ({ IsReady = false, className = '' }) => {
  const containerRef = useRef(null);

  // Set hidden scattered pre-assembly positions before entrance
  useGSAP(
    () => {
      const pieces = gsap.utils.toArray('.gsap-sp-piece');
      const guides = gsap.utils.toArray('.gsap-sp-guides');
      if (pieces.length > 0) {
        gsap.set(pieces, {
          x: (_, el) => Number(el.dataset.fromX || 0) * 1.35,
          y: (_, el) => Number(el.dataset.fromY || 0) * 1.35,
          opacity: 0,
        });
      }
      if (guides.length > 0) {
        gsap.set(guides, { opacity: 0 });
      }
    },
    { scope: containerRef }
  );

  // Run multi-piece cyberpunk assembly animation matching MaskedProfilePhoto
  useGSAP(
    () => {
      if (!IsReady) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const pieces = gsap.utils.toArray('.gsap-sp-piece');
      const guides = gsap.utils.toArray('.gsap-sp-guides');

      if (prefersReducedMotion) {
        if (pieces.length > 0) {
          gsap.to(pieces, { x: 0, y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
        }
        if (guides.length > 0) {
          gsap.to(guides, {
            opacity: (_, el) => Number(el.dataset.targetOpacity || 0.38),
            duration: 0.5,
            ease: 'power2.out',
          });
        }
        return;
      }

      const assembleTl = gsap.timeline({ delay: 0.25 });

      if (pieces.length > 0) {
        assembleTl.to(pieces, {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 1.25,
          ease: 'power3.out',
          stagger: { amount: 0.45, from: 'edges' },
        });
      }

      if (guides.length > 0) {
        assembleTl.to(
          guides,
          {
            opacity: (_, el) => Number(el.dataset.targetOpacity || 0.38),
            duration: 0.7,
            ease: 'power2.out',
          },
          0.75
        );
      }
    },
    { dependencies: [IsReady], scope: containerRef }
  );

  return (
    <div ref={containerRef} className={`select-none pointer-events-none ${className}`}>
      <svg
        viewBox="16 14 768 492"
        className="w-full h-auto overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <g id="hero-sp-glyph-shapes">
            <path d={S_GLYPH_PATH} />
            <path d={P_GLYPH_PATH} fillRule="evenodd" />
          </g>

          {SP_PIECES.map((piece) => (
            <clipPath key={piece.clipId} id={piece.clipId} clipPathUnits="userSpaceOnUse">
              <polygon points={piece.points} />
            </clipPath>
          ))}
        </defs>

        {/* Faint ghosted outline of S and P behind segmented slices */}
        <g
          className="gsap-sp-guides"
          data-target-opacity="0.08"
          fill="none"
          stroke="#111111"
          strokeWidth="1.5"
        >
          <use href="#hero-sp-glyph-shapes" />
        </g>

        {/* Main cyberpunk sliced glyph segments (alternating solid black & faint architectural slices) */}
        {SP_PIECES.map((piece) => (
          <g
            key={piece.id}
            className="gsap-sp-piece"
            data-from-x={piece.fromX}
            data-from-y={piece.fromY}
          >
            <g
              clipPath={`url(#${piece.clipId})`}
              fill="#111111"
              fillOpacity={piece.fillOpacity}
              stroke="#111111"
              strokeOpacity={piece.isBlack ? 0.95 : 0.16}
              strokeWidth={piece.isBlack ? 1 : 1.25}
            >
              <use href="#hero-sp-glyph-shapes" />
            </g>
          </g>
        ))}

        {/* Heavy diagonal #111111 structural shards matching MaskedProfilePhoto */}
        <g fill="#111111" opacity="0.88">
          {SP_BLACK_SHARDS.map((shard, idx) => (
            <g
              key={idx}
              className="gsap-sp-piece"
              data-from-x={shard.fromX}
              data-from-y={shard.fromY}
            >
              <polygon points={shard.points} />
            </g>
          ))}
        </g>

        {/* Signature orange (#ea580c) cyber slashes */}
        <g opacity="0.72">
          {SP_ORANGE_ACCENTS.map((accent, idx) => (
            <g
              key={idx}
              className="gsap-sp-piece"
              data-from-x={accent.fromX}
              data-from-y={accent.fromY}
            >
              <polygon points={accent.points} fill="#ea580c" opacity={accent.opacity} />
            </g>
          ))}
        </g>

        {/* Crisp technical guide hairlines, corner marks, and status dot */}
        <g
          className="gsap-sp-guides"
          data-target-opacity="0.38"
          stroke="#111111"
          strokeWidth="1.2"
          fill="none"
        >
          <polyline points="256,16 398,16 398,98" />
          <polyline points="20,180 20,362 84,426" />
          <line x1="176" y1="226" x2="176" y2="400" />
          <polyline points="402,116 592,116" />
          <polyline points="780,160 780,322 700,402" />
          <line x1="560" y1="312" x2="560" y2="500" />
          <path d="M 20 484 L 32 496 M 32 484 L 20 496" strokeWidth="1.5" />
        </g>

        <circle
          className="gsap-sp-guides"
          data-target-opacity="0.85"
          cx="776"
          cy="496"
          r="5"
          fill="#ea580c"
        />
      </svg>
    </div>
  );
};

export default SegmentedSP;
