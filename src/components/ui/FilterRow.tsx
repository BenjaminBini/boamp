interface FilterRowProps {
  label: string;
  children: React.ReactNode;
}

/**
 * FilterRow - Row with label indicator and filter buttons
 * Used in FilterBar to organize filters by category
 */
export default function FilterRow({ label, children }: FilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
        <span className="text-neutral-400 text-sm font-medium min-w-[140px]">
          {label}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );
}
