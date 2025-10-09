interface ExpandIndicatorProps {
  isExpanded: boolean;
}

/**
 * ExpandIndicator - Arrow icon that indicates expandable content
 * Rotates when expanded
 */
export default function ExpandIndicator({ isExpanded }: ExpandIndicatorProps) {
  return (
    <div className="absolute bottom-4 right-4">
      <div
        className={`w-6 h-6 flex items-center justify-center text-neutral-500 transition-transform ${
          isExpanded ? "rotate-180" : ""
        }`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>
  );
}
