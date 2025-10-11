import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DateRangeCombination, RelativeDateOption, DateRangeFilterProps, RelativeDateRange } from '../../types/dateRange';
import { dateOptionToDays } from '../../types/dateRange';

/**
 * Proposal 2: Compact Pill Selector
 * Modern chip/pill-based selection with smart combinations
 */
export default function DateRangePillSelector({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 30 },
  defaultRespRange = { type: 'days', value: 90 },
}: DateRangeFilterProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<DateRangeCombination | null>(null);
  const [tempPub, setTempPub] = useState<RelativeDateOption>('30d');
  const [tempResp, setTempResp] = useState<RelativeDateOption>('90d');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Predefined quick range combinations
  const quickRanges: DateRangeCombination[] = [
    { id: 'urgent', label: "Aujourd'hui → 7j", publication: 'today', response: '7d' },
    { id: 'week', label: '7j → 30j', publication: '7d', response: '30d' },
    { id: 'standard', label: '30j → 90j', publication: '30d', response: '90d' },
    { id: 'extended', label: '90j → 1 an', publication: '90d', response: 'year' },
  ];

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

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const selectQuickRange = (range: DateRangeCombination) => {
    setSelectedRange(range);
    const pubDays = dateOptionToDays(range.publication);
    const respDays = dateOptionToDays(range.response);
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
  };

  const applyCustomRange = () => {
    const customRange: DateRangeCombination = {
      id: 'custom',
      label: `${tempPub} → ${tempResp}`,
      publication: tempPub,
      response: tempResp,
    };
    setSelectedRange(customRange);
    const pubDays = dateOptionToDays(tempPub);
    const respDays = dateOptionToDays(tempResp);
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
    setIsDropdownOpen(false);
  };

  const clearFilter = () => {
    setSelectedRange(null);
    onRangeChange(
      { type: 'all', value: 9999 },
      { type: 'all', value: 9999 }
    );
  };

  return (
    <div className="w-full space-y-4" ref={dropdownRef}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Filtre de plage temporelle
        </h3>
        <span className="text-xs text-neutral-500">Proposition 2: Pills</span>
      </div>

      {/* Main Selector with Dropdown */}
      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full h-14 flex items-center gap-3 px-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <span className="text-lg">📅</span>
          <span className="text-sm font-semibold flex-1 text-left">
            {selectedRange ? selectedRange.label : 'Sélectionner une plage...'}
          </span>
          <motion.svg
            className="w-5 h-5 text-neutral-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ rotate: isDropdownOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </motion.svg>
        </button>

        {/* Dropdown Panel */}
        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute z-50 mt-2 w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-2xl p-6 space-y-4"
            >
              {/* Publication Date Section */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Date de publication (depuis le passé):
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {pubOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setTempPub(option.value)}
                      className={`px-3 py-2 rounded-lg text-xs transition-all ${
                        tempPub === option.value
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
                      onClick={() => setTempResp(option.value)}
                      className={`px-3 py-2 rounded-lg text-xs transition-all ${
                        tempResp === option.value
                          ? 'bg-green-500 text-white font-medium'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex-1 px-4 py-2 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={applyCustomRange}
                  className="flex-1 px-4 py-2 text-sm bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
                >
                  Appliquer
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Range Pills */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-xs text-neutral-500">Plages rapides:</span>
        {quickRanges.map((range) => (
          <motion.button
            key={range.id}
            onClick={() => selectQuickRange(range)}
            className={`px-4 py-2 text-sm rounded-full border transition-all ${
              selectedRange?.id === range.id
                ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white font-medium shadow-md ring-2 ring-blue-500/30 border-transparent'
                : 'bg-white dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {range.label}
          </motion.button>
        ))}

        {/* Custom Range Button */}
        <button
          onClick={() => setIsDropdownOpen(true)}
          className="px-4 py-2 text-sm rounded-full border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          Personnalisé...
        </button>

        {/* Clear Button */}
        {selectedRange && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={clearFilter}
            className="px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
          >
            ✕ Effacer
          </motion.button>
        )}
      </div>
    </div>
  );
}
