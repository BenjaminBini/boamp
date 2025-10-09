interface FieldRowProps {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
  accentColor?: string;
  minLabelWidth?: string;
}

/**
 * FieldRow - Label + value pair display
 * Used for displaying structured information in a consistent format
 */
export default function FieldRow({
  label,
  value,
  highlight = false,
  accentColor = "text-primary-400",
  minLabelWidth = "100px"
}: FieldRowProps) {
  return (
    <div className="flex items-start gap-2">
      <span
        className="text-neutral-500"
        style={{ minWidth: minLabelWidth }}
      >
        {label}
      </span>
      <span className={highlight ? `${accentColor} font-semibold` : "text-neutral-300"}>
        {value}
      </span>
    </div>
  );
}
