import type { ReactNode } from "react";

interface ColumnContainerProps<T> {
  items: T[];
  renderItem: (item: T) => ReactNode;
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
}

/**
 * ColumnContainer - Masonry-style responsive column layout
 * Distributes items across 1-3 columns using round-robin distribution
 *
 * - Mobile (< 768px): 1 column
 * - Tablet (768px - 1024px): 2 columns
 * - Desktop (>= 1024px): 3 columns
 */
export default function ColumnContainer<T>({
  items,
  renderItem,
  keyExtractor,
  emptyMessage = "Aucun élément à afficher"
}: ColumnContainerProps<T>) {
  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-neutral-500 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  // Helper to filter items for each column based on screen size
  const getColumnItems = (columnIndex: number) => {
    return items.filter((_, index) => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth < 768) return columnIndex === 0; // mobile: all in column 0
        if (window.innerWidth < 1024) return index % 2 === columnIndex; // tablet: 2 columns
        return index % 3 === columnIndex; // desktop: 3 columns
      }
      // SSR fallback: distribute to 3 columns
      return index % 3 === columnIndex;
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {/* Column 1 */}
      <div className="flex flex-col gap-6">
        {getColumnItems(0).map((item) => (
          <div key={keyExtractor(item)}>
            {renderItem(item)}
          </div>
        ))}
      </div>

      {/* Column 2 (Hidden on mobile) */}
      <div className="hidden md:flex flex-col gap-6">
        {getColumnItems(1).map((item) => (
          <div key={keyExtractor(item)}>
            {renderItem(item)}
          </div>
        ))}
      </div>

      {/* Column 3 (Hidden on mobile and tablet) */}
      <div className="hidden lg:flex flex-col gap-6">
        {getColumnItems(2).map((item) => (
          <div key={keyExtractor(item)}>
            {renderItem(item)}
          </div>
        ))}
      </div>
    </div>
  );
}
