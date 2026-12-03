import React, { useRef } from 'react';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ModularDigits } from './ModularCounter';

gsap.registerPlugin(ScrollTrigger);

const HEX_CLIP = 'polygon(16% 0%, 84% 0%, 100% 50%, 84% 100%, 16% 100%, 0% 50%)';

const HEX_POSITIONS = {
  all: { left: '50%', top: '13.8%', conduit: 'M 440 252 L 440 180' },
  blender: { left: '17.3%', top: '33.5%', conduit: 'M 355 322 L 296 262 L 266 262' },
  unreal: { left: '82.7%', top: '33.5%', conduit: 'M 525 322 L 584 262 L 614 262' },
  coding: { left: '17.3%', top: '77.4%', conduit: 'M 355 418 L 296 478 L 266 478' },
  vlsi: { left: '82.7%', top: '77.4%', conduit: 'M 525 418 L 584 478 L 614 478' },
};

const HexCell = ({ node, isActive, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      style={{ width: '26cqw', height: '19.5cqw' }}
      className="tree-hex-node group relative cursor-pointer focus:outline-none transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
    >
      {/* Chamfered Hex Background + Border SVG */}
      <svg
        viewBox="0 0 176 132"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <polygon
          points="28,2 148,2 174,66 148,130 28,130 2,66"
          fill={isActive ? '#f4f2ee' : '#e5e2db'}
          stroke={isActive ? '#ea580c' : '#cfccb8'}
          strokeWidth={isActive ? '2.5' : '1.5'}
          className="transition-colors duration-300 group-hover:stroke-orange-600"
        />
        <polygon
          points="32,8 144,8 167,66 144,124 32,124 9,66"
          fill="none"
          stroke={isActive ? '#ea580c' : '#cfccb8'}
          strokeWidth="0.75"
          opacity={isActive ? 0.55 : 0.4}
        />
      </svg>

      {/* Cell Inner Content */}
      <div
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-[12%] py-[6%] select-none"
        style={{ clipPath: HEX_CLIP }}
      >
        {/* Top indicator pip */}
        <span
          className={`w-[24%] h-[2px] mb-[4%] transition-colors duration-300 ${
            isActive ? 'bg-orange-600' : 'bg-[#111111]/25 group-hover:bg-orange-600/70'
          }`}
        />

        {/* Project Category Title */}
        <span
          style={{ fontSize: 'clamp(10px, 1.45cqw, 15px)' }}
          className={`font-extrabold tracking-[0.14em] uppercase leading-none transition-colors duration-300 ${
            isActive ? 'text-orange-600' : 'text-[#111111] group-hover:text-orange-600'
          }`}
        >
          {node.title}
        </span>

        {/* Icon + Modular Counter */}
        <div className="flex items-center justify-center gap-[5%] my-[6%]">
          <Icon
            icon={node.icon}
            style={{ width: 'clamp(18px, 2.8cqw, 28px)', height: 'clamp(18px, 2.8cqw, 28px)' }}
            className={`shrink-0 transition-transform duration-300 group-hover:scale-110 ${
              node.iconClass || 'text-[#111111]'
            }`}
          />
          <ModularDigits
            value={node.count}
            style={{ width: '9.4cqw', height: '5.35cqw' }}
          />
        </div>

        {/* Sublabel */}
        <span
          style={{ fontSize: 'clamp(8px, 1.05cqw, 11px)' }}
          className="font-mono tracking-[0.14em] text-neutral-600 font-semibold uppercase leading-none"
        >
          {node.sublabel}
        </span>
      </div>
    </button>
  );
};

