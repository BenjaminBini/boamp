import type { ReactNode } from "react";

interface ActionButtonProps {
  onClick: () => void;
  title?: string;
  variant?: "primary" | "danger" | "warning" | "success" | "secondary";
  children: ReactNode;
}

const variantStyles = {
  primary:
    "px-4 py-2 text-sm font-semibold text-neutral-950 bg-primary-500 hover:bg-primary-400 focus:ring-primary-500 shadow-lg shadow-primary-500/25",
  danger:
    "px-4 py-2 text-sm font-semibold text-neutral-300 bg-neutral-800 border border-neutral-700 hover:bg-danger-600 hover:text-white hover:border-danger-600 focus:ring-danger-500",
  warning:
    "px-4 py-2 text-sm font-semibold text-neutral-950 bg-yellow-500 hover:bg-yellow-400 focus:ring-yellow-500 shadow-lg shadow-yellow-500/25",
  success:
    "px-4 py-2 text-sm font-semibold text-neutral-950 bg-green-500 hover:bg-green-400 focus:ring-green-500 shadow-lg shadow-green-500/25",
  secondary:
    "px-4 py-2 text-sm font-semibold text-neutral-300 bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 hover:text-white focus:ring-neutral-500",
};

/**
 * Generic action button component with modern styling and color variants
 * Features improved padding, accessibility, and dark mode support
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
      className={`transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-950 ${variantStyles[variant]}`}
      title={title}
      aria-label={title}
    >
      {children}
    </button>
  );
}
