import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import Magnetic from '../componnts/Magnetic.jsx';
import PdfModal from '../componnts/PdfModal.jsx';
import { sectionsList, sectionIcons, resumes } from '../constants';
import { lockPageScroll } from '../utils/scrollLock';

const createBounceScrollEasing = (startY, targetY, maxScroll) => {
  const delta = Math.abs(targetY - startY);
  if (delta < 4) return (t) => t;

  const movingDown = targetY > startY;
  const availableRoom = movingDown ? maxScroll - targetY : targetY;

  // When target sits at top/bottom scroll limit, apply a gentle edge-rebound settle bounce
  if (availableRoom < 18) {
    const reboundRatio = Math.min(0.055, Math.max(0.006, 20 / Math.max(300, delta)));
    return (t) => {
      const p = Math.min(1, Math.max(0, t));
      if (p <= 0.72) {
        const u = p / 0.72;
        return 1 - Math.pow(1 - u, 2.8);
      }
      const v = (p - 0.72) / 0.28;
      return 1 - reboundRatio * Math.sin(Math.PI * v);
    };
  }

  // Otherwise solve easeOutBack parameter c1 for a consistent, subtle ~24-44px overshoot bounce
  const desiredOvershootPx = Math.min(availableRoom - 2, Math.min(44, Math.max(24, delta * 0.032)));
  const desiredRatio = Math.min(0.14, desiredOvershootPx / delta);

  let lo = 0.4;
  let hi = 2.1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    const peakRatio = (4 * mid * mid * mid) / (27 * (mid + 1) * (mid + 1));
    if (peakRatio < desiredRatio) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const c1 = (lo + hi) * 0.5;
  const c3 = c1 + 1;

  return (t) => {
    const p = Math.min(1, Math.max(0, t));
    const x = p - 1;
    return 1 + c3 * x * x * x + c1 * x * x;
  };
};

