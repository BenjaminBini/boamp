interface AOTableHeaderProps {
  displayedCount: number;
  totalCount: number;
  title?: string;
}

/**
 * Table header component displaying title and record counts
 */
export default function AOTableHeader({
  displayedCount,
  totalCount,
  title = 'À analyser',
}: AOTableHeaderProps) {
  return (
    <div className="flex items-center gap-4">
      <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      <div className="text-sm text-left text-gray-600">
        <span className="font-semibold text-gray-900">
          {displayedCount.toLocaleString('fr-FR')}
        </span>{' '}
        sur{' '}
        <span className="font-semibold text-gray-900">
          {totalCount.toLocaleString('fr-FR')}
        </span>{' '}
        annonces
      </div>
    </div>
  );
}
