import { SpinnerIcon } from '../icons';

/**
 * Reusable loading spinner component
 */
export default function LoadingSpinner({ message = 'Chargement...' }: { message?: string }) {
  return (
    <div className="flex items-start min-h-[400px]">
      <div className="text-left">
        <SpinnerIcon className="animate-spin h-12 w-12 text-indigo-600 mb-4" />
        <p className="text-gray-600 font-medium">{message}</p>
      </div>
    </div>
  );
}
