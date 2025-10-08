import { SpinnerIcon } from '../icons';

interface LoadMoreButtonProps {
  onLoadMore: () => void;
  remaining: number;
  isLoading: boolean;
}

/**
 * Pagination button component
 * Shows "Load more (X remaining)" with loading state
 */
export default function LoadMoreButton({
  onLoadMore,
  remaining,
  isLoading,
}: LoadMoreButtonProps) {
  if (remaining <= 0) {
    return null;
  }

  return (
    <div className="flex justify-start">
      <button
        onClick={onLoadMore}
        disabled={isLoading}
        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        {isLoading ? (
          <>
            <SpinnerIcon className="animate-spin h-5 w-5 text-white" />
            <span>Chargement...</span>
          </>
        ) : (
          <>
            <span>Charger plus</span>
            <span className="px-2 py-0.5 bg-indigo-500 text-white text-xs font-semibold rounded-full">
              {remaining.toLocaleString('fr-FR')} restant
              {remaining > 1 ? 's' : ''}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
