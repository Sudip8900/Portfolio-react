import React, { useRef } from 'react';
import gsap from 'gsap';

const PHOTO_PIECES = [
  {
    id: 'band-1',
    clipId: 'about-mask-band-1',
    points: '151,14 252,14 252,16 73,195 58,195 58,107',
    fromX: -48,
    fromY: -48,
  },
  {
    id: 'band-2',
    clipId: 'about-mask-band-2',
    points: '260,28 326,28 326,162 128,360 38,360 38,250',
    fromX: 56,
    fromY: -56,
  },
  {
    id: 'band-3',
    clipId: 'about-mask-band-3',
    points: '290,230 338,230 338,302 225,415 105,415',
    fromX: -64,
    fromY: 64,
  },
  {
    id: 'strip-a',
    clipId: 'about-mask-strip-a',
    points: '96,465 96,405 148,353 148,465',
    fromX: 0,
    fromY: 72,
  },
  {
    id: 'strip-b',
    clipId: 'about-mask-strip-b',
    points: '158,465 158,343 210,291 210,448 193,465',
    fromX: 0,
    fromY: 96,
  },
  {
    id: 'strip-c',
    clipId: 'about-mask-strip-c',
    points: '220,438 220,325 272,273 272,386',
    fromX: 0,
    fromY: 64,
  },
];

const BLACK_SHARDS = [
  { points: '24,78 102,0 144,0 24,120', fromX: -68, fromY: -68 },
  { points: '286,108 352,42 352,82 286,148', fromX: 72, fromY: -72 },
  { points: '10,278 76,212 76,246 10,312', fromX: -82, fromY: 82 },
  { points: '82,410 336,156 336,178 104,410', fromX: 90, fromY: -90 },
  { points: '18,444 90,372 90,402 44,448', fromX: -60, fromY: 60 },
  { points: '212,468 256,424 276,424 232,468', fromX: 54, fromY: 54 },
  { points: '250,468 296,422 316,422 270,468', fromX: 68, fromY: 68 },
  { points: '286,442 332,396 346,396 300,442', fromX: 80, fromY: 80 },
];

const ORANGE_ACCENTS = [
  { points: '132,340 220,252 232,252 144,340', opacity: 0.92, fromX: 76, fromY: -76 },
  { points: '164,368 206,368 206,381 164,381', opacity: 0.9, fromX: -44, fromY: 0 },
  { points: '224,378 242,360 250,360 232,378', opacity: 0.88, fromX: 52, fromY: -52 },
];

const HOVER_SPREAD_FACTOR = 0.15;

const MaskedProfilePhoto = ({ src = '/Images/ProfilePic.png', alt = 'SUDIP PAN' }) => {
  const containerRef = useRef(null);

  const handleMouseEnter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hoverPieces = containerRef.current?.querySelectorAll('.gsap-profile-hover-piece');
    if (!hoverPieces?.length) return;

    gsap.to(hoverPieces, {
      x: (_, el) => Number(el.dataset.hoverX || 0),
      y: (_, el) => Number(el.dataset.hoverY || 0),
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleMouseLeave = () => {
    const hoverPieces = containerRef.current?.querySelectorAll('.gsap-profile-hover-piece');
    if (!hoverPieces?.length) return;

    gsap.to(hoverPieces, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[490px] aspect-[3/4] gsap-profile-img-container select-none cursor-pointer"
    >
      <svg
        viewBox="0 0 360 480"
        className="w-full h-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={alt}
      >
        <defs>
          {PHOTO_PIECES.map((piece) => (
            <clipPath key={piece.clipId} id={piece.clipId} clipPathUnits="userSpaceOnUse">
              <polygon points={piece.points} />
            </clipPath>
          ))}

          <clipPath id="about-cyber-ghost-mask" clipPathUnits="userSpaceOnUse">
            <polygon points="20,40 340,40 340,445 20,445" />
          </clipPath>
        </defs>

        {/* Faint Ghosted Portrait Silhouette Behind Main Shards */}
        <g className="gsap-profile-guides" opacity="0.1" clipPath="url(#about-cyber-ghost-mask)">
          <image
            href={src}
            x="-8"
            y="6"
            width="376"
            height="476"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>

        {/* Individual Masked Portrait Slices (scroll assemble + hover separate) */}
        {PHOTO_PIECES.map((piece) => (
          <g
            key={piece.id}
            className="gsap-profile-piece"
            data-from-x={piece.fromX}
            data-from-y={piece.fromY}
          >
            <g
              className="gsap-profile-hover-piece"
              data-hover-x={piece.fromX * HOVER_SPREAD_FACTOR}
              data-hover-y={piece.fromY * HOVER_SPREAD_FACTOR}
            >
              <g clipPath={`url(#${piece.clipId})`}>
                <image
                  href={src}
                  x="0"
                  y="0"
                  width="360"
                  height="480"
                  preserveAspectRatio="xMidYMid slice"
                />
              </g>
            </g>
          </g>
        ))}

        {/* Heavy Black Diagonal Structural Shards (scroll assemble + hover separate) */}
        <g fill="#111111">
          {BLACK_SHARDS.map((shard, idx) => (
            <g
              key={idx}
              className="gsap-profile-piece"
              data-from-x={shard.fromX}
              data-from-y={shard.fromY}
            >
              <g
                className="gsap-profile-hover-piece"
                data-hover-x={shard.fromX * HOVER_SPREAD_FACTOR}
                data-hover-y={shard.fromY * HOVER_SPREAD_FACTOR}
              >
                <polygon points={shard.points} />
              </g>
            </g>
          ))}
        </g>

        {/* Portfolio Orange (#ea580c) Cyber Accents (scroll assemble + hover separate) */}
        <g style={{ mixBlendMode: 'multiply' }}>
          {ORANGE_ACCENTS.map((accent, idx) => (
            <g
              key={idx}
              className="gsap-profile-piece"
              data-from-x={accent.fromX}
              data-from-y={accent.fromY}
            >
              <g
                className="gsap-profile-hover-piece"
                data-hover-x={accent.fromX * HOVER_SPREAD_FACTOR}
                data-hover-y={accent.fromY * HOVER_SPREAD_FACTOR}
              >
                <polygon points={accent.points} fill="#ea580c" opacity={accent.opacity} />
              </g>
            </g>
          ))}
        </g>

        {/* Crisp Technical Guide Lines & Corner Micro-Marks */}
        <g className="gsap-profile-guides" stroke="#111111" strokeWidth="1" fill="none" opacity="0.7">
          <polyline points="260,0 260,28 326,28" />
          <line x1="340" y1="14" x2="340" y2="176" />
          <polyline points="352,188 352,320 278,394" />
          <polyline points="24,132 24,264" />
          <line x1="128" y1="360" x2="128" y2="415" />
          <line x1="210" y1="230" x2="210" y2="291" />
          <path d="M 6 462 L 16 472 M 16 462 L 6 472" strokeWidth="1.2" />
        </g>

        {/* Signature orange status dot at bottom-right */}
        <circle className="gsap-profile-guides" cx="340" cy="462" r="3.5" fill="#ea580c" />
      </svg>
    </div>
  );
};

export default MaskedProfilePhoto;
