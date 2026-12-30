import React, { useRef } from 'react';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ModularDigits } from './ModularCounter';

gsap.registerPlugin(ScrollTrigger);

// Wide chamfered octagon clip matching the SVG geometry (zero rectangular focus/hover box)
const WIDE_CHAMFER_CLIP =
  'polygon(21% 0%, 79% 0%, 100% 38%, 100% 62%, 79% 100%, 21% 100%, 0% 62%, 0% 38%)';

// Spread positions on a wide 1160x660 canvas so the tree fills horizontal space with parallel bevels
const CELL_POSITIONS = {
  all: { left: '50%', top: '14.85%', conduit: 'M 580 226 L 580 184' },
  blender: { left: '20.52%', top: '31.52%', conduit: 'M 526 276 L 462 212 L 420 212' },
  unreal: { left: '79.48%', top: '31.52%', conduit: 'M 634 276 L 698 212 L 740 212' },
  coding: { left: '20.52%', top: '68.48%', conduit: 'M 526 384 L 462 448 L 420 448' },
  vlsi: { left: '79.48%', top: '68.48%', conduit: 'M 634 384 L 698 448 L 740 448' },
};

const WideChamferCell = ({ node, isActive, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      style={{ width: '34.48cqw', height: '15.52cqw', clipPath: WIDE_CHAMFER_CLIP }}
      className="tree-hex-node group relative cursor-pointer outline-none focus:outline-none focus-visible:outline-none transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
    >
      {/* Wide Chamfered Outer + Inner SVG Borders */}
      <svg
        viewBox="0 0 400 180"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <polygon
          points="84,4 316,4 396,68 396,112 316,176 84,176 4,112 4,68"
          fill={isActive ? '#f4f2ee' : '#e5e2db'}
          stroke={isActive ? '#ea580c' : '#cfccb8'}
          strokeWidth={isActive ? '3.5' : '2'}
          className="transition-colors duration-300 group-hover:stroke-orange-600"
        />
        <polygon
          points="88,12 312,12 388,72 388,108 312,168 88,168 12,108 12,72"
          fill="none"
          stroke={isActive ? '#ea580c' : '#cfccb8'}
          strokeWidth="1"
          opacity={isActive ? 0.65 : 0.45}
          className="group-hover:stroke-orange-600"
        />
        {/* Corner bevel ticks on top & bottom flat edges */}
        <line
          x1="150"
          y1="16"
          x2="250"
          y2="16"
          stroke={isActive ? '#ea580c' : '#111111'}
          strokeWidth="2.2"
          opacity={isActive ? 0.9 : 0.25}
        />
        <line
          x1="150"
          y1="164"
          x2="250"
          y2="164"
          stroke={isActive ? '#ea580c' : '#111111'}
          strokeWidth="1.6"
          opacity="0.2"
        />
      </svg>

      {/* Wide Cell Inner Content */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-[14%] py-[8%] select-none">
        <span
          style={{ fontSize: 'clamp(11px, 1.3cqw, 17px)' }}
          className={`font-extrabold tracking-[0.18em] uppercase leading-none text-center transition-colors duration-300 ${
            isActive ? 'text-orange-600' : 'text-[#111111] group-hover:text-orange-600'
          }`}
        >
          {node.title}
        </span>

        <div className="flex items-center justify-center gap-[5%] my-[3.5%]">
          <Icon
            icon={node.icon}
            style={{ width: 'clamp(18px, 2.55cqw, 32px)', height: 'clamp(18px, 2.55cqw, 32px)' }}
            className={`shrink-0 transition-transform duration-300 group-hover:scale-110 ${
              node.iconClass || 'text-[#111111]'
            }`}
          />
          <ModularDigits
            value={node.count}
            style={{ width: '7.6cqw', height: '4.32cqw' }}
          />
        </div>

        <span
          style={{ fontSize: 'clamp(8px, 0.9cqw, 12px)' }}
          className="font-mono tracking-[0.18em] text-neutral-600 font-semibold uppercase leading-none"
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

      const centerHub = gsap.utils.toArray('.tree-center-hub');
      const hexNodes = gsap.utils.toArray('.tree-hex-node, .tree-anchor-cell');
      const hudMeta = gsap.utils.toArray('.tree-hud-meta');
      const mobileNodes = gsap.utils.toArray('.tree-mobile-node');

      if (centerHub.length > 0) {
        tl.fromTo(
          centerHub,
          { scale: 0.45, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)' }
        );
      }
      if (conduitPaths.length > 0) {
        tl.to(
          conduitPaths,
          {
            strokeDashoffset: 0,
            duration: 0.5,
            stagger: 0.04,
            ease: 'power2.out',
          },
          '-=0.25'
        );
      }
      if (hexNodes.length > 0) {
        tl.fromTo(
          hexNodes,
          { scale: 0.72, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.07,
            ease: 'back.out(1.5)',
            clearProps: 'transform',
          },
          '-=0.35'
        );
      }
      if (hudMeta.length > 0) {
        tl.fromTo(
          hudMeta,
          { y: -10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
          '-=0.4'
        );
      }
      if (mobileNodes.length > 0) {
        tl.fromTo(
          mobileNodes,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' },
          0.1
        );
      }
    },
    { scope: treeRef }
  );

  return (
    <div ref={treeRef} className="w-full relative flex flex-col">
      {/* Top Corner Readouts */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4 md:mb-2 xl:mb-0 xl:absolute xl:top-0 xl:left-0 xl:right-0 xl:z-30 xl:pointer-events-none">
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

      {/* Wide Desktop / Tablet Interactive Node Tree (md+) */}
      <div
        style={{ containerType: 'inline-size' }}
        className="hidden md:block relative w-full max-w-[1260px] mx-auto aspect-[1160/660] select-none"
      >
        {/* Background Conduit Tracks SVG */}
        <svg
          viewBox="0 0 1160 660"
          className="absolute inset-0 w-full h-full pointer-events-none"
          fill="none"
        >
          {nodes.map((node) => {
            const pos = CELL_POSITIONS[node.id];
            if (!pos) return null;
            const isActive = activeId === node.id;
            return (
              <g key={node.id}>
                <path
                  d={pos.conduit}
                  stroke="#d8d4c8"
                  strokeWidth="18"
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

          <path d="M 580 434 L 580 476" stroke="#d8d4c8" strokeWidth="18" className="tree-conduit-path" />
          <path d="M 580 434 L 580 476" stroke="#9c988a" strokeWidth="1.75" className="tree-conduit-path" />
        </svg>

        {/* Center Split Diamond Hub */}
        <div
          style={{ width: '13.8cqw', height: '13.8cqw' }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
        >
          <button
            type="button"
            onClick={() => onSelect('all')}
            className="tree-center-hub group w-full h-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none"
          >
            <div
              className={`w-full h-full rotate-45 border-2 transition-all duration-300 flex items-center justify-center relative overflow-hidden ${
                activeId === 'all'
                  ? 'bg-[#111111] border-orange-600 shadow-[0_0_24px_rgba(234,88,12,0.22)]'
                  : 'bg-[#f4f2ee] border-[#111111]/70 group-hover:border-orange-600'
              }`}
            >
              <div
                className={`absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 -rotate-45 scale-150 ${
                  activeId === 'all' ? 'bg-orange-600/45' : 'bg-[#cfccb8]'
                }`}
              />
              <div
                className={`-rotate-45 flex flex-col items-center justify-center text-center gap-1 transition-colors duration-300 ${
                  activeId === 'all' ? 'text-[#eae8e4]' : 'text-[#111111]'
                }`}
              >
                <span
                  style={{ fontSize: 'clamp(20px, 2.8cqw, 36px)' }}
                  className="font-black leading-none tabular-nums"
                >
                  {String(totalCount).padStart(2, '0')}
                </span>
                <span
                  style={{ fontSize: 'clamp(8px, 0.85cqw, 11px)' }}
                  className="font-mono tracking-[0.2em] text-orange-600 font-bold uppercase mt-1"
                >
                  WORKS_DB
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* 5 Radial Wide Chamfered Nodes */}
        {nodes.map((node) => {
          const pos = CELL_POSITIONS[node.id];
          if (!pos) return null;
          return (
            <div
              key={node.id}
              style={{ left: pos.left, top: pos.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <WideChamferCell node={node} isActive={activeId === node.id} onSelect={onSelect} />
            </div>
          );
        })}

        {/* Bottom Matching Wide Relic/Core Chamfered Anchor Cell */}
        <div
          style={{ left: '50%', top: '85.15%', width: '34.48cqw', height: '15.52cqw' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
        >
          <button
            type="button"
            onClick={() => onSelect('all')}
            style={{ clipPath: WIDE_CHAMFER_CLIP }}
            className="tree-anchor-cell group w-full h-full cursor-pointer outline-none focus:outline-none focus-visible:outline-none transition-transform duration-300 hover:scale-[1.03]"
          >
            <svg
              viewBox="0 0 400 180"
              className="w-full h-full pointer-events-none"
              fill="none"
            >
              <polygon
                points="84,4 316,4 396,68 396,112 316,176 84,176 4,112 4,68"
                fill="#18181b"
                stroke={activeId === 'all' ? '#ea580c' : '#3f3f46'}
                strokeWidth="2.2"
                className="transition-colors duration-300 group-hover:stroke-orange-600"
              />
              <polygon
                points="88,12 312,12 388,72 388,108 312,168 88,168 12,108 12,72"
                fill="none"
                stroke="#ea580c"
                strokeWidth="0.9"
                opacity="0.35"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 select-none">
              <Icon
                icon="mdi:hexagon-slice-6"
                style={{ width: 'clamp(22px, 2.9cqw, 36px)', height: 'clamp(22px, 2.9cqw, 36px)' }}
                className="text-orange-600 group-hover:rotate-45 transition-transform duration-500"
              />
              <span
                style={{ fontSize: 'clamp(8px, 0.9cqw, 12px)' }}
                className="font-mono tracking-[0.22em] text-neutral-400 uppercase font-bold"
              >
                CORE_ARCHIVE
              </span>
            </div>
          </button>
        </div>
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
              className={`tree-mobile-node rounded-2xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-95 ${
                isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'
              } ${node.id === 'all' ? 'col-span-2' : ''}`}
            >
              <div className="flex items-center gap-2">
                <Icon icon={node.icon} width="18" className={isActive ? 'text-white' : (node.iconClass || 'text-[#111111]')} />
                <span
                  className={`text-xs font-extrabold tracking-widest uppercase ${
                    isActive ? 'text-white' : 'text-[#111111]'
                  }`}
                >
                  {node.title}
                </span>
              </div>
              <ModularDigits
                value={node.count}
                digitColor={isActive ? '#ffffff' : '#1a1a1a'}
                blendMode={isActive ? 'screen' : 'multiply'}
                className="w-[74px] h-[42px]"
              />
              <span className={`text-[10px] font-mono tracking-wider font-semibold uppercase ${isActive ? 'text-white/90' : 'text-neutral-600'}`}>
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
