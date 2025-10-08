interface MetadataItemProps {
  label: string;
  value: string | number | string[];
  valueClassName?: string;
  show?: boolean;
}

/**
 * Simple metadata label-value pair component
 */
export default function MetadataItem({
  label,
  value,
  valueClassName = 'text-gray-700',
  show = true
}: MetadataItemProps) {
  if (!show) return null;

  const displayValue = Array.isArray(value) ? value.join(', ') : value;

  return (
    <div>
      <span className="text-gray-500">{label}: </span>
      <span className={valueClassName}>{displayValue}</span>
    </div>
  );
}
