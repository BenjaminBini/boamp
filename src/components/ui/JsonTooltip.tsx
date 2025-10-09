import { useState, useRef, type ReactNode } from "react";

interface JsonTooltipProps {
  data: object;
  children: ReactNode;
}

/**
 * Tooltip component that displays formatted JSON on hover
 * Uses absolute positioning for better Firefox compatibility
 * Includes delay before disappearing to allow hovering over tooltip content
 */
export default function JsonTooltip({ data, children }: JsonTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const hideTimeoutRef = useRef<number | null>(null);

  const handleMouseEnter = () => {
    // Cancel any pending hide timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    // Set a delay before hiding the tooltip
    hideTimeoutRef.current = window.setTimeout(() => {
      setIsVisible(false);
    }, 300); // 300ms delay
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block cursor-help"
      >
        {children}
      </div>

      {isVisible && (
        <div
          className="absolute z-[9999] p-3 text-xs text-left bg-neutral-900 border border-neutral-700 rounded-lg shadow-2xl min-w-[400px] max-w-[600px] max-h-[400px] overflow-auto top-full left-0 mt-2"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <pre className="text-neutral-100 whitespace-pre-wrap break-words">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
