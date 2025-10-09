interface SectionTitleProps {
  title: string;
  count?: number;
}

/**
 * SectionTitle - Section heading with indicator dot and optional count
 * Used for page section headings
 */
export default function SectionTitle({ title, count }: SectionTitleProps) {
  return (
    <div className="flex items-center gap-3 pb-4">
      <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      {count !== undefined && (
        <span className="text-neutral-500 text-lg">({count})</span>
      )}
    </div>
  );
}
