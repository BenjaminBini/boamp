import { useState, useEffect } from 'react';
import type { RelativeDateOption, DateRangeFilterProps } from '../../types/dateRange';
import { dateOptionToDays } from '../../types/dateRange';

/**
 * Compact Date Selector
 * Simple grid-based selector extracted from Proposal 2's dropdown
 */
export default function CompactDateSelector({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 30 },
  defaultRespRange = { type: 'days', value: 90 },
}: DateRangeFilterProps) {
  const [selectedPub, setSelectedPub] = useState<RelativeDateOption>('30d');
  const [selectedResp, setSelectedResp] = useState<RelativeDateOption>('90d');

  const pubOptions: { value: RelativeDateOption; label: string }[] = [
    { value: 'today', label: "Aujourd'hui" },
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '90d', label: '90 jours' },
    { value: 'year', label: '1 an' },
    { value: 'all', label: 'Tout' },
  ];

  const respOptions: { value: RelativeDateOption; label: string }[] = [
    { value: 'today', label: "Aujourd'hui" },
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '90d', label: '90 jours' },
    { value: 'year', label: '1 an' },
    { value: 'all', label: 'Tout' },
  ];

  useEffect(() => {
    const pubDays = dateOptionToDays(selectedPub);
    const respDays = dateOptionToDays(selectedResp);
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPub, selectedResp]);

  return (
    <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-sm p-6 space-y-4">
      {/* Publication Date Section */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
          Date de publication (depuis le passé):
        </label>
        <div className="grid grid-cols-3 gap-2">
          {pubOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSelectedPub(option.value)}
              className={`px-3 py-2 rounded-lg text-xs transition-all ${
                selectedPub === option.value
                  ? 'bg-blue-500 text-white font-medium'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-neutral-200 dark:bg-neutral-800" />

      {/* Response Date Section */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
          Date de réponse (jusqu'au futur):
        </label>
        <div className="grid grid-cols-3 gap-2">
          {respOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSelectedResp(option.value)}
              className={`px-3 py-2 rounded-lg text-xs transition-all ${
                selectedResp === option.value
                  ? 'bg-green-500 text-white font-medium'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
