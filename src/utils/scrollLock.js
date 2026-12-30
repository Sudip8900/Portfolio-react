let activeLocks = 0;

/**
 * Ref-counted page scroll lock that pauses Lenis and disables document scrolling
 * while any modal or pop-up is open, leaving inner modal scroll containers active.
 */
export function lockPageScroll(lenis) {
  activeLocks += 1;
  if (activeLocks === 1) {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    lenis?.stop();
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);
    if (activeLocks === 0) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenis?.start();
    }
  };
}
