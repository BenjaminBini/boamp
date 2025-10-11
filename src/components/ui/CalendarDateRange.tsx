import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { DateRangeFilterProps } from '../../types/dateRange';

/**
 * Proposal 4: Calendar Date Range Selector
 * Calendar view with individual days (last 3 days) + week/month selectors
 */
export default function CalendarDateRange({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 7 },
  defaultRespRange = { type: 'days', value: 30 },
}: DateRangeFilterProps) {
  const [selectedPubOption, setSelectedPubOption] = useState<string>('7d');
  const [selectedRespOption, setSelectedRespOption] = useState<string>('30d');

  useEffect(() => {
    const pubDays = getOptionDays(selectedPubOption);
    const respDays = getOptionDays(selectedRespOption);
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPubOption, selectedRespOption]);

  const getOptionDays = (option: string): number => {
    switch (option) {
      case 'today': return 0;
      case '1d': return 1;
      case '2d': return 2;
      case '3d': return 3;
      case '7d': return 7;
      case '14d': return 14;
      case '30d': return 30;
      case '60d': return 60;
      case '90d': return 90;
      default: return 0;
    }
  };

  const getDateLabel = (daysAgo: number, isPast: boolean): string => {
    const date = new Date();
    date.setDate(date.getDate() + (isPast ? -daysAgo : daysAgo));

    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return "Aujourd'hui";
    if (isYesterday) return "Hier";
    if (isTomorrow) return "Demain";

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${day}/${month}`;
  };

  const getDayName = (daysAgo: number): string => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return days[date.getDay()];
  };

  // Publication date options (past)
  const pubOptions = [
    { id: 'today', label: "Aujourd'hui", days: 0, type: 'day' },
    { id: '1d', label: getDateLabel(1, true), subLabel: getDayName(1), days: 1, type: 'day' },
    { id: '2d', label: getDateLabel(2, true), subLabel: getDayName(2), days: 2, type: 'day' },
    { id: '3d', label: getDateLabel(3, true), subLabel: getDayName(3), days: 3, type: 'day' },
    { id: '7d', label: '1 semaine', days: 7, type: 'week' },
    { id: '14d', label: '2 semaines', days: 14, type: 'week' },
    { id: '30d', label: '1 mois', days: 30, type: 'month' },
    { id: '60d', label: '2 mois', days: 60, type: 'month' },
    { id: '90d', label: '3 mois', days: 90, type: 'month' },
  ];

  // Response date options (future)
  const respOptions = [
    { id: 'today', label: "Aujourd'hui", days: 0, type: 'day' },
    { id: '1d', label: getDateLabel(1, false), days: 1, type: 'day' },
    { id: '2d', label: getDateLabel(2, false), days: 2, type: 'day' },
    { id: '3d', label: getDateLabel(3, false), days: 3, type: 'day' },
    { id: '7d', label: '1 semaine', days: 7, type: 'week' },
    { id: '14d', label: '2 semaines', days: 14, type: 'week' },
    { id: '30d', label: '1 mois', days: 30, type: 'month' },
    { id: '60d', label: '2 mois', days: 60, type: 'month' },
    { id: '90d', label: '3 mois', days: 90, type: 'month' },
  ];

  const OptionButton = ({
    option,
    isSelected,
    onClick
  }: {
    option: typeof pubOptions[0];
    isSelected: boolean;
    onClick: () => void;
  }) => {
    const sizeClass = option.type === 'day' ? 'w-16' : option.type === 'week' ? 'w-20' : 'w-24';

    return (
      <motion.button
        onClick={onClick}
        className={`${sizeClass} h-16 rounded-lg border-2 transition-all ${
          isSelected
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex flex-col items-center justify-center h-full px-2">
          <div className={`text-sm font-semibold ${
            isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-neutral-700 dark:text-neutral-300'
          }`}>
            {option.label}
          </div>
          {option.subLabel && (
            <div className="text-xs text-neutral-500 mt-0.5">
              {option.subLabel}
            </div>
          )}
        </div>
      </motion.button>
    );
  };

  return (
    <div className="w-full space-y-8">
      {/* Publication Date (Past) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full" />
          <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
            Date de publication
          </h3>
          <span className="text-xs text-neutral-500">
            (depuis le passé)
          </span>
        </div>

        {/* Days, Weeks, Months in one row with visual separation */}
        <div className="flex items-center gap-4">
          {/* Days */}
          <div className="flex gap-2">
            {pubOptions.filter(o => o.type === 'day').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedPubOption === option.id}
                onClick={() => setSelectedPubOption(option.id)}
              />
            ))}
          </div>

          {/* Separator */}
          <div className="h-12 w-px bg-neutral-300 dark:bg-neutral-700" />

          {/* Weeks */}
          <div className="flex gap-2">
            {pubOptions.filter(o => o.type === 'week').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedPubOption === option.id}
                onClick={() => setSelectedPubOption(option.id)}
              />
            ))}
          </div>

          {/* Separator */}
          <div className="h-12 w-px bg-neutral-300 dark:bg-neutral-700" />

          {/* Months */}
          <div className="flex gap-2">
            {pubOptions.filter(o => o.type === 'month').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedPubOption === option.id}
                onClick={() => setSelectedPubOption(option.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-300 dark:border-neutral-700" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white dark:bg-neutral-800 px-3 text-xs text-neutral-500">
            jusqu'à
          </span>
        </div>
      </div>

      {/* Response Date (Future) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
            Date de réponse
          </h3>
          <span className="text-xs text-neutral-500">
            (jusqu'au futur)
          </span>
        </div>

        {/* Days, Weeks, Months in one row with visual separation */}
        <div className="flex items-center gap-4">
          {/* Days */}
          <div className="flex gap-2">
            {respOptions.filter(o => o.type === 'day').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedRespOption === option.id}
                onClick={() => setSelectedRespOption(option.id)}
              />
            ))}
          </div>

          {/* Separator */}
          <div className="h-12 w-px bg-neutral-300 dark:bg-neutral-700" />

          {/* Weeks */}
          <div className="flex gap-2">
            {respOptions.filter(o => o.type === 'week').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedRespOption === option.id}
                onClick={() => setSelectedRespOption(option.id)}
              />
            ))}
          </div>

          {/* Separator */}
          <div className="h-12 w-px bg-neutral-300 dark:bg-neutral-700" />

          {/* Months */}
          <div className="flex gap-2">
            {respOptions.filter(o => o.type === 'month').map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                isSelected={selectedRespOption === option.id}
                onClick={() => setSelectedRespOption(option.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <div className="text-sm">
          <span className="text-neutral-600 dark:text-neutral-400">Plage sélectionnée: </span>
          <span className="font-semibold text-neutral-900 dark:text-white">
            {pubOptions.find(o => o.id === selectedPubOption)?.label} → {respOptions.find(o => o.id === selectedRespOption)?.label}
          </span>
        </div>
      </div>
    </div>
  );
}
