import { AlertCircleIcon } from '../icons';

/**
 * Reusable error message component
 */
interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex items-start min-h-[400px]">
      <div className="max-w-md text-left">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <AlertCircleIcon className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Erreur de chargement
          </h3>
          <p className="text-red-700 mb-4">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200"
            >
              Réessayer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