const WorksNodeTree = ({ nodes, activeId, totalCount, onSelect }) => {
  const treeRef = useRef(null);
  const activeNode = nodes.find((n) => n.id === activeId) || null;

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const conduitPaths = gsap.utils.toArray('.tree-conduit-path');

      if (prefersReducedMotion) {
        gsap.fromTo(
          treeRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: treeRef.current,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        );
        return;
      }

      // Prepare SVG stroke drawing on conduit paths
      conduitPaths.forEach((path) => {
        if (typeof path.getTotalLength === 'function') {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: treeRef.current,
          start: 'top 78%',
          toggleActions: 'play none none none',
        },
      });

      // 1. Center Diamond Hub powers on
      tl.fromTo(
        '.tree-center-hub',
        { scale: 0.45, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }
      )
        // 2. Circuit conduits radiate outward from center
        .to(
          conduitPaths,
          {
            strokeDashoffset: 0,
            duration: 0.55,
            stagger: 0.04,
            ease: 'power2.out',
          },
          '-=0.25'
        )
        // 3. Bottom anchor diamond snaps in
        .fromTo(
          '.tree-anchor-node',
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.8)' },
          '-=0.3'
        )
        // 4. Outer hex nodes materialize around the hub
        .fromTo(
          '.tree-hex-node',
          { scale: 0.72, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.08,
            ease: 'back.out(1.5)',
            clearProps: 'transform',
          },
          '-=0.35'
        )
        // 5. Top summary readouts & mobile grid cards settle in
        .fromTo(
          '.tree-hud-meta',
          { y: -10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
          '-=0.4'
        )
        .fromTo(
          '.tree-mobile-node',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' },
          0.1
        );
    },
    { scope: treeRef }
  );

  return (
    <div ref={treeRef} className="w-full relative flex flex-col">
      {/* Top Corner Readouts (overlaid cleanly on md+ so the tree uses full height & width) */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4 md:mb-0 md:absolute md:top-0 md:left-0 md:right-0 md:z-30 md:pointer-events-none">
        <div className="tree-hud-meta flex flex-col gap-2.5 select-none">
          <div className="flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-black text-[#111111] tabular-nums leading-none">
              04
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.16em] text-neutral-600 uppercase leading-tight font-semibold">
              ACTIVE ARCHIVE<br />MODULES
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-black text-orange-600 tabular-nums leading-none">
              {String(totalCount).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.16em] text-neutral-600 uppercase leading-tight font-semibold">
              TOTAL INDEXED<br />PROJECTS
            </span>
          </div>
        </div>

        {/* Active Node Status Pill */}
        <div className="tree-hud-meta flex items-center gap-2 px-3.5 py-2 border border-[#cfccb8] bg-[#f4f2ee]/85 text-[10px] sm:text-[11px] font-mono tracking-[0.15em] uppercase text-neutral-600 font-semibold">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              activeNode ? 'bg-orange-600 animate-pulse' : 'bg-neutral-400'
            }`}
          />
          <span>
            {activeNode ? `ACTIVE // ${activeNode.title}` : 'CLICK A NODE TO INSPECT'}
          </span>
        </div>
      </div>

      {/* Desktop / Tablet Radial Hex-Diamond Tree (container-query scaled) */}
      <div
        style={{ containerType: 'inline-size' }}
        className="hidden md:block relative w-full max-w-[920px] aspect-[880/680] mx-auto select-none"
      >
        {/* Background Conduit Tracks SVG */}
        <svg
          viewBox="0 0 880 680"
          className="absolute inset-0 w-full h-full pointer-events-none"
          fill="none"
        >
          {/* Outer Conduit Channels */}
          {nodes.map((node) => {
            const pos = HEX_POSITIONS[node.id];
            if (!pos) return null;
            const isActive = activeId === node.id;
            return (
              <g key={node.id}>
                <path
                  d={pos.conduit}
                  stroke="#d8d4c8"
                  strokeWidth="14"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  className="tree-conduit-path"
                />
                <path
                  d={pos.conduit}
                  stroke={isActive ? '#ea580c' : '#9c988a'}
                  strokeWidth={isActive ? '3.5' : '1.75'}
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  className="tree-conduit-path transition-colors duration-300"
                />
              </g>
            );
          })}

          {/* Bottom Decorative Anchor Conduit */}
          <path d="M 440 488 L 440 594" stroke="#d8d4c8" strokeWidth="14" className="tree-conduit-path" />
          <path d="M 440 488 L 440 594" stroke="#9c988a" strokeWidth="1.75" className="tree-conduit-path" />
          <g className="tree-anchor-node">
            <polygon
              points="440,588 470,618 440,648 410,618"
              fill="#e5e2db"
              stroke="#cfccb8"
              strokeWidth="1.75"
            />
            <circle cx="440" cy="618" r="4" fill="#ea580c" />
          </g>
        </svg>

        {/* Center Split Diamond Hub (outer handles positioning; inner button animates scale cleanly) */}
        <div
          style={{ width: '18.5cqw', height: '18.5cqw' }}
          className="absolute left-1/2 top-[54.4%] -translate-x-1/2 -translate-y-1/2 z-20"
        >
          <button
            type="button"
            onClick={() => onSelect('all')}
            className="tree-center-hub group w-full h-full cursor-pointer focus:outline-none"
          >
            <div
              className={`w-full h-full rotate-45 border-2 transition-all duration-300 flex items-center justify-center relative overflow-hidden ${
                activeId === 'all'
                  ? 'bg-[#111111] border-orange-600 shadow-[0_0_24px_rgba(234,88,12,0.22)]'
                  : 'bg-[#f4f2ee] border-[#111111]/70 group-hover:border-orange-600'
              }`}
            >
              <div
                className={`absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 ${
                  activeId === 'all' ? 'bg-orange-600/50' : 'bg-[#cfccb8]'
                }`}
              />
              <div
                className={`-rotate-45 flex flex-col items-center justify-center text-center gap-1 transition-colors duration-300 ${
                  activeId === 'all' ? 'text-[#eae8e4]' : 'text-[#111111]'
                }`}
              >
                <span
                  style={{ fontSize: 'clamp(22px, 3.3cqw, 36px)' }}
                  className="font-black leading-none tabular-nums"
                >
                  {String(totalCount).padStart(2, '0')}
                </span>
                <span
                  style={{ fontSize: 'clamp(8px, 1.05cqw, 12px)' }}
                  className="font-mono tracking-[0.2em] text-orange-600 font-bold uppercase mt-1"
                >
                  WORKS_DB
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Radial Hex Nodes */}
        {nodes.map((node) => {
          const pos = HEX_POSITIONS[node.id];
          if (!pos) return null;
          return (
            <div
              key={node.id}
              style={{ left: pos.left, top: pos.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <HexCell node={node} isActive={activeId === node.id} onSelect={onSelect} />
            </div>
          );
        })}
      </div>

      {/* Mobile Compact Grid (< md) */}
      <div className="grid grid-cols-2 gap-3 md:hidden mt-2">
        {nodes.map((node) => {
          const isActive = activeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              className={`tree-mobile-node p-4 border transition-all duration-300 flex flex-col items-center justify-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#f4f2ee] border-orange-600'
                  : 'bg-[#e5e2db]/70 border-[#cfccb8]'
              } ${node.id === 'all' ? 'col-span-2' : ''}`}
            >
              <div className="flex items-center gap-2">
                <Icon icon={node.icon} width="18" className={node.iconClass || 'text-[#111111]'} />
                <span
                  className={`text-xs font-extrabold tracking-widest uppercase ${
                    isActive ? 'text-orange-600' : 'text-[#111111]'
                  }`}
                >
                  {node.title}
                </span>
              </div>
              <ModularDigits value={node.count} className="w-[74px] h-[42px]" />
              <span className="text-[10px] font-mono tracking-wider text-neutral-600 font-semibold uppercase">
                {node.sublabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WorksNodeTree;
