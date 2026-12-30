import React, { useMemo, useRef } from 'react';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { computeBentoLayout, BENTO_COL_SPAN_ALL, BENTO_ROW_SPAN_ALL } from '../utils/bentoLayout';

const InteractiveSkillBalls = ({ skills = [], hoveredSkill, setHoveredSkill }) => {
  const containerRef = useRef(null);

  const { rows, cells } = useMemo(() => computeBentoLayout(skills, 'compact'), [skills]);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = containerRef.current.querySelectorAll('.gsap-bento-tile');
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { opacity: 0, scale: 0.94, y: 10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    },
    { dependencies: [skills], scope: containerRef, revertOnUpdate: true }
  );

  return (
    <div
      ref={containerRef}
      className="interactive-skill-balls-container relative w-full h-[520px] rounded-2xl border border-[#cfccb8]/70 bg-[#111111]/[0.02] p-2.5 sm:p-3 overflow-hidden select-none"
    >
      {/* Subtle architectural grid watermark */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(17,17,17,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.025)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

      {/* Full-box Auto-Sized Bento Grid */}
      <div
        className="relative z-10 w-full h-full grid grid-cols-6 grid-flow-dense gap-2 sm:gap-2.5"
        style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {cells.map(({ item: skill, colSpan, rowSpan }, idx) => {
          const isActive = hoveredSkill?.name === skill.name;
          const isLargeTile = colSpan >= 4 || rowSpan >= 2;
          const iconSize = isLargeTile ? 36 : colSpan >= 3 ? 30 : 26;

          return (
            <button
              key={skill.name}
              type="button"
              onMouseEnter={() => setHoveredSkill(skill)}
              onClick={() => setHoveredSkill(skill)}
              className={`gsap-bento-tile group rounded-xl p-3 sm:p-4 flex flex-col justify-between text-left cursor-pointer active:scale-[0.98] overflow-hidden ${
                BENTO_COL_SPAN_ALL[colSpan] || 'col-span-2'
              } ${BENTO_ROW_SPAN_ALL[rowSpan] || 'row-span-1'} ${
                isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'
              }`}
            >
              {/* Top Row: Index Code */}
              <div className="w-full flex items-center justify-between gap-2 shrink-0">
                <span
                  className={`font-mono text-[9px] tracking-[0.18em] font-bold ${
                    isActive ? 'text-white/80' : 'text-neutral-500 group-hover:text-orange-600/80'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Center Icon + Label */}
              <div className="flex flex-col items-start justify-end gap-1.5 min-w-0 w-full mt-auto">
                <Icon
                  icon={skill.icon || 'mdi:code-braces'}
                  width={iconSize}
                  height={iconSize}
                  className={`shrink-0 transition-transform duration-300 ${
                    isActive ? 'scale-105 text-white' : 'group-hover:scale-110'
                  }`}
                />
                <span
                  className={`w-full font-extrabold uppercase tracking-wider leading-tight break-words ${
                    isLargeTile ? 'text-xs sm:text-sm' : 'text-[10px] sm:text-xs'
                  }`}
                >
                  {skill.name}
                </span>

                {/* Extra micro-detail shown cleanly inside spacious multi-span Bento cards */}
                {isLargeTile && skill.desc && (
                  <p
                    className={`text-[10px] font-sans leading-snug line-clamp-2 ${
                      isActive ? 'text-white/85' : 'text-neutral-600'
                    }`}
                  >
                    {skill.desc}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default InteractiveSkillBalls;
