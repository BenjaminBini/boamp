interface BadgeProps {
  children: React.ReactNode;
  textColor?: string;
  borderColor?: string;
  bgColor?: string;
}

/**
 * Badge - Circular badge component with customizable colors
 * Used for displaying IDs or other small pieces of information
 */
export default function Badge({
  children,
  textColor = "text-primary-500",
  borderColor = "border-primary-500",
  bgColor = "bg-neutral-950"
}: BadgeProps) {
  return (
    <div className={`absolute -top-3 -left-3 ${bgColor} border ${borderColor} rounded-full px-2 h-10 flex items-center justify-center min-w-[2.5rem]`}>
      <span className={`${textColor} font-mono font-bold text-xs`}>
        {children}
      </span>
    </div>
  );
}
