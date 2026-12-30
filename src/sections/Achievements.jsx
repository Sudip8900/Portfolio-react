import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { achievementsData } from '../constants';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Icon } from '@iconify/react';
import {
  computeBentoLayout,
  BENTO_COL_SPAN,
  BENTO_ROW_SPAN,
  animateBentoModalOpen,
  animateBentoModalClose,
} from '../utils/bentoLayout';
import { lockPageScroll } from '../utils/scrollLock';

gsap.registerPlugin(ScrollTrigger);

const Achievements = () => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const lineRef = useRef(null);
  const [activeId, setActiveId] = useState(achievementsData[0]?.id ?? null);
  const [previewItem, setPreviewItem] = useState(null);
  const modalOriginRectRef = useRef(null);
  const modalBackdropRef = useRef(null);
  const modalCardRef = useRef(null);
  const isClosingModalRef = useRef(false);
  const lenis = useLenis();

  const { rows, cells } = useMemo(
    () => computeBentoLayout(achievementsData, 'wide'),
    []
  );

  const openAchievementModal = (item, cardEl) => {
    isClosingModalRef.current = false;
    modalOriginRectRef.current = cardEl ? cardEl.getBoundingClientRect() : null;
    setActiveId(item.id);
    setPreviewItem(item);
  };

  const closeAchievementModal = () => {
    if (!previewItem || isClosingModalRef.current) return;
    isClosingModalRef.current = true;
    animateBentoModalClose(
      modalBackdropRef.current,
      modalCardRef.current,
      modalOriginRectRef.current,
      () => {
        isClosingModalRef.current = false;
        setPreviewItem(null);
      }
    );
  };

  // Animate Bento certificate card expanding forward to the front
  useLayoutEffect(() => {
    if (!previewItem) return;
    animateBentoModalOpen(
      modalBackdropRef.current,
      modalCardRef.current,
      modalOriginRectRef.current
    );
  }, [previewItem]);

  // Lock background page scroll (including Lenis) and close certificate lightbox on Escape
  useEffect(() => {
    if (!previewItem) return;
    const unlockScroll = lockPageScroll(lenis);

    const onKeyDown = (e) => {
      if (e.key !== 'Escape' || isClosingModalRef.current) return;
      isClosingModalRef.current = true;
      animateBentoModalClose(
        modalBackdropRef.current,
        modalCardRef.current,
        modalOriginRectRef.current,
        () => {
          isClosingModalRef.current = false;
          setPreviewItem(null);
        }
      );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
    };
  }, [previewItem, lenis]);

  useGSAP(
    () => {
      if (headingRef.current) {
        const headerBlock = headingRef.current.querySelector('.header-block');
        const headerChars = headingRef.current.querySelectorAll('.header-char');
        const headerTl = gsap.timeline({
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 85%',
          },
        });

        if (headerBlock) {
          headerTl.from(headerBlock, {
            duration: 0.5,
            scaleX: 0,
            opacity: 0,
            delay: 0.2,
            transformOrigin: 'left center',
            ease: 'power2.out',
          });
        }
        if (headerChars.length) {
          headerTl.from(
            headerChars,
            {
              duration: 0.6,
              opacity: 0,
              y: 30,
              rotateX: -90,
              stagger: 0.03,
              ease: 'back.out(1.7)',
            },
            '-=0.2'
          );
        }
        if (lineRef.current) {
          headerTl.from(
            lineRef.current,
            {
              duration: 0.8,
              scaleX: 0,
              transformOrigin: 'left center',
              ease: 'power3.out',
            },
            '-=0.4'
          );
        }
      }

      const watermarks = gsap.utils.toArray('.achievements-watermark');
      if (watermarks.length) {
        gsap.fromTo(
          watermarks,
          { xPercent: 8 },
          {
            xPercent: -8,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      const bentoTiles = gsap.utils.toArray('.gsap-ach-bento-tile');
      if (bentoTiles.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          bentoTiles,
          { opacity: 0, y: 18, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: '.ach-bento-shell',
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="min-h-screen lg:h-screen pt-16 lg:pt-20 pb-8 px-4 sm:px-8 md:px-10 lg:px-14 w-full bg-[#efeeea] text-[#111111] relative z-10 font-sans border-t border-[#d5d2c4] overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Background Light Text Watermark */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="achievements-watermark absolute right-0 top-10 select-none text-[16vw] font-black uppercase leading-none text-[#111111]/[0.02] tracking-tighter font-sans">
          ACHIEVEMENTS
        </div>
      </div>

      {/* Faint Architectural Background Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#11111108_1px,transparent_1px),linear-gradient(to_bottom,#11111108_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="w-full h-full flex flex-col justify-between relative z-10 gap-4">
        {/* 1. Standard Section Header */}
        <div
          ref={headingRef}
          className="flex items-center gap-2 sm:gap-4 select-none w-full max-w-full overflow-hidden shrink-0"
          style={{ perspective: '1000px' }}
        >
          <div className="header-block w-8 sm:w-12 h-1.5 sm:h-2 bg-orange-600 shrink-0" />
          <h1 className="text-xs xs:text-sm sm:text-2xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wider sm:tracking-widest overflow-hidden flex flex-nowrap whitespace-nowrap py-1 shrink-0 font-sans">
            {'[ SYS.HONORS_&_ACHIEVEMENTS ]'.split('').map((char, index) => (
              <span key={index} className="header-char inline-block origin-bottom text-[#111111]">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h1>
          <div ref={lineRef} className="flex-1 min-w-[12px] h-[1px] bg-[#cfccb8]" />
        </div>

        {/* 2. Full-Box Auto-Sized Liquid Glass Bento Container (Matches About Bento Box) */}
        <div className="ach-bento-shell relative flex-1 min-h-0 w-full rounded-2xl border border-[#cfccb8]/80 bg-[#111111]/[0.02] p-2.5 sm:p-3.5 overflow-hidden">
          {/* Subtle 16px architectural grid watermark */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(17,17,17,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.025)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          <div
            className="relative z-10 w-full h-full grid grid-cols-1 lg:grid-cols-6 lg:grid-flow-dense lg:[grid-template-rows:repeat(var(--bento-rows),minmax(0,1fr))] gap-2.5 sm:gap-3"
            style={{ '--bento-rows': rows }}
          >
            {cells.map(({ item, colSpan, rowSpan }, idx) => {
              const isTallCard = rowSpan >= 2;
              const isActive = activeId === item.id;

              return (
                <button
                  key={item.id || idx}
                  type="button"
                  onMouseEnter={() => setActiveId(item.id)}
                  onClick={(e) => openAchievementModal(item, e.currentTarget)}
                  className={`gsap-ach-bento-tile group rounded-xl p-4 sm:p-5 flex text-left cursor-pointer active:scale-[0.99] overflow-hidden gap-4 ${
                    isTallCard
                      ? 'flex-col justify-between min-h-[380px] lg:min-h-0'
                      : 'flex-col sm:flex-row lg:flex-row items-stretch justify-between min-h-[240px] lg:min-h-0'
                  } ${BENTO_COL_SPAN[colSpan] || 'lg:col-span-3'} ${
                    BENTO_ROW_SPAN[rowSpan] || 'lg:row-span-1'
                  } ${isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'}`}
                  style={{ fontFamily: '"Michroma", sans-serif' }}
                >
                  {/* Certificate Image Window */}
                  <div
                    className={`relative rounded-lg overflow-hidden border shrink-0 bg-[#111111]/90 ${
                      isActive ? 'border-white/40' : 'border-[#111111]/15'
                    } ${
                      isTallCard
                        ? 'w-full flex-1 min-h-[180px]'
                        : 'w-full sm:w-[44%] lg:w-[45%] h-[160px] sm:h-auto'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover transition-all duration-500 ${
                        isActive
                          ? 'grayscale-0 contrast-105 scale-[1.02] opacity-100'
                          : 'grayscale contrast-115 opacity-90 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100'
                      }`}
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 font-mono text-[9px] tracking-[0.18em] font-bold px-2 py-0.5 rounded-full backdrop-blur-md ${
                        isActive
                          ? 'bg-[#111111]/75 text-white border border-white/25'
                          : 'bg-[#f4f2ee]/85 text-[#111111] border border-[#111111]/15'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Text Details & Tags */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`font-mono text-[9px] tracking-[0.18em] uppercase font-bold ${
                            isActive ? 'text-white/85' : 'text-orange-600'
                          }`}
                        >
                          ICICET // 2026
                        </span>
                        <Icon
                          icon="carbon:launch"
                          width="14"
                          height="14"
                          className={`shrink-0 opacity-65 group-hover:opacity-100 transition-opacity ${
                            isActive ? 'text-white' : 'text-[#111111]'
                          }`}
                        />
                      </div>

                      <h3
                        className={`font-black uppercase tracking-tight leading-snug ${
                          isTallCard
                            ? 'text-base sm:text-lg lg:text-xl mb-2'
                            : 'text-sm sm:text-base mb-1.5 line-clamp-2'
                        } ${isActive ? 'text-white' : 'text-[#111111]'}`}
                      >
                        {item.title}
                      </h3>

                      {item.description && (
                        <p
                          className={`font-sans leading-relaxed ${
                            isTallCard
                              ? 'text-xs sm:text-sm line-clamp-4'
                              : 'text-[11px] sm:text-xs line-clamp-3'
                          } ${isActive ? 'text-white/90' : 'text-neutral-600'}`}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Tag Chips */}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-current/15 mt-auto">
                        {item.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-mono font-bold tracking-wider uppercase border ${
                              isActive
                                ? 'border-white/35 bg-white/15 text-white'
                                : 'border-[#111111]/12 bg-white/55 text-[#111111]/80'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Certificate Preview Modal (Topmost Layer, Scrolls Independently) */}
      {previewItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={modalBackdropRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={previewItem.title}
            onClick={closeAchievementModal}
            className="fixed inset-0 z-[10050] bg-black/78 md:bg-black/68 md:backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <div
              ref={modalCardRef}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="scroll-container overscroll-contain relative max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-white/25 bg-[#121214]/96 md:bg-[#121214]/90 md:backdrop-blur-xl p-4 sm:p-5 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-orange-500 uppercase font-bold block">
                    {previewItem.yearEvent || 'ICICET // 2026'}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider truncate mt-0.5">
                    {previewItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeAchievementModal}
                  className="liquid-glass-btn-dark rounded-full px-4 py-1.5 text-xs font-mono font-bold tracking-widest uppercase cursor-pointer shrink-0 active:scale-95"
                >
                  CLOSE [ × ]
                </button>
              </div>

              <div className="w-full max-h-[72vh] rounded-xl overflow-hidden border border-white/15 bg-black flex items-center justify-center">
                <img
                  src={previewItem.image}
                  alt={previewItem.title}
                  className="w-full h-full max-h-[72vh] object-contain"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default Achievements;
