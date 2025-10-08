import { useEffect } from 'react';
import { AlertCircleIcon } from '../icons';

/**
 * Toast notification component for transient messages
 */
interface ToastProps {
  message: string;
  type?: 'error' | 'success' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'error', onClose, duration = 5000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const bgColor = type === 'error' ? 'bg-red-50 border-red-200' :
                  type === 'success' ? 'bg-green-50 border-green-200' :
                  'bg-blue-50 border-blue-200';

  const textColor = type === 'error' ? 'text-red-700' :
                    type === 'success' ? 'text-green-700' :
                    'text-blue-700';

  const iconColor = type === 'error' ? 'text-red-500' :
                    type === 'success' ? 'text-green-500' :
                    'text-blue-500';

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
      <div className={`flex items-start gap-3 ${bgColor} border rounded-lg p-4 shadow-lg max-w-md`}>
        <AlertCircleIcon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <p className={`${textColor} text-sm`}>{message}</p>
        </div>
        <button
          onClick={onClose}
          className={`${textColor} hover:opacity-70 transition-opacity`}
          aria-label="Fermer"
        >
          <span className="text-xl leading-none">×</span>
        </button>
      </div>
    </div>
  );
}
