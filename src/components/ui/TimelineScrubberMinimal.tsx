import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { DateRangeFilterProps } from '../../types/dateRange';
import { formatDaysLabel } from '../../types/dateRange';

/**
 * Proposal 3 (Minimalist): Timeline Scrubber
 * Clean, minimal timeline interface with direct manipulation
 */
export default function TimelineScrubberMinimal({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 30 },
  defaultRespRange = { type: 'days', value: 90 },
}: DateRangeFilterProps) {
  const [pubDays, setPubDays] = useState(defaultPubRange.value);
  const [respDays, setRespDays] = useState(defaultRespRange.value);
  const [isDraggingPub, setIsDraggingPub] = useState(false);
  const [isDraggingResp, setIsDraggingResp] = useState(false);

  const timelineRef = useRef<HTMLDivElement>(null);

  const maxDays = 365;

  useEffect(() => {
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pubDays, respDays]);

  const getPositionPercent = (days: number): number => {
    return (days / maxDays) * 100;
  };

  const presets = [
    { label: 'Urgent', pub: 7, resp: 7 },
    { label: 'Standard', pub: 30, resp: 90 },
    { label: 'Large', pub: 90, resp: 180 },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Header with Presets */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-neutral-900 dark:text-white">
            Plage temporelle
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {formatDaysLabel(pubDays, true)} → {formatDaysLabel(respDays, false)}
          </p>
        </div>
        <div className="flex gap-2">
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setPubDays(preset.pub);
                setRespDays(preset.resp);
              }}
              className="px-3 py-1 text-xs border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} className="relative">
        {/* Timeline Bar */}
        <div className="relative h-1 bg-neutral-200 dark:bg-neutral-800 rounded-full">
          {/* Selected Range - Past */}
          <div
            className="absolute top-0 right-1/2 h-full bg-blue-500 dark:bg-blue-600 rounded-l-full"
            style={{ width: `${getPositionPercent(pubDays) / 2}%` }}
          />

          {/* Selected Range - Future */}
          <div
            className="absolute top-0 left-1/2 h-full bg-green-500 dark:bg-green-600 rounded-r-full"
            style={{ width: `${getPositionPercent(respDays) / 2}%` }}
          />

          {/* Center Marker (Today) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white dark:bg-neutral-900 border-2 border-neutral-400 dark:border-neutral-600 rounded-full z-20" />

          {/* Publication Handle (Past) */}
          <motion.div
            drag="x"
            dragConstraints={timelineRef}
            dragElastic={0}
            dragMomentum={false}
            onDragStart={() => setIsDraggingPub(true)}
            onDragEnd={() => setIsDraggingPub(false)}
            onDrag={(e, info) => {
              if (timelineRef.current) {
                const rect = timelineRef.current.getBoundingClientRect();
                const center = rect.width / 2;
                const offset = info.point.x - rect.left - center;
                if (offset < 0) {
                  const newDays = Math.round((Math.abs(offset) / center) * maxDays);
                  setPubDays(Math.max(0, Math.min(maxDays, newDays)));
                }
              }
            }}
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 dark:bg-blue-600 border-2 border-white dark:border-neutral-900 rounded-full cursor-ew-resize z-10 transition-shadow ${
              isDraggingPub ? 'shadow-lg' : ''
            }`}
            style={{
              right: `calc(50% + ${getPositionPercent(pubDays) / 2}%)`,
              x: '-50%',
            }}
            whileHover={{ scale: 1.2 }}
          />

          {/* Response Handle (Future) */}
          <motion.div
            drag="x"
            dragConstraints={timelineRef}
            dragElastic={0}
            dragMomentum={false}
            onDragStart={() => setIsDraggingResp(true)}
            onDragEnd={() => setIsDraggingResp(false)}
            onDrag={(e, info) => {
              if (timelineRef.current) {
                const rect = timelineRef.current.getBoundingClientRect();
                const center = rect.width / 2;
                const offset = info.point.x - rect.left - center;
                if (offset > 0) {
                  const newDays = Math.round((offset / center) * maxDays);
                  setRespDays(Math.max(0, Math.min(maxDays, newDays)));
                }
              }
            }}
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-green-500 dark:bg-green-600 border-2 border-white dark:border-neutral-900 rounded-full cursor-ew-resize z-10 transition-shadow ${
              isDraggingResp ? 'shadow-lg' : ''
            }`}
            style={{
              left: `calc(50% + ${getPositionPercent(respDays) / 2}%)`,
              x: '-50%',
            }}
            whileHover={{ scale: 1.2 }}
          />
        </div>

        {/* Labels */}
        <div className="flex justify-between mt-2 text-xs text-neutral-500">
          <span>-1 an</span>
          <span className="font-medium text-neutral-700 dark:text-neutral-300">Aujourd'hui</span>
          <span>+1 an</span>
        </div>
      </div>

      {/* Values Display */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 dark:bg-blue-600 rounded-full" />
          <span className="text-neutral-600 dark:text-neutral-400">Publié:</span>
          <span className="font-medium text-neutral-900 dark:text-white">
            {formatDaysLabel(pubDays, true)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-neutral-600 dark:text-neutral-400">Échéance:</span>
          <span className="font-medium text-neutral-900 dark:text-white">
            {formatDaysLabel(respDays, false)}
          </span>
          <div className="w-2 h-2 bg-green-500 dark:bg-green-600 rounded-full" />
        </div>
      </div>
    </div>
  );
}
