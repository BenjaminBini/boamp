interface BadgeProps {
  children: React.ReactNode;
  textColor?: string;
  borderColor?: string;
  bgColor?: string;
}

/**
 * Badge - Compact badge component with customizable colors
 * Used for displaying status labels or other small pieces of information
 */
export default function Badge({
  children,
  textColor = "text-primary-500",
  borderColor = "border-primary-500",
  bgColor = "bg-neutral-950"
}: BadgeProps) {
  return (
    <div className={`absolute -top-2 -left-2 ${bgColor} border ${borderColor} rounded-md px-2 py-1 flex items-center justify-center`}>
      <span className={`${textColor} font-semibold text-[10px] uppercase tracking-wide`}>
        {children}
      </span>
    </div>
  );
}
