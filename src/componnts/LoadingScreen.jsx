import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const TARGET_TELEMETRY = 8903046.39;
const MIN_DISPLAY_MS = 2000;

const PORTFOLIO_LETTERS = [
  { char: 'P', colorClass: 'text-white' },
  { char: 'O', colorClass: 'text-white' },
  { char: 'R', colorClass: 'text-white' },
  { char: 'T', colorClass: 'text-white' },
  { char: 'F', colorClass: 'text-orange-600' },
  { char: 'O', colorClass: 'text-white' },
  { char: 'L', colorClass: 'text-white' },
  { char: 'I', colorClass: 'text-[#a8a8a8]' },
  { char: 'O', colorClass: 'text-white' },
];

const LoadingScreen = ({ progress, onComplete }) => {
  const containerRef = useRef(null);
  const spinePathRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [minDurationDone, setMinDurationDone] = useState(false);
  const hasExitedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Enforce a minimum 2-second loading screen duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinDurationDone(true);
    }, MIN_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // Entrance animation for lines, SVG spine, telemetry, and title
  useEffect(() => {
    const ctx = gsap.context(() => {
      const spine = spinePathRef.current;
      if (spine) {
        const length = spine.getTotalLength();
        gsap.set(spine, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      }

      const tl = gsap.timeline({
        onComplete: () => setIntroDone(true),
      });

      tl.fromTo(
        '.hud-left-vert',
        { scaleY: 0 },
        { scaleY: 1, duration: 0.35, ease: 'power3.out' }
      )
        .fromTo(
          '.hud-left-horiz',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.45, ease: 'power3.out' },
          '-=0.15'
        )
        .to(
          spinePathRef.current,
          { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' },
          '-=0.25'
        )
        .fromTo(
          '.hud-telemetry, .hud-schematic, .hud-serial',
          { opacity: 0 },
          { opacity: 1, duration: 0.3, stagger: 0.05, ease: 'power2.out' },
          '-=0.3'
        )
        .fromTo(
          '.hud-name',
          { opacity: 0, y: 4 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          '-=0.25'
        )
        .fromTo(
          '.hud-title-char',
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.25, stagger: 0.03, ease: 'power2.out' },
          '-=0.2'
        )
        .fromTo(
          '.hud-subtitle',
          { opacity: 0, letterSpacing: '0.18em' },
          { opacity: 1, letterSpacing: '0.07em', duration: 0.4, ease: 'power2.out' },
          '-=0.15'
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Smoothly interpolate displayed progress toward actual loading progress (frame-rate independent)
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      setDisplayProgress((prev) => {
        const target = Math.min(100, Math.max(0, progress));
        const diff = target - prev;
        if (Math.abs(diff) < 0.15) return target;
        // Smoothly pace bar fill across the ~2s minimum boot window
        const delta = Math.min(dt * 52, Math.max(diff * Math.min(1, dt * 5), dt * 35));
        return Math.min(target, prev + delta);
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [progress]);

  // Trigger split-door exit once assets are 100% loaded, bar reaches 100%, intro finishes, and min duration elapses
  useEffect(() => {
    if (
      progress === 100 &&
      displayProgress >= 99.8 &&
      introDone &&
      minDurationDone &&
      !hasExitedRef.current
    ) {
      hasExitedRef.current = true;

      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current?.();
        },
      });

      tl.to(
        '.hud-element',
        {
          opacity: 0,
          scale: 1.04,
          duration: 0.35,
          ease: 'power2.inOut',
        },
        '+=0.2'
      )
        .to(
          '.hud-door-top',
          {
            yPercent: -100,
            duration: 0.9,
            ease: 'power3.inOut',
          },
          'doors'
        )
        .to(
          '.hud-door-bottom',
          {
            yPercent: 100,
            duration: 0.9,
            ease: 'power3.inOut',
          },
          'doors'
        );
    }
  }, [progress, displayProgress, introDone, minDurationDone]);

  const formattedTelemetry = (TARGET_TELEMETRY * (displayProgress / 100))
    .toFixed(2)
    .padStart(10, '0');

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden pointer-events-auto select-none"
    >
      {/* Split Doors */}
      <div className="hud-door-top absolute top-0 left-0 w-full h-1/2 bg-black" />
      <div className="hud-door-bottom absolute bottom-0 left-0 w-full h-1/2 bg-black" />

      {/* Left-Oriented Sci-Fi HUD Stage */}
      <div className="hud-element relative z-10 flex items-center justify-start w-full pl-4 pr-4 sm:pl-8 sm:pr-6 md:pl-10 md:pr-6 lg:pl-14 lg:pr-8 xl:pl-16 xl:pr-10">
        <div className="flex items-center justify-start w-full">
          {/* LEFT SECTION: Vertical endcap + Telemetry box + Horizontal line */}
          <div className="relative flex items-center shrink-0">
            {/* Leftmost vertical line */}
            <div className="hud-left-vert origin-center w-[1.5px] h-14 sm:h-24 md:h-28 lg:h-32 bg-white" />

            {/* Horizontal line + floating telemetry readout */}
            <div className="relative flex items-center">
              {/* Telemetry Block positioned above/overlapping the horizontal line */}
              <div className="hud-telemetry absolute left-1.5 sm:left-2.5 bottom-0 translate-y-[3px] flex flex-col z-10 w-[86px] sm:w-[145px] md:w-[152px] lg:w-[185px] xl:w-[215px]">
                {/* Top label row */}
                <div className="flex items-baseline justify-between mb-[2px] px-0.5">
                  <span
                    className="text-[7px] sm:text-[10px] md:text-[11px] lg:text-[12.5px] xl:text-[13.5px] text-white/95 tracking-[0.04em] leading-none font-normal"
                    style={{ fontFamily: '"Michroma", sans-serif' }}
                  >
                    DYMG. 141
                  </span>
                  <span className="text-[6px] sm:text-[8.5px] md:text-[9px] lg:text-[10px] text-white/80 tracking-[0.05em] leading-none font-mono">
                    AC [ ]
                  </span>
                </div>

                {/* Translucent dark gray telemetry strip */}
                <div className="bg-white/[0.12] px-1 sm:px-1.5 py-[3px] sm:py-[4px] flex items-center justify-between gap-1 sm:gap-2">
                  <span className="text-[6px] sm:text-[9px] md:text-[9.5px] lg:text-[10.5px] xl:text-[11px] text-[#8c8c8c] font-mono tracking-tight tabular-nums leading-none">
                    {formattedTelemetry}
                  </span>

                  {/* Rectangular Progress Bar */}
                  <div className="w-6 sm:w-11 md:w-12 lg:w-[58px] xl:w-[64px] h-[7px] sm:h-[10px] md:h-[11px] lg:h-[12px] border border-white/75 bg-black/70 p-[1px] shrink-0">
                    <div
                      className="h-full bg-[#b5b5b5]"
                      style={{ width: `${displayProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Horizontal connector line */}
              <div className="hud-left-horiz origin-left h-[1.5px] w-[92px] sm:w-[165px] md:w-[170px] lg:w-[220px] xl:w-[270px] bg-white mr-1.5 sm:mr-3.5 md:mr-4 lg:mr-5" />
            </div>
          </div>

          {/* CENTER SECTION: Angled SVG spine + Vertical serial + Schematics */}
          <div className="relative shrink-0 flex items-center">
            <svg
              viewBox="0 0 112 260"
              className="w-[42px] h-[98px] sm:w-[76px] sm:h-[176px] md:w-[96px] md:h-[222px] lg:w-[116px] lg:h-[268px] xl:w-[132px] xl:h-[306px] overflow-visible"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Main angled spine */}
              <path
                ref={spinePathRef}
                d="M 54 12 L 54 40 L 20 74 L 20 186 L 54 220 L 54 248"
                stroke="#ffffff"
                strokeWidth="1.75"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />

              {/* Vertical serial number along left of spine */}
              <text
                x="11"
                y="130"
                transform="rotate(90 11 130)"
                textAnchor="middle"
                fill="#b8b8b8"
                fontSize="8.5"
                letterSpacing="1.6"
                className="hud-serial font-mono"
              >
                6804514·63039589
              </text>

              {/* Top Schematic Icon */}
              <g className="hud-schematic">
                <line x1="62" y1="16" x2="62" y2="38" stroke="#ffffff" strokeWidth="1.5" />
                <polygon
                  points="66,17 79,23 79,31 66,37"
                  stroke="#ffffff"
                  strokeWidth="1.4"
                  fill="none"
                />
                <rect
                  x="79"
                  y="23"
                  width="8"
                  height="8"
                  stroke="#ffffff"
                  strokeWidth="1.3"
                  fill="none"
                />
                {/* Upper branch */}
                <polyline
                  points="83,23 83,13 94,13"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  fill="none"
                />
                <rect
                  x="94"
                  y="9"
                  width="6"
                  height="8"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  fill="none"
                />
                {/* Lower branch */}
                <polyline
                  points="83,31 83,41 94,41"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  fill="none"
                />
                <rect
                  x="94"
                  y="37"
                  width="6"
                  height="8"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  fill="none"
                />
                <text
                  x="86"
                  y="29.5"
                  fill="#ffffff"
                  fontSize="6.5"
                  className="font-mono"
                >
                  AC [ ]
                </text>
              </g>

              {/* Bottom Schematic Icon */}
              <g className="hud-schematic">
                <line x1="68" y1="222" x2="68" y2="244" stroke="#ffffff" strokeWidth="1.4" />
                <polygon
                  points="72,223 81,233 72,243"
                  stroke="#ffffff"
                  strokeWidth="1.3"
                  fill="none"
                />
                <circle cx="83" cy="233" r="2.3" fill="#ffffff" />
              </g>
            </svg>
          </div>

          {/* RIGHT SECTION: Name + Main Title + Subtitle */}
          <div className="flex flex-col justify-center ml-0.5 sm:ml-2 md:ml-3 shrink-0">
            <span
              className="hud-name mb-1 sm:mb-2 md:mb-2.5 text-white/80 tracking-[0.2em] uppercase leading-none whitespace-nowrap"
              style={{
                fontFamily: '"Bruno Ace SC", "Michroma", sans-serif',
                fontSize: 'clamp(0.55rem, 1.35vw, 1.4rem)',
              }}
            >
              SUDIP PAN
            </span>
            <h1
              className="flex items-baseline font-normal tracking-[0.03em] leading-none uppercase"
              style={{
                fontFamily: '"Bruno Ace SC", "Michroma", sans-serif',
                fontSize: 'clamp(1.55rem, 6.2vw, 7.5rem)',
              }}
            >
              {PORTFOLIO_LETTERS.map((item, idx) => (
                <span key={idx} className={`hud-title-char inline-block ${item.colorClass}`}>
                  {item.char}
                </span>
              ))}
            </h1>
            <p
              className="hud-subtitle mt-1.5 sm:mt-3 md:mt-4 text-[#8c8c8c] tracking-[0.07em] uppercase leading-none whitespace-nowrap"
              style={{
                fontFamily: '"Bruno Ace SC", "Michroma", sans-serif',
                fontSize: 'clamp(0.45rem, 1.15vw, 1.2rem)',
              }}
            >
              EVERY FRAME TELLS A STORY. EVERY SYSTEM BRINGS IT TO LIFE
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
