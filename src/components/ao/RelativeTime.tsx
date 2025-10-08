import { formatDateTime, getRelativeTime } from "../../utils/dateUtils";
import { useEffect, useState } from "react";

interface RelativeTimeProps {
  dateString: string;
}

/**
 * Component that displays relative time with real-time updates
 * Shows absolute datetime on hover
 */
export default function RelativeTime({ dateString }: RelativeTimeProps) {
  const [relativeTime, setRelativeTime] = useState(getRelativeTime(dateString));

  useEffect(() => {
    // Update every second
    const interval = setInterval(() => {
      setRelativeTime(getRelativeTime(dateString));
    }, 1000);

    return () => clearInterval(interval);
  }, [dateString]);

  return (
    <span
      className="text-xs whitespace-pre-line cursor-help"
      title={formatDateTime(dateString)}
    >
      {relativeTime}
    </span>
  );
}
