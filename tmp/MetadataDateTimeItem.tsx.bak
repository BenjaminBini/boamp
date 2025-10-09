import { formatDate, formatTime } from '../../utils/dateUtils';

interface MetadataDateTimeItemProps {
  label: string;
  date: string;
  showTime?: boolean;
  dateClassName?: string;
}

/**
 * Metadata component for displaying a date with optional time below
 */
export default function MetadataDateTimeItem({
  label,
  date,
  showTime = false,
  dateClassName = 'text-gray-700'
}: MetadataDateTimeItemProps) {
  return (
    <div>
      <div>
        <span className="text-gray-500">{label}: </span>
        <span className={dateClassName}>{formatDate(date)}</span>
      </div>
      {showTime && (
        <div className="text-xs text-gray-600 ml-0 mt-0.5">
          {formatTime(date)}
        </div>
      )}
    </div>
  );
}
