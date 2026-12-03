import React from 'react';

// Ultra-bold rounded-square modular digit paths on a 100x84 grid
const DIGIT_PATHS = {
  '0': 'M 30 12 H 70 Q 86 12 86 28 V 56 Q 86 72 70 72 H 30 Q 14 72 14 56 V 28 Q 14 12 30 12 Z',
  '1': 'M 28 16 H 52 V 72 M 24 72 H 78',
  '2': 'M 16 24 Q 16 12 32 12 H 70 Q 86 12 86 26 V 30 Q 86 42 70 42 H 30 Q 14 42 14 56 V 72 H 86',
  '3': 'M 16 14 H 70 Q 86 14 86 28 V 30 Q 86 42 70 42 H 38 M 70 42 Q 86 42 86 56 V 58 Q 86 72 70 72 H 16',
  '4': 'M 20 12 V 46 H 84 M 72 12 V 74',
  '5': 'M 84 14 H 28 Q 16 14 16 26 V 40 H 70 Q 86 40 86 56 V 58 Q 86 72 70 72 H 16',
  '6': 'M 82 14 H 32 Q 16 14 16 30 V 56 Q 16 72 32 72 H 70 Q 86 72 86 56 V 54 Q 86 40 70 40 H 16',
  '7': 'M 14 14 H 84 L 46 74',
  '8': 'M 30 12 H 70 Q 84 12 84 26 V 28 Q 84 41 70 41 H 30 Q 16 41 16 28 V 26 Q 16 12 30 12 Z M 30 41 H 70 Q 86 41 86 56 V 58 Q 86 72 70 72 H 30 Q 14 72 14 58 V 56 Q 14 41 30 41 Z',
  '9': 'M 84 42 H 30 Q 14 42 14 28 V 26 Q 14 12 30 12 H 70 Q 86 12 86 28 V 56 Q 86 72 70 72 H 20',
};

export const ModularDigits = ({
  value = 0,
  className = '',
  style,
  digitColor = '#1a1a1a',
  shardColor = '#ea580c',
  blendMode = 'multiply',
}) => {
  const padded = String(Math.max(0, Math.round(value))).padStart(2, '0');
  const tens = padded[0] || '0';
  const ones = padded[1] || '0';

  return (
    <div style={style} className={`relative shrink-0 ${className}`}>
      <svg
        viewBox="0 0 218 124"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top-right angled pentagon pip */}
        <polygon
          points="166,2 178,12 178,22 163,22 160,13"
          fill={digitColor}
          className="transition-transform duration-300 group-hover:-translate-y-0.5"
        />

        {/* Overlapping diagonal orange geometric chevron behind the one-line digits */}
        <path
          d="M 0 104 L 92 26 H 118 V 44 L 32 114 L 0 104 Z M 96 108 L 138 72 L 210 120 H 174 L 136 96 L 96 108 Z"
          fill={shardColor}
          className="transition-opacity duration-300 opacity-95 group-hover:opacity-100"
        />

        {/* Tiny TM badge tucked beside the orange shard */}
        <text
          x="122"
          y="38"
          fill={shardColor}
          fontSize="10"
          fontWeight="700"
          className="font-mono tracking-tight"
        >
          TM
        </text>

        {/* Tens Digit — left */}
        <g transform="translate(6, 26)" style={{ mixBlendMode: blendMode }}>
          <path
            d={DIGIT_PATHS[tens] || DIGIT_PATHS['0']}
            stroke={digitColor}
            strokeWidth="20"
            strokeLinejoin="round"
            strokeLinecap="butt"
            fill="none"
          />
        </g>

        {/* Ones Digit — right, same horizontal line */}
        <g transform="translate(104, 26)" style={{ mixBlendMode: blendMode }}>
          <path
            d={DIGIT_PATHS[ones] || DIGIT_PATHS['0']}
            stroke={digitColor}
            strokeWidth="20"
            strokeLinejoin="round"
            strokeLinecap="butt"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
};

const ModularCounter = ({
  value = 0,
  label,
  sublabel,
  icon,
  compact = false,
  calloutRef,
}) => {
  return (
    <div
      ref={calloutRef}
      className="group relative flex items-center justify-between gap-4 w-full select-none min-w-0"
    >
      {/* Left: One-Line Modular Digit Pair + Overlapping Orange Angular Shard */}
      <ModularDigits
        value={value}
        className={
          compact
            ? 'w-[104px] h-[60px] sm:w-[116px] sm:h-[66px] lg:w-[98px] lg:h-[56px] xl:w-[124px] xl:h-[70px]'
            : 'w-[114px] h-[66px] sm:w-[128px] sm:h-[74px] lg:w-[108px] lg:h-[62px] xl:w-[136px] xl:h-[78px]'
        }
      />

      {/* Right: Technical Metadata Labels + Directional Pointer (no duplicate small counter) */}
      <div className="flex flex-col items-end text-right justify-center flex-1 min-w-0">
        <div
          className={`flex items-center justify-end gap-1.5 font-bold text-[#111111] tracking-wider uppercase whitespace-nowrap ${
            compact
              ? 'text-xs sm:text-sm lg:text-xs xl:text-base'
              : 'text-sm sm:text-base lg:text-sm xl:text-lg'
          }`}
        >
          <span className="inline-block w-2.5 sm:w-3 h-[2px] bg-[#111111] shrink-0" />
          <span>{label}</span>
          {icon}
        </div>
        <span className="mt-1 text-[10px] sm:text-[11px] lg:text-[10px] xl:text-xs text-neutral-500 font-semibold tracking-widest uppercase whitespace-nowrap">
          {sublabel}
        </span>

        {/* Small angular pointer glyph matching reference */}
        <svg
          viewBox="0 0 14 14"
          className="w-2.5 h-2.5 mt-1.5 text-[#1a1a1a] transition-transform duration-300 group-hover:-translate-x-0.5"
          fill="currentColor"
        >
          <polygon points="2,7 11,2 8,7 11,12" />
        </svg>
      </div>
    </div>
  );
};

export default ModularCounter;
