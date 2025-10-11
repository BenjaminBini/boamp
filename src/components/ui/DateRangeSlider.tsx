import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { DateRangeFilterProps, RelativeDateRange } from '../../types/dateRange';
import { formatDaysLabel } from '../../types/dateRange';

/**
 * Proposal 1: Dual Timeline Slider
 * Conservative slider-based approach with visual timeline
 */
export default function DateRangeSlider({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 30 },
  defaultRespRange = { type: 'days', value: 90 },
}: DateRangeFilterProps) {
  const [pubDays, setPubDays] = useState(defaultPubRange.value);
  const [respDays, setRespDays] = useState(defaultRespRange.value);
  const [isDraggingPub, setIsDraggingPub] = useState(false);
  const [isDraggingResp, setIsDraggingResp] = useState(false);

  const pubTrackRef = useRef<HTMLDivElement>(null);
  const respTrackRef = useRef<HTMLDivElement>(null);

  const presetValues = [7, 30, 90, 365];

  useEffect(() => {
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pubDays, respDays]);

  const handlePubPreset = (days: number) => {
    setPubDays(days);
  };

  const handleRespPreset = (days: number) => {
    setRespDays(days);
  };

  const getPositionPercent = (days: number, maxDays: number = 365): number => {
    return Math.min((days / maxDays) * 100, 100);
  };

  return (
    <div className="w-full bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
          Filtre de plage temporelle
        </h3>
        <span className="text-xs text-neutral-500">Proposition 1: Slider</span>
      </div>

      {/* Main Slider Container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Publication Date Track (Past) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              ◄ Date de publication
            </span>
          </div>

          {/* Track */}
          <div
            ref={pubTrackRef}
            className="relative h-2 bg-gradient-to-r from-blue-100 to-blue-500 dark:from-blue-900 dark:to-blue-600 rounded-full"
          >
            {/* Fill */}
            <div
              className="absolute left-0 top-0 h-full bg-blue-500 dark:bg-blue-600 rounded-full opacity-60"
              style={{ width: `${getPositionPercent(pubDays)}%` }}
            />

            {/* Handle */}
            <motion.div
              drag="x"
              dragConstraints={pubTrackRef}
              dragElastic={0}
              dragMomentum={false}
              onDragStart={() => setIsDraggingPub(true)}
              onDragEnd={() => setIsDraggingPub(false)}
              onDrag={(e, info) => {
                if (pubTrackRef.current) {
                  const trackWidth = pubTrackRef.current.offsetWidth;
                  const newPercent = Math.max(0, Math.min(100, (info.point.x / trackWidth) * 100));
                  const newDays = Math.round((newPercent / 100) * 365);
                  setPubDays(newDays);
                }
              }}
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-neutral-100 rounded-full shadow-lg ring-2 ring-blue-500 cursor-grab active:cursor-grabbing"
              style={{ left: `${getPositionPercent(pubDays)}%`, x: '-50%' }}
              whileHover={{ scale: 1.2 }}
              whileDrag={{ scale: 1.3 }}
            />
          </div>

          {/* Labels */}
          <div className="flex justify-between text-xs text-neutral-500">
            <span>0j</span>
            <span>180j</span>
            <span>365j</span>
          </div>

          {/* Preset Buttons */}
          <div className="flex gap-2 flex-wrap">
            {presetValues.map((days) => (
              <button
                key={days}
                onClick={() => handlePubPreset(days)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all duration-200 ${
                  pubDays === days
                    ? 'bg-blue-500 dark:bg-blue-600 text-white scale-105'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:scale-105'
                }`}
              >
                {days}j
              </button>
            ))}
          </div>

          {/* Current Value */}
          <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {formatDaysLabel(pubDays, true)}
          </div>
        </div>

        {/* Vertical Divider on Desktop */}
        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-neutral-300 dark:bg-neutral-700" />

        {/* Response Date Track (Future) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 justify-end">
            <span className="text-xs font-medium text-green-600 dark:text-green-400">
              Date de réponse ►
            </span>
          </div>

          {/* Track */}
          <div
            ref={respTrackRef}
            className="relative h-2 bg-gradient-to-r from-green-500 to-green-100 dark:from-green-600 dark:to-green-900 rounded-full"
          >
            {/* Fill */}
            <div
              className="absolute left-0 top-0 h-full bg-green-500 dark:bg-green-600 rounded-full opacity-60"
              style={{ width: `${getPositionPercent(respDays)}%` }}
            />

            {/* Handle */}
            <motion.div
              drag="x"
              dragConstraints={respTrackRef}
              dragElastic={0}
              dragMomentum={false}
              onDragStart={() => setIsDraggingResp(true)}
              onDragEnd={() => setIsDraggingResp(false)}
              onDrag={(e, info) => {
                if (respTrackRef.current) {
                  const trackWidth = respTrackRef.current.offsetWidth;
                  const newPercent = Math.max(0, Math.min(100, (info.point.x / trackWidth) * 100));
                  const newDays = Math.round((newPercent / 100) * 365);
                  setRespDays(newDays);
                }
              }}
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-neutral-100 rounded-full shadow-lg ring-2 ring-green-500 cursor-grab active:cursor-grabbing"
              style={{ left: `${getPositionPercent(respDays)}%`, x: '-50%' }}
              whileHover={{ scale: 1.2 }}
              whileDrag={{ scale: 1.3 }}
            />
          </div>

          {/* Labels */}
          <div className="flex justify-between text-xs text-neutral-500">
            <span>0j</span>
            <span>180j</span>
            <span>365j</span>
          </div>

          {/* Preset Buttons */}
          <div className="flex gap-2 flex-wrap">
            {presetValues.map((days) => (
              <button
                key={days}
                onClick={() => handleRespPreset(days)}
                className={`px-3 py-1.5 text-xs rounded-md transition-all duration-200 ${
                  respDays === days
                    ? 'bg-green-500 dark:bg-green-600 text-white scale-105'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:scale-105'
                }`}
              >
                {days}j
              </button>
            ))}
          </div>

          {/* Current Value */}
          <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {formatDaysLabel(respDays, false)}
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="bg-neutral-50 dark:bg-neutral-950 rounded-lg p-3">
        <p className="text-sm font-semibold text-center">
          <span className="text-blue-600 dark:text-blue-400">
            Publié: {formatDaysLabel(pubDays, true)}
          </span>
          {' → '}
          <span className="text-green-600 dark:text-green-400">
            Échéance: {formatDaysLabel(respDays, false)}
          </span>
        </p>
      </div>
    </div>
  );
}
