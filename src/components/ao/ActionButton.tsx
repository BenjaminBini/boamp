import type { ReactNode } from "react";

interface ActionButtonProps {
  onClick: () => void;
  title?: string;
  variant?: "primary" | "danger";
  children: ReactNode;
}

const variantStyles = {
  primary:
    "px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100",
  danger:
    "px-2 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100",
};

/**
 * Generic action button component with color variants
 */
export default function ActionButton({
  onClick,
  title,
  variant = "primary",
  children,
}: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`transition-colors duration-150 rounded ${variantStyles[variant]}`}
      title={title}
      aria-label={title}
    >
      {children}
    </button>
  );
}
