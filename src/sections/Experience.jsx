import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { experience, resumes } from '../constants';
import { Icon } from '@iconify/react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PdfModal from '../componnts/PdfModal.jsx';
import {
  computeBentoLayout,
  BENTO_COL_SPAN,
  BENTO_ROW_SPAN,
  animateBentoModalOpen,
  animateBentoModalClose,
} from '../utils/bentoLayout';
import { lockPageScroll } from '../utils/scrollLock';

gsap.registerPlugin(ScrollTrigger);

// Parse start date from duration string (e.g. "17th Aug 2026 - 14th Sep 2026") so newest entries always sit on top
const parseExperienceTimestamp = (exp) => {
  const durationStart = (exp.duration || '').split('-')[0].trim();
  const cleaned = durationStart.replace(/(\d+)(st|nd|rd|th)\b/gi, '$1');
  const parsed = Date.parse(cleaned);
  if (!Number.isNaN(parsed)) return parsed;
  return new Date(exp.year || 2022, 0, 1).getTime();
};

const Experience = () => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const lineRef = useRef(null);

  const sortedExperience = useMemo(() => {
    return experience
      .map((item, idx) => ({ item, idx, ts: parseExperienceTimestamp(item) }))
      .sort((a, b) => {
        const yearDiff = (b.item.year || 0) - (a.item.year || 0);
        if (yearDiff !== 0) return yearDiff;
        if (b.ts !== a.ts) return b.ts - a.ts;
        return a.idx - b.idx;
      })
      .map((entry) => entry.item);
  }, []);

  const featuredTopExperience = sortedExperience[0] || null;
  const restExperiences = useMemo(() => sortedExperience.slice(1), [sortedExperience]);
  const { cells: restCells } = useMemo(
    () => computeBentoLayout(restExperiences, 'wide'),
    [restExperiences]
  );

  const [activeId, setActiveId] = useState(null);
  const [selectedExp, setSelectedExp] = useState(null);
  const [previewPdf, setPreviewPdf] = useState(null);
  const modalOriginRectRef = useRef(null);
  const modalBackdropRef = useRef(null);
  const modalCardRef = useRef(null);
  const isClosingModalRef = useRef(false);
  const lenis = useLenis();

  const openExperienceModal = (exp, cardEl) => {
    isClosingModalRef.current = false;
    modalOriginRectRef.current = cardEl ? cardEl.getBoundingClientRect() : null;
    setActiveId(exp.id);
    setSelectedExp(exp);
  };

  const closeExperienceModal = () => {
    if (!selectedExp || isClosingModalRef.current) return;
    isClosingModalRef.current = true;
    animateBentoModalClose(
      modalBackdropRef.current,
      modalCardRef.current,
      modalOriginRectRef.current,
      () => {
        isClosingModalRef.current = false;
        setSelectedExp(null);
      }
    );
  };

  // Animate Bento card expanding forward into the centered modal
  useLayoutEffect(() => {
    if (!selectedExp) return;
    animateBentoModalOpen(
      modalBackdropRef.current,
      modalCardRef.current,
      modalOriginRectRef.current
    );
  }, [selectedExp]);

  // Lock background page scroll (including Lenis) and support Escape key while modal is open
  useEffect(() => {
    if (!selectedExp) return;
    const unlockScroll = lockPageScroll(lenis);

    const onKeyDown = (e) => {
      if (e.key !== 'Escape' || previewPdf || isClosingModalRef.current) return;
      isClosingModalRef.current = true;
      animateBentoModalClose(
        modalBackdropRef.current,
        modalCardRef.current,
        modalOriginRectRef.current,
        () => {
          isClosingModalRef.current = false;
          setSelectedExp(null);
        }
      );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
    };
  }, [selectedExp, previewPdf, lenis]);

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

      const watermarks = gsap.utils.toArray('.experience-watermark');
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

      const tiles = gsap.utils.toArray('.gsap-exp-bento-tile');
      if (tiles.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          tiles,
          { opacity: 0, y: 20, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: '.exp-bento-shell',
              start: 'top 84%',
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
      id="experience"
      ref={sectionRef}
      className="min-h-screen pt-20 pb-20 px-4 sm:px-8 md:px-10 lg:px-14 w-full bg-[#eae8e4] text-[#111111] relative z-10 font-sans border-t border-[#d5d2c4] overflow-hidden select-none"
    >
      {/* Background Light Text Watermark */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="experience-watermark absolute right-0 top-10 select-none text-[16vw] font-black uppercase leading-none text-[#111111]/[0.02] tracking-tighter font-sans">
          EXPERIENCE
        </div>
      </div>

      {/* Faint Architectural Background Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#11111108_1px,transparent_1px),linear-gradient(to_bottom,#11111108_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="w-full flex flex-col relative z-10 gap-5">
        {/* 1. Standard Section Header */}
        <div
          ref={headingRef}
          className="flex items-center gap-2 sm:gap-4 select-none w-full max-w-full overflow-hidden shrink-0"
          style={{ perspective: '1000px' }}
        >
          <div className="header-block w-8 sm:w-12 h-1.5 sm:h-2 bg-orange-600 shrink-0" />
          <h1 className="text-xs xs:text-sm sm:text-2xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wider sm:tracking-widest overflow-hidden flex flex-nowrap whitespace-nowrap py-1 shrink-0 font-sans">
            {'[ SYS.EXPERIENCE_LOGS ]'.split('').map((char, index) => (
              <span key={index} className="header-char inline-block origin-bottom text-[#111111]">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h1>
          <div ref={lineRef} className="flex-1 min-w-[12px] h-[1px] bg-[#cfccb8]" />
        </div>

        {/* 2. Unified Liquid Glass Bento Box Grid (Orange CV Box on Top-Left + Experience Cards) */}
        <div className="exp-bento-shell relative w-full rounded-2xl border border-[#cfccb8]/80 bg-[#111111]/[0.02] p-2.5 sm:p-3.5 overflow-hidden">
          {/* Subtle 16px architectural grid watermark */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(17,17,17,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(17,17,17,0.025)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

          <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 lg:grid-flow-dense gap-2.5 sm:gap-3">
            {/* Compact Top-Left Orange CV Bento Box */}
            <div
              className="gsap-exp-bento-tile liquid-glass-btn-accent group relative rounded-xl p-4 sm:p-5 lg:col-span-2 lg:row-span-1 flex flex-col justify-between overflow-hidden gap-4"
              style={{ fontFamily: '"Michroma", sans-serif' }}
            >
              {/* Giant Subtle Corner Icon Watermark */}
              <Icon
                icon="lucide:file-text"
                width="140"
                height="140"
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.14] text-white transition-transform duration-500 group-hover:scale-105"
              />

              {/* Top: Large "CV" Heading Taking ~75% Box Width */}
              <div className="relative z-10 w-full flex items-start justify-between gap-2 shrink-0">
                <svg
                  viewBox="0 0 88 42"
                  className="w-[75%] h-auto overflow-visible"
                  role="heading"
                  aria-level={2}
                  aria-label="CV"
                >
                  <text
                    x="0"
                    y="36"
                    fill="#ffffff"
                    fontSize="42"
                    fontWeight="900"
                    letterSpacing="-1"
                    style={{ fontFamily: '"Michroma", sans-serif' }}
                  >
                    CV
                  </text>
                </svg>

                <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-white/20 text-white border border-white/35">
                  <Icon icon="lucide:file-text" width="18" height="18" />
                </span>
              </div>

              {/* Stacked Resumes List (Top-to-Bottom) */}
              <div className="relative z-10 flex flex-col gap-2 mt-auto">
                {resumes.map((resume) => (
                  <div
                    key={resume.id}
                    className="rounded-xl p-1.5 flex items-center gap-1.5 bg-white/18 border border-white/35 backdrop-blur-md hover:bg-white/28 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewPdf(resume.path)}
                      className="flex-1 flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left cursor-pointer min-w-0 active:scale-[0.98]"
                    >
                      <span className="w-7 h-7 rounded-lg bg-white text-orange-600 flex items-center justify-center shrink-0">
                        <Icon icon="carbon:document-view" width="15" height="15" />
                      </span>
                      <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-white truncate">
                        {resume.label}
                      </span>
                    </button>

                    <a
                      href={resume.path}
                      download
                      title={`Download ${resume.label}`}
                      aria-label={`Download ${resume.label}`}
                      className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white text-white hover:text-orange-600 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Icon icon="lucide:download" width="14" height="14" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Newest Experience Card Beside CV (col-span-4) + Remaining Bento Cells */}
            {[
              ...(featuredTopExperience
                ? [{ item: featuredTopExperience, colSpan: 4, rowSpan: 1 }]
                : []),
              ...restCells,
            ].map(({ item: exp, colSpan, rowSpan }, idx) => {
              const isActive = activeId === exp.id;
              const isFeaturedWide = colSpan >= 4;
              const hasImage = Boolean(exp.image || exp.imageMain);
              const imageSrc = exp.image || exp.imageMain;

              return (
                <button
                  key={exp.id || idx}
                  type="button"
                  onMouseEnter={() => setActiveId(exp.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={(e) => openExperienceModal(exp, e.currentTarget)}
                  className={`gsap-exp-bento-tile group rounded-xl p-4 sm:p-5 flex flex-col text-left cursor-pointer active:scale-[0.99] overflow-hidden gap-3.5 ${
                    BENTO_COL_SPAN[colSpan] || 'lg:col-span-2'
                  } ${BENTO_ROW_SPAN[rowSpan] || 'lg:row-span-1'} ${
                    isActive ? 'liquid-glass-btn-accent' : 'liquid-glass-btn'
                  }`}
                  style={{ fontFamily: '"Michroma", sans-serif' }}
                >
                  {/* 1. Top Visual / Image */}
                  <div
                    className={`relative w-full rounded-lg overflow-hidden border shrink-0 bg-[#111111]/90 ${
                      isFeaturedWide ? 'h-48 sm:h-56 lg:h-60' : 'h-40 sm:h-44 lg:h-48'
                    } ${isActive ? 'border-white/40' : 'border-[#111111]/15'}`}
                  >
                    {hasImage ? (
                      <img
                        src={imageSrc}
                        alt={`${exp.role} at ${exp.company}`}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-cover transition-all duration-500 ${
                          isActive
                            ? 'grayscale-0 contrast-105 scale-[1.02] opacity-100'
                            : 'grayscale contrast-115 opacity-90 group-hover:grayscale-0 group-hover:scale-105 group-hover:opacity-100'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#14161a] p-4 gap-2">
                        <Icon
                          icon={exp.icon || 'mdi:briefcase-outline'}
                          width="48"
                          height="48"
                          className="group-hover:scale-110 transition-transform duration-300"
                        />
                        <span className="font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase font-bold">
                          {exp.company}
                        </span>
                      </div>
                    )}

                    {/* Index & Year Corner Pill */}
                    <span
                      className={`absolute top-2.5 left-2.5 font-mono text-[9px] tracking-[0.18em] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md ${
                        isActive
                          ? 'bg-[#111111]/75 text-white border border-white/25'
                          : 'bg-[#f4f2ee]/88 text-[#111111] border border-[#111111]/15'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')} // {exp.year}
                    </span>

                    <span
                      className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full backdrop-blur-md flex items-center justify-center transition-opacity opacity-75 group-hover:opacity-100 ${
                        isActive
                          ? 'bg-white/20 text-white border border-white/30'
                          : 'bg-[#f4f2ee]/85 text-[#111111] border border-[#111111]/15'
                      }`}
                    >
                      <Icon icon="carbon:launch" width="13" height="13" />
                    </span>
                  </div>

                  {/* 2. Title & Date Under Image */}
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <h3
                      className={`font-black uppercase tracking-tight leading-snug ${
                        isFeaturedWide ? 'text-base sm:text-lg lg:text-xl' : 'text-sm sm:text-base'
                      } ${isActive ? 'text-white' : 'text-[#111111]'}`}
                    >
                      {exp.role}
                    </h3>

                    <span
                      className={`font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] ${
                        isActive ? 'text-white/90' : 'text-orange-600'
                      }`}
                    >
                      {exp.company}
                    </span>

                    <div
                      className={`font-mono uppercase tracking-wide font-black leading-snug ${
                        isFeaturedWide
                          ? 'text-sm sm:text-base lg:text-[17px]'
                          : 'text-xs sm:text-sm lg:text-[15px]'
                      } ${isActive ? 'text-white' : 'text-[#111111]'}`}
                    >
                      {exp.duration}
                    </div>
                  </div>

                  {/* 3. Description Under Title & Date */}
                  {exp.description && (
                    <p
                      className={`font-sans text-xs sm:text-[13px] leading-relaxed flex-1 ${
                        isFeaturedWide ? 'line-clamp-3' : 'line-clamp-4'
                      } ${isActive ? 'text-white/90' : 'text-neutral-600'}`}
                    >
                      {exp.description}
                    </p>
                  )}

                  {/* Subtle Footer Tags */}
                  {exp.tags && exp.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-current/15 mt-auto">
                      {exp.tags.slice(0, 4).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-mono font-bold tracking-wider uppercase border ${
                            isActive
                              ? 'border-white/35 bg-white/15 text-white'
                              : 'border-[#111111]/12 bg-white/60 text-[#111111]/80'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Experience Details Pop-up Modal (Topmost Layer, Scrolls Independently) */}
      {selectedExp &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={modalBackdropRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={selectedExp.role}
            onClick={closeExperienceModal}
            className="fixed inset-0 z-[10050] bg-black/75 md:bg-black/65 md:backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <div
              ref={modalCardRef}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="scroll-container overscroll-contain relative max-w-3xl w-full max-h-[88vh] overflow-y-auto rounded-2xl border border-white/25 bg-[#121214]/96 md:bg-[#121214]/92 md:backdrop-blur-xl p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-[#eae8e4]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-orange-500 uppercase font-bold block">
                    {selectedExp.company}
                  </span>
                  <h2 className="text-lg sm:text-2xl font-black text-white uppercase tracking-tight mt-1">
                    {selectedExp.role}
                  </h2>
                  <p className="font-mono text-xs sm:text-base font-black text-white/95 uppercase tracking-wide mt-1">
                    {selectedExp.duration}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeExperienceModal}
                  className="liquid-glass-btn-dark rounded-full px-4 py-1.5 text-xs font-mono font-bold tracking-widest uppercase cursor-pointer shrink-0 active:scale-95"
                >
                  CLOSE [ × ]
                </button>
              </div>

              {(selectedExp.image || selectedExp.imageMain) && (
                <div className="w-full h-52 sm:h-64 rounded-xl overflow-hidden border border-white/15 bg-black shrink-0">
                  <img
                    src={selectedExp.image || selectedExp.imageMain}
                    alt={selectedExp.role}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {selectedExp.description && (
                <p className="font-sans text-xs sm:text-sm leading-relaxed text-neutral-300 border-l-2 border-orange-500 pl-3.5">
                  {selectedExp.description}
                </p>
              )}

              {selectedExp.bullets && selectedExp.bullets.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-orange-500 uppercase font-bold block">
                    // KEY CONTRIBUTIONS
                  </span>
                  {selectedExp.bullets.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-neutral-200 leading-relaxed">
                      <span className="text-orange-500 font-bold shrink-0">▸</span>
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedExp.tags && selectedExp.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                  {selectedExp.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-full font-mono text-[9px] sm:text-[10px] uppercase tracking-wider border border-white/20 bg-white/10 text-white/90 font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Resume Preview Modal */}
      <PdfModal pdfUrl={previewPdf} onClose={() => setPreviewPdf(null)} />
    </section>
  );
};

export default Experience;