const parseRgbLuminance = (colorStr) => {
  const match = colorStr?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return null;
  const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
  if (alpha < 0.25) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const isPointOverDarkBackground = (x, y, navNode) => {
  if (typeof document === 'undefined' || !document.elementsFromPoint) return false;
  const stack = document.elementsFromPoint(x, y);

  for (const el of stack) {
    if (navNode && navNode.contains(el)) continue;
    const style = window.getComputedStyle(el);

    const bgLum = parseRgbLuminance(style.backgroundColor);
    if (bgLum !== null) {
      return bgLum < 0.45;
    }

    if (style.backgroundImage && style.backgroundImage !== 'none') {
      const gradLum = parseRgbLuminance(style.backgroundImage);
      if (gradLum !== null) {
        return gradLum < 0.45;
      }
    }
  }

  return false;
};

const Navbar = ({ IsReady }) => {
  const [activeSection, setActiveSection] = useState('home');
  const [isCompact, setIsCompact] = useState(false);
  const [isOnDarkBg, setIsOnDarkBg] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isResumeMounted, setIsResumeMounted] = useState(false);
  const [previewPdf, setPreviewPdf] = useState(null);

  const navRootRef = useRef(null);
  const dockRef = useRef(null);
  const menuBtnRef = useRef(null);
  const resumeWrapRef = useRef(null);
  const resumeBtnRef = useRef(null);
  const resumeDropdownRef = useRef(null);
  const resumeBackdropRef = useRef(null);
  const resumePopupRef = useRef(null);
  const trackRef = useRef(null);
  const pillRef = useRef(null);
  const itemRefs = useRef({});
  const lastScrollYRef = useRef(0);
  const isCompactRef = useRef(isCompact);
  const isNavigatingRef = useRef(false);
  const navTimerRef = useRef(null);
  const navRafRef = useRef(null);
  const navTokenRef = useRef(0);
  const lenis = useLenis();

  useEffect(() => {
    isCompactRef.current = isCompact;
  }, [isCompact]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (navRafRef.current) cancelAnimationFrame(navRafRef.current);
    };
  }, []);

  const openResumeMenu = useCallback(() => {
    setIsResumeMounted(true);
    setIsResumeOpen(true);
  }, []);

  const closeResumeMenu = useCallback(() => {
    setIsResumeOpen(false);
  }, []);

  // Lock background page scroll while mobile Resume pop-up is open
  useEffect(() => {
    if (!isResumeMounted || window.innerWidth >= 768) return;
    return lockPageScroll(lenis);
  }, [isResumeMounted, lenis]);

  // Close resume dropdown / mobile popup on outside click or Escape key
  useEffect(() => {
    if (!isResumeOpen) return;

    const handlePointerDown = (e) => {
      const clickedButtonOrDropdown =
        resumeWrapRef.current && resumeWrapRef.current.contains(e.target);
      const clickedMobilePopup =
        resumePopupRef.current && resumePopupRef.current.contains(e.target);
      if (!clickedButtonOrDropdown && !clickedMobilePopup) {
        closeResumeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !previewPdf) {
        closeResumeMenu();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isResumeOpen, previewPdf, closeResumeMenu]);

  // Animate desktop dropdown & mobile popup springing directly out from (and back into) the Resume button
  useLayoutEffect(() => {
    if (!isResumeMounted) return;

    const dropdownEl = resumeDropdownRef.current;
    const popupEl = resumePopupRef.current;
    const backdropEl = resumeBackdropRef.current;
    const dropdownOrigin = isCompactRef.current ? '24px -10px' : 'calc(100% - 46px) -10px';

    let originDx = 0;
    let originDy = 180;
    const btnRect = resumeBtnRef.current?.getBoundingClientRect();
    if (btnRect && btnRect.width > 0) {
      originDx = btnRect.left + btnRect.width / 2 - window.innerWidth / 2;
      originDy = btnRect.top + btnRect.height / 2 - window.innerHeight / 2;
    }

    if (dropdownEl) gsap.killTweensOf(dropdownEl);
    if (popupEl) gsap.killTweensOf(popupEl);
    if (backdropEl) gsap.killTweensOf(backdropEl);

    if (isResumeOpen) {
      if (dropdownEl) {
        gsap.set(dropdownEl, { transformOrigin: dropdownOrigin });
        gsap.fromTo(
          dropdownEl,
          { opacity: 0, scale: 0.16, y: -12 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.36,
            ease: 'back.out(1.38)',
            clearProps: 'y',
          }
        );
      }

      if (backdropEl) {
        gsap.set(backdropEl, { willChange: 'opacity' });
        gsap.fromTo(
          backdropEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'willChange' }
        );
      }

      if (popupEl) {
        gsap.set(popupEl, { willChange: 'transform, opacity', force3D: true });
        gsap.fromTo(
          popupEl,
          { x: originDx, y: originDy, scale: 0.24, opacity: 0.35, force3D: true },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.34,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,willChange',
          }
        );
      }
    } else {
      const isDesktop = window.innerWidth >= 768;
      let completed = false;
      const done = () => {
        if (completed) return;
        completed = true;
        setIsResumeMounted(false);
      };

      if (isDesktop && dropdownEl) {
        gsap.set(dropdownEl, { transformOrigin: dropdownOrigin });
        gsap.to(dropdownEl, {
          opacity: 0,
          scale: 0.16,
          y: -10,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: done,
        });
      } else if (!isDesktop && popupEl) {
        if (backdropEl) {
          gsap.to(backdropEl, { opacity: 0, duration: 0.18, ease: 'power2.in' });
        }
        gsap.set(popupEl, { willChange: 'transform, opacity', force3D: true });
        gsap.to(popupEl, {
          x: originDx,
          y: originDy,
          scale: 0.24,
          opacity: 0,
          duration: 0.2,
          ease: 'power2.in',
          force3D: true,
          onComplete: done,
        });
      } else {
        done();
      }
    }
  }, [isResumeOpen, isResumeMounted]);

  // Move the glowing orange pill smoothly underneath the active page item
  const syncActivePill = useCallback((sectionId) => {
    const pill = pillRef.current;
    const track = trackRef.current;
    const targetEl = itemRefs.current[sectionId];
    if (!pill || !track || !targetEl) return;

    const trackRect = track.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    if (trackRect.width === 0 || targetRect.width === 0) return;

    const offsetLeft = targetRect.left - trackRect.left;
    pill.style.width = `${targetRect.width}px`;
    pill.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
    pill.style.opacity = '1';
  }, []);

  // Re-align sliding orange pill on activeSection, expand/collapse state, fonts ready, or resize
  useEffect(() => {
    if (isCompact) return;
    let cancelled = false;
    let rafId = null;
    const updatePosition = () => {
      if (cancelled) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => syncActivePill(activeSection));
    };

    updatePosition();
    const settleTimer = setTimeout(updatePosition, 260);
    const settleTimer2 = setTimeout(updatePosition, 540);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updatePosition);
    }

    const track = trackRef.current;
    let observer = null;
    if (track && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updatePosition);
      observer.observe(track);
    }

    window.addEventListener('resize', updatePosition);
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
      clearTimeout(settleTimer2);
      observer?.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, [activeSection, isCompact, IsReady, syncActivePill]);

  const sampleCornerDarkness = useCallback(() => {
    const isDesktop = window.innerWidth >= 768;
    const btnRect = menuBtnRef.current?.getBoundingClientRect();
    const probeX = btnRect && btnRect.width > 0 ? btnRect.left + btnRect.width / 2 : 38;
    const probeY =
      btnRect && btnRect.height > 0
        ? btnRect.top + btnRect.height / 2
        : isDesktop
          ? 38
          : window.innerHeight - 38;
    const nextDark = isPointOverDarkBackground(probeX, probeY, navRootRef.current);
    setIsOnDarkBg((prev) => (prev === nextDark ? prev : nextDark));
  }, []);

  // Scroll tracking coalesced via requestAnimationFrame to prevent forced reflow bursts
  useEffect(() => {
    let scrollRafId = null;

    const evaluateOnScroll = () => {
      scrollRafId = null;
      const currentY = window.scrollY;
      const lastY = lastScrollYRef.current;

      // Never collapse navbar or flicker intermediate tabs during navbar-initiated smooth scroll
      if (isNavigatingRef.current) {
        lastScrollYRef.current = currentY;
        setIsCompact(false);
        sampleCornerDarkness();
        return;
      }

      if (currentY <= 50) {
        setIsCompact(false);
        lastScrollYRef.current = currentY;
      } else if (currentY - lastY > 12 && currentY > 100) {
        setIsCompact(true);
        lastScrollYRef.current = currentY;
      } else if (lastY - currentY > 12) {
        setIsCompact(false);
        lastScrollYRef.current = currentY;
      }

      // Live section spy calibrated to viewport center + bottom clamp
      const nearBottom =
        window.innerHeight + currentY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const lastId = sectionsList[sectionsList.length - 1];
        setActiveSection((prev) => (prev === lastId ? prev : lastId));
      } else {
        const probeY = window.innerHeight * 0.42;
        let matched = sectionsList[0];

        for (const id of sectionsList) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom >= probeY) {
            matched = id;
            break;
          }
          if (rect.top <= probeY) {
            matched = id;
          }
        }
        setActiveSection((prev) => (prev === matched ? prev : matched));
      }

      sampleCornerDarkness();
    };

    const scheduleEvaluate = () => {
      if (scrollRafId !== null) return;
      scrollRafId = requestAnimationFrame(evaluateOnScroll);
    };

    evaluateOnScroll();
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    return () => {
      if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
    };
  }, [sampleCornerDarkness]);

  // Re-sample corner background luminance right after sliding between center and left corner
  useEffect(() => {
    const timer = setTimeout(sampleCornerDarkness, 520);
    return () => clearTimeout(timer);
  }, [isCompact, sampleCornerDarkness]);

  // Tapping the corner menu button opens the navbar
  const openNavbar = () => {
    lastScrollYRef.current = window.scrollY;
    setIsCompact(false);
  };

  // Navigating through a navbar link scrolls with a subtle bounce and keeps the navbar open
  const handleNavLinkClick = (section) => {
    const targetEl = document.getElementById(section);
    const startY = lenis ? lenis.scroll : window.scrollY;

    isNavigatingRef.current = true;
    lastScrollYRef.current = startY;
    setActiveSection(section);
    setIsCompact(false);

    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    if (navRafRef.current) cancelAnimationFrame(navRafRef.current);

    const token = ++navTokenRef.current;
    const finishNav = () => {
      if (navTokenRef.current !== token) return;
      isNavigatingRef.current = false;
      lastScrollYRef.current = window.scrollY;
    };

    if (!targetEl) {
      finishNav();
      return;
    }

    const maxScroll = lenis
      ? lenis.limit
      : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const rawTargetY = startY + targetEl.getBoundingClientRect().top;
    const targetY = Math.min(maxScroll, Math.max(0, rawTargetY));
    const delta = Math.abs(targetY - startY);

    if (delta < 4) {
      navTimerRef.current = setTimeout(finishNav, 120);
      return;
    }

    const durationSec = Math.min(1.05, Math.max(0.72, 0.62 + delta / 5500));
    const easing = createBounceScrollEasing(startY, targetY, maxScroll);

    if (lenis) {
      lenis.scrollTo(targetY, {
        duration: durationSec,
        easing,
        onComplete: finishNav,
      });
    } else {
      let startTime = null;
      const durationMs = durationSec * 1000;
      const step = (now) => {
        if (navTokenRef.current !== token) return;
        if (startTime === null) startTime = now;
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = easing(progress);
        window.scrollTo(0, startY + (targetY - startY) * eased);
        if (progress < 1) {
          navRafRef.current = requestAnimationFrame(step);
        } else {
          finishNav();
        }
      };
      navRafRef.current = requestAnimationFrame(step);
    }

    navTimerRef.current = setTimeout(finishNav, durationSec * 1000 + 140);
  };

  // Pre-hide inner dock before portal reveal
  useGSAP(() => {
    if (!dockRef.current) return;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    gsap.set(dockRef.current, { y: isDesktop ? -48 : 48, opacity: 0, scale: 0.94 });
  }, []);

  // Glide inner dock cleanly into place once page reveal completes
  useGSAP(() => {
    if (!IsReady || !dockRef.current) return;
    gsap.to(dockRef.current, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'transform',
      onComplete: () => syncActivePill(activeSection),
    });
  }, [IsReady]);

  // Menu button surface adapts dynamically: dark button on light background, white button on dark background
  const adaptiveMenuBtnClass = isOnDarkBg ? 'liquid-glass-btn' : 'liquid-glass-btn-dark';

  return (
    <>
      {/* Morphing Navigation + Resume Container */}
      <nav
        ref={navRootRef}
        aria-label="Primary navigation"
        style={{
          left: isCompact ? undefined : '50%',
          transform: isCompact ? 'translate3d(0, 0, 0)' : 'translate3d(-50%, 0, 0)',
        }}
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-auto md:top-4 lg:top-5 z-50 w-max max-w-[96vw] select-none pointer-events-none transition-[left,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCompact ? 'left-4 md:left-5 lg:left-6' : ''
          }`}
      >
        <div ref={dockRef} className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
          <div
            className={`relative flex items-center gap-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCompact
              ? 'p-0 border border-transparent bg-transparent shadow-none'
              : 'p-1.5 sm:p-2 border border-white/75 backdrop-blur-2xl backdrop-saturate-[1.85]'
              }`}
            style={
              isCompact
                ? undefined
                : {
                  background:
                    'linear-gradient(135deg, rgba(255, 255, 255, 0.64) 0%, rgba(255, 255, 255, 0.28) 52%, rgba(244, 242, 238, 0.56) 100%)',
                  boxShadow:
                    '0 18px 42px -10px rgba(17, 17, 17, 0.22), 0 4px 14px rgba(17, 17, 17, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.92), inset 0 -1px 2px rgba(17, 17, 17, 0.06)',
                }
            }
          >
            {/* Specular Top Liquid Glass Reflection Highlight (expanded dock) */}
            {!isCompact && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/95 to-transparent"
              />
            )}

            {/* Corner Menu Button: shown ONLY when navbar is closed; tapping it opens the navbar */}
            <div
              className={`grid transition-[grid-template-columns,grid-template-rows,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCompact
                ? 'grid-cols-[1fr] grid-rows-[1fr] opacity-100 scale-100 pointer-events-auto'
                : 'grid-cols-[0fr] grid-rows-[0fr] opacity-0 scale-75 pointer-events-none'
                }`}
            >
              <div className={`min-w-0 min-h-0 ${isCompact ? 'overflow-visible' : 'overflow-hidden'}`}>
                <Magnetic>
                  <button
                    ref={menuBtnRef}
                    type="button"
                    onClick={openNavbar}
                    tabIndex={isCompact ? 0 : -1}
                    aria-hidden={!isCompact}
                    aria-label="Open navigation bar"
                    title="Open navigation"
                    className={`${adaptiveMenuBtnClass} w-11 h-11 md:w-12 md:h-12 p-0 rounded-full flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                  >
                    <Icon
                      icon="lucide:layout-grid"
                      width="18"
                      height="18"
                      className="shrink-0"
                    />
                  </button>
                </Magnetic>
              </div>
            </div>

            {/* Collapsible Section Links Track */}
            <div
              onTransitionEnd={() => {
                if (!isCompact) syncActivePill(activeSection);
              }}
              className={`grid transition-[grid-template-columns,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCompact
                ? 'grid-cols-[0fr] opacity-0 scale-90 pointer-events-none'
                : 'grid-cols-[1fr] opacity-100 scale-100 pointer-events-auto'
                }`}
            >
              <div
                className={`min-w-0 flex items-center ${isCompact ? 'overflow-hidden' : 'overflow-visible'
                  }`}
              >
                {/* Section Pills Track + Moving Orange Indicator Pill */}
                <div ref={trackRef} className="relative flex items-center gap-1">
                  {/* Sliding Glossy Orange Liquid Pill behind active item */}
                  <div
                    ref={pillRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full opacity-0 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.32,1.28,0.52,1)]"
                    style={{
                      background: 'linear-gradient(180deg, #f97316 0%, #ea580c 100%)',
                      boxShadow:
                        '0 6px 18px rgba(234, 88, 12, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
                    }}
                  />

                  {sectionsList.map((section) => {
                    const isActive = activeSection === section;

                    return (
                      <div
                        key={section}
                        ref={(el) => {
                          if (el) itemRefs.current[section] = el;
                        }}
                        className="relative z-10 shrink-0"
                      >
                        <button
                          type="button"
                          aria-label={section}
                          title={section.toUpperCase()}
                          onClick={() => handleNavLinkClick(section)}
                          className={`relative w-9 h-9 sm:w-10 sm:h-10 md:w-auto md:h-9 lg:h-10 xl:h-11 px-0 md:px-2.5 lg:px-3.5 xl:px-4 rounded-full flex items-center justify-center cursor-pointer transition-colors duration-300 ${isActive
                            ? 'text-white'
                            : 'text-[#111111]/75 hover:text-[#111111]'
                            }`}
                          style={{ fontFamily: '"Michroma", sans-serif' }}
                        >
                          <Icon
                            icon={sectionIcons[section]}
                            width="18"
                            height="18"
                            className="md:hidden shrink-0"
                          />
                          <span className="hidden md:inline text-[9px] lg:text-[10px] xl:text-[11px] font-bold tracking-[0.08em] lg:tracking-[0.14em] xl:tracking-[0.16em] uppercase whitespace-nowrap">
                            {section}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Orange Liquid Glass Resume Trigger Beside Navbar + Desktop Dropdown */}
          <div ref={resumeWrapRef} className="relative shrink-0">
            <Magnetic>
              <button
                ref={resumeBtnRef}
                type="button"
                onClick={() => (isResumeOpen ? closeResumeMenu() : openResumeMenu())}
                aria-expanded={isResumeOpen}
                aria-haspopup="menu"
                aria-label="Open available resumes"
                title="Resumes"
                className={`liquid-glass-btn-accent rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isCompact
                  ? `w-11 h-11 md:w-12 md:h-12 p-0 gap-0 ${isResumeOpen ? 'ring-2 ring-orange-200/90' : ''
                  }`
                  : `w-[50px] h-[50px] sm:w-[58px] sm:h-[58px] md:w-auto md:h-[54px] lg:h-[58px] xl:h-[62px] px-0 md:px-3.5 lg:px-4 xl:px-5 gap-0 md:gap-1.5 lg:gap-2 ${isResumeOpen ? 'ring-2 ring-orange-200/90' : ''
                  }`
                  }`}
                style={{ fontFamily: '"Michroma", sans-serif' }}
              >
                <Icon
                  icon="lucide:file-text"
                  width={isCompact ? '18' : '16'}
                  height={isCompact ? '18' : '16'}
                  className="shrink-0 text-white"
                />
                {!isCompact && (
                  <>
                    <span className="hidden md:inline text-[9px] lg:text-[10px] xl:text-[11px] font-bold tracking-[0.08em] lg:tracking-[0.14em] uppercase whitespace-nowrap text-white">
                      RESUME
                    </span>
                    <Icon
                      icon="lucide:chevron-down"
                      width="14"
                      height="14"
                      className={`hidden md:inline shrink-0 text-white/90 transition-transform duration-300 ${isResumeOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </>
                )}
              </button>
            </Magnetic>

            {/* Desktop Dropdown Menu (md+) */}
            {isResumeMounted && (
              <div
                ref={resumeDropdownRef}
                role="menu"
                aria-label="Available Resumes"
                aria-hidden={!isResumeOpen}
                className={`hidden md:block absolute top-full mt-2.5 w-64 rounded-2xl p-2 border border-white/80 backdrop-blur-2xl backdrop-saturate-[1.85] z-50 ${isCompact ? 'left-0' : 'right-0'
                  } ${isResumeOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{
                  background:
                    'linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(247, 245, 242, 0.76) 55%, rgba(255, 255, 255, 0.84) 100%)',
                  boxShadow:
                    '0 22px 48px -12px rgba(17, 17, 17, 0.24), 0 6px 18px rgba(17, 17, 17, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.96)',
                  fontFamily: '"Michroma", sans-serif',
                }}
              >
                <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-[#111111]/10 mb-1.5">
                  <span className="text-[8.5px] font-bold tracking-[0.2em] uppercase text-[#111111]/55">
                    SELECT RESUME
                  </span>
                  <span className="text-[8px] font-mono text-orange-600 font-bold">
                    {resumes.length} FILES
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  {resumes.map((resume) => (
                    <div
                      key={resume.id}
                      className="flex items-center gap-1 rounded-xl p-1 hover:bg-white/75 transition-colors group"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={isResumeOpen ? 0 : -1}
                        onClick={() => {
                          closeResumeMenu();
                          setPreviewPdf(resume.path);
                        }}
                        className="flex-1 flex items-center gap-2.5 px-2 py-2 rounded-lg text-left cursor-pointer min-w-0"
                      >
                        <span className="w-7 h-7 rounded-lg bg-orange-500/12 text-orange-600 group-hover:bg-orange-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <Icon icon="lucide:file-text" width="14" height="14" />
                        </span>
                        <span className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#111111] truncate">
                          {resume.label}
                        </span>
                      </button>

                      <a
                        href={resume.path}
                        download
                        tabIndex={isResumeOpen ? 0 : -1}
                        onClick={(e) => e.stopPropagation()}
                        title={`Download ${resume.label}`}
                        aria-label={`Download ${resume.label}`}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#111111]/55 hover:text-orange-600 hover:bg-white/80 shrink-0 transition-colors"
                      >
                        <Icon icon="lucide:download" width="13" height="13" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Resume Pop-up Modal (< md) */}
      {isResumeMounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={resumeBackdropRef}
            data-lenis-prevent
            className={`md:hidden fixed inset-0 z-[10040] flex items-center justify-center bg-black/62 p-4 ${isResumeOpen ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            onClick={closeResumeMenu}
            role="dialog"
            aria-modal="true"
            aria-label="Available Resumes"
          >
            <div
              ref={resumePopupRef}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="scroll-container overscroll-contain w-[min(92vw,360px)] max-h-[85vh] overflow-y-auto rounded-3xl p-5 border border-white/80 bg-[#f6f4f0] relative"
              style={{
                boxShadow:
                  '0 28px 60px -12px rgba(17, 17, 17, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.98)',
                fontFamily: '"Michroma", sans-serif',
              }}
            >
              {/* Specular Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white to-transparent"
              />

              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#111111]/10">
                <div>
                  <p className="text-[8.5px] font-bold tracking-[0.22em] uppercase text-orange-600 mb-0.5">
                    DOCUMENTS
                  </p>
                  <h2 className="text-sm font-black tracking-[0.12em] uppercase text-[#111111]">
                    AVAILABLE RESUMES
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeResumeMenu}
                  aria-label="Close resume pop-up"
                  className="liquid-glass-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 shrink-0"
                >
                  <Icon icon="lucide:x" width="16" height="16" />
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {resumes.map((resume) => (
                  <div
                    key={resume.id}
                    className="liquid-glass-btn rounded-2xl p-2 flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        closeResumeMenu();
                        setPreviewPdf(resume.path);
                      }}
                      className="flex-1 flex items-center gap-3 px-2 py-2 text-left cursor-pointer min-w-0 active:scale-[0.99]"
                    >
                      <span className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(234,88,12,0.35)]">
                        <Icon icon="lucide:file-text" width="17" height="17" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#111111] truncate">
                          {resume.label}
                        </p>
                        <p className="text-[8.5px] tracking-[0.14em] uppercase text-[#111111]/55 mt-0.5">
                          TAP TO PREVIEW
                        </p>
                      </div>
                    </button>

                    <a
                      href={resume.path}
                      download
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Download ${resume.label}`}
                      title={`Download ${resume.label}`}
                      className="w-9 h-9 rounded-xl bg-[#111111]/5 hover:bg-orange-500 hover:text-white text-[#111111]/75 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <Icon icon="lucide:download" width="16" height="16" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Resume PDF Preview Modal */}
      <PdfModal pdfUrl={previewPdf} onClose={() => setPreviewPdf(null)} />
    </>
  );
};

export default Navbar;
