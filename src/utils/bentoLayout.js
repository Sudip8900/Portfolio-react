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
  let cursor = 0;

  for (let r = 0; r < rows; r += 1) {
    const remainingItems = n - cursor;
    const remainingRows = rows - r;
    const rowCount = Math.ceil(remainingItems / remainingRows);

    if (rowCount === 1) {
      cells.push({ item: items[cursor], colSpan: 6, rowSpan: 1 });
    } else if (rowCount === 2) {
      const spans = r % 2 === 0 ? [4, 2] : [2, 4];
      cells.push({ item: items[cursor], colSpan: spans[0], rowSpan: 1 });
      cells.push({ item: items[cursor + 1], colSpan: spans[1], rowSpan: 1 });
    } else {
      cells.push({ item: items[cursor], colSpan: 2, rowSpan: 1 });
      cells.push({ item: items[cursor + 1], colSpan: 2, rowSpan: 1 });
      cells.push({ item: items[cursor + 2], colSpan: 2, rowSpan: 1 });
    }
    cursor += rowCount;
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
