import React from 'react';

export type ButtonVariant = 'primary' | 'success' | 'danger' | 'secondary';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Size of the button */
  size?: ButtonSize;
  /** Icon to display before the text */
  icon?: React.ReactNode;
  /** Button content */
  children: React.ReactNode;
  /** If provided, renders as a link */
  href?: string;
  /** Click handler for buttons */
  onClick?: (e: React.MouseEvent) => void;
  /** Additional CSS classes */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Tooltip text */
  title?: string;
  /** Link target (default: "_blank" for links) */
  target?: string;
  /** Stop event propagation (default: true) */
  stopPropagation?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
  success: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
  danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
  secondary: 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

const baseClasses =
  'inline-flex items-center gap-2 font-medium text-white transition-colors duration-200 rounded-md ' +
  'focus:outline-none focus:ring-2 focus:ring-offset-2 ' +
  'disabled:opacity-50 disabled:cursor-not-allowed';

/**
 * Reusable button component that can render as a button or link
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  href,
  onClick,
  className = '',
  disabled = false,
  title,
  target,
  stopPropagation = true,
}: ButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  const handleClick = (e: React.MouseEvent) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
    if (onClick && !disabled) {
      onClick(e);
    }
  };

  // Render as link
  if (href) {
    return (
      <a
        href={href}
        target={target || '_blank'}
        rel="noopener noreferrer"
        onClick={handleClick}
        className={classes}
        title={title}
        aria-disabled={disabled}
      >
        {icon}
        {children}
      </a>
    );
  }

  // Render as button
  return (
    <button
      onClick={handleClick}
      className={classes}
      disabled={disabled}
      title={title}
      type="button"
    >
      {icon}
      {children}
    </button>
  );
}
