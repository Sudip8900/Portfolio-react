import gsap from 'gsap';

/**
 * Computes a gap-free 6-column Bento layout covering 100% of the container width and height
 * for any item count. Supports 'compact' (tall sidebar) and 'wide' (full-section) proportions.
 */
export function computeBentoLayout(items = [], variant = 'compact') {
  const n = items.length;
  if (n === 0) return { rows: 1, cells: [] };

  if (n === 1) {
    return { rows: 1, cells: [{ item: items[0], colSpan: 6, rowSpan: 1 }] };
  }

  if (n === 2) {
    if (variant === 'wide') {
      return {
        rows: 1,
        cells: [
          { item: items[0], colSpan: 3, rowSpan: 1 },
          { item: items[1], colSpan: 3, rowSpan: 1 },
        ],
      };
    }
    return {
      rows: 2,
      cells: [
        { item: items[0], colSpan: 6, rowSpan: 1 },
        { item: items[1], colSpan: 6, rowSpan: 1 },
      ],
    };
  }

  if (n === 3) {
    if (variant === 'wide') {
      return {
        rows: 2,
        cells: [
          { item: items[0], colSpan: 3, rowSpan: 2 },
          { item: items[1], colSpan: 3, rowSpan: 1 },
          { item: items[2], colSpan: 3, rowSpan: 1 },
        ],
      };
    }
    return {
      rows: 2,
      cells: [
        { item: items[0], colSpan: 6, rowSpan: 1 },
        { item: items[1], colSpan: 3, rowSpan: 1 },
        { item: items[2], colSpan: 3, rowSpan: 1 },
      ],
    };
  }

  if (n === 4) {
    return {
      rows: 2,
      cells: [
        { item: items[0], colSpan: 4, rowSpan: 1 },
        { item: items[1], colSpan: 2, rowSpan: 1 },
        { item: items[2], colSpan: 2, rowSpan: 1 },
        { item: items[3], colSpan: 4, rowSpan: 1 },
      ],
    };
  }

  if (n === 5) {
    return {
      rows: 3,
      cells: [
        { item: items[0], colSpan: 3, rowSpan: 2 },
        { item: items[1], colSpan: 3, rowSpan: 1 },
        { item: items[2], colSpan: 3, rowSpan: 1 },
        { item: items[3], colSpan: 4, rowSpan: 1 },
        { item: items[4], colSpan: 2, rowSpan: 1 },
      ],
    };
  }

  if (n === 6) {
    return {
      rows: 3,
      cells: [
        { item: items[0], colSpan: 4, rowSpan: 1 },
        { item: items[1], colSpan: 2, rowSpan: 2 },
        { item: items[2], colSpan: 2, rowSpan: 1 },
        { item: items[3], colSpan: 2, rowSpan: 1 },
        { item: items[4], colSpan: 3, rowSpan: 1 },
        { item: items[5], colSpan: 3, rowSpan: 1 },
      ],
    };
  }

  const rows = Math.ceil(n / 3);
  const cells = [];

  // Place wider 2-card rows at the top when n is not divisible by 3 so newest items lead prominently
  const rem = n % 3;
  const twoCardRows = rem === 0 ? 0 : 3 - rem;
  let cursor = 0;

  for (let r = 0; r < rows; r += 1) {
    const isTwoCardRow = r < twoCardRows;
    if (isTwoCardRow && n - cursor >= 2) {
      const spans = r % 2 === 0 ? [4, 2] : [2, 4];
      cells.push({ item: items[cursor], colSpan: spans[0], rowSpan: 1 });
      cells.push({ item: items[cursor + 1], colSpan: spans[1], rowSpan: 1 });
      cursor += 2;
    } else {
      const remaining = Math.min(3, n - cursor);
      if (remaining === 1) {
        cells.push({ item: items[cursor], colSpan: 6, rowSpan: 1 });
      } else if (remaining === 2) {
        cells.push({ item: items[cursor], colSpan: 3, rowSpan: 1 });
        cells.push({ item: items[cursor + 1], colSpan: 3, rowSpan: 1 });
      } else {
        cells.push({ item: items[cursor], colSpan: 2, rowSpan: 1 });
        cells.push({ item: items[cursor + 1], colSpan: 2, rowSpan: 1 });
        cells.push({ item: items[cursor + 2], colSpan: 2, rowSpan: 1 });
      }
      cursor += remaining;
    }
  }

  return { rows, cells };
}

export const BENTO_COL_SPAN = {
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  6: 'lg:col-span-6',
};

export const BENTO_ROW_SPAN = {
  1: 'lg:row-span-1',
  2: 'lg:row-span-2',
};

export const BENTO_COL_SPAN_ALL = {
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  6: 'col-span-6',
};

export const BENTO_ROW_SPAN_ALL = {
  1: 'row-span-1',
  2: 'row-span-2',
};

const computeFlipDeltas = (modalEl, originRect) => {
  const targetRect = modalEl.getBoundingClientRect();
  if (!targetRect.width || !targetRect.height) return null;

  const uniformScale = Math.max(
    0.42,
    Math.min(0.9, originRect.width / targetRect.width, originRect.height / targetRect.height)
  );

  return {
    dx: originRect.left + originRect.width / 2 - (targetRect.left + targetRect.width / 2),
    dy: originRect.top + originRect.height / 2 - (targetRect.top + targetRect.height / 2),
    scale: uniformScale,
  };
};

/**
 * Animates a pop-up window forward directly from the clicked Bento card's bounding box
 * using GPU-composited transform and opacity only.
 */
export function animateBentoModalOpen(backdropEl, modalEl, originRect) {
  if (!modalEl) return;
  if (backdropEl) {
    gsap.killTweensOf(backdropEl);
    gsap.set(backdropEl, { willChange: 'opacity' });
    gsap.fromTo(
      backdropEl,
      { opacity: 0 },
      { opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'willChange' }
    );
  }

  gsap.killTweensOf(modalEl);
  gsap.set(modalEl, { willChange: 'transform, opacity', force3D: true });
  const flip = originRect?.width > 0 ? computeFlipDeltas(modalEl, originRect) : null;

  if (!flip) {
    gsap.fromTo(
      modalEl,
      { opacity: 0, scale: 0.9, y: 18, force3D: true },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.32,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,willChange',
      }
    );
    return;
  }

  gsap.fromTo(
    modalEl,
    { x: flip.dx, y: flip.dy, scale: flip.scale, opacity: 0.6, force3D: true },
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

/**
 * Shrinks a pop-up window cleanly back into its originating Bento card before unmounting.
 */
export function animateBentoModalClose(backdropEl, modalEl, originRect, onComplete) {
  if (!modalEl) {
    onComplete?.();
    return;
  }

  if (backdropEl) {
    gsap.killTweensOf(backdropEl);
    gsap.set(backdropEl, { willChange: 'opacity' });
    gsap.to(backdropEl, { opacity: 0, duration: 0.18, ease: 'power2.in' });
  }

  gsap.killTweensOf(modalEl);
  gsap.set(modalEl, { willChange: 'transform, opacity', force3D: true });
  const flip = originRect?.width > 0 ? computeFlipDeltas(modalEl, originRect) : null;

  if (!flip) {
    gsap.to(modalEl, {
      opacity: 0,
      scale: 0.9,
      y: 14,
      duration: 0.18,
      ease: 'power2.in',
      force3D: true,
      onComplete,
    });
    return;
  }

  gsap.to(modalEl, {
    x: flip.dx,
    y: flip.dy,
    scale: flip.scale,
    opacity: 0,
    duration: 0.2,
    ease: 'power2.in',
    force3D: true,
    onComplete,
  });
}
