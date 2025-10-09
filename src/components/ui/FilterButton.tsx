interface FilterButtonProps {
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
}

/**
 * FilterButton - Individual filter button with optional count badge
 * Used in filter bars to toggle between different filter options
 */
export default function FilterButton({
  label,
  count,
  isActive,
  onClick
}: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${
          isActive
            ? "bg-primary-500 text-neutral-950 shadow-lg shadow-primary-500/25"
            : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700"
        }
      `}
    >
      {label}
      {count !== undefined && count > 0 && (
        <span
          className={`ml-2 ${
            isActive ? "text-neutral-950/70" : "text-neutral-500"
          }`}
        >
          ({count})
        </span>
      )}
    </button>
  );
}
