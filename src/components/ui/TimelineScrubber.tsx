import { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import type { DateRangeFilterProps, TimelinePreset, TimelineActivityData } from '../../types/dateRange';
import { formatDaysLabel } from '../../types/dateRange';

interface TimelineScrubberProps extends DateRangeFilterProps {
  activityData?: TimelineActivityData;
  presets?: TimelinePreset[];
}

/**
 * Proposal 3: Timeline Visualization Scrubber
 * Bold timeline-based interface with direct manipulation
 */
export default function TimelineScrubber({
  onRangeChange,
  defaultPubRange = { type: 'days', value: 30 },
  defaultRespRange = { type: 'days', value: 90 },
  activityData,
  presets = [],
}: TimelineScrubberProps) {
  const [pubDays, setPubDays] = useState(defaultPubRange.value);
  const [respDays, setRespDays] = useState(defaultRespRange.value);
  const [pubRecordCount, setPubRecordCount] = useState(156);
  const [respRecordCount, setRespRecordCount] = useState(72);
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);

  const pubMotionValue = useMotionValue(defaultPubRange.value);
  const respMotionValue = useMotionValue(defaultRespRange.value);

  const timelineRef = useRef<HTMLDivElement>(null);
  const presetsRef = useRef<HTMLDivElement>(null);

  const maxDays = 365;

  // Default presets if none provided
  const defaultPresets: TimelinePreset[] = [
    { id: 'urgent', name: '🎯 Urgent', icon: '🎯', pubDays: 7, respDays: 7 },
    { id: 'standard', name: '📊 Standard', icon: '📊', pubDays: 30, respDays: 90 },
    { id: 'comprehensive', name: '🔍 Complet', icon: '🔍', pubDays: 90, respDays: 365 },
  ];

  const activePresets = presets.length > 0 ? presets : defaultPresets;

  useEffect(() => {
    onRangeChange(
      { type: 'days', value: pubDays },
      { type: 'days', value: respDays }
    );

    // Simulate record count updates (in real app, this would come from API)
    setPubRecordCount(Math.floor(Math.random() * 100) + 50);
    setRespRecordCount(Math.floor(Math.random() * 100) + 30);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pubDays, respDays]);

  // Close presets dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (presetsRef.current && !presetsRef.current.contains(event.target as Node)) {
        setIsPresetsOpen(false);
      }
    };

    if (isPresetsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPresetsOpen]);

  const getPositionPercent = (days: number): number => {
    return (days / maxDays) * 100;
  };

  const extendPub = () => {
    setPubDays(Math.min(pubDays + 7, maxDays));
  };

  const extendResp = () => {
    setRespDays(Math.min(respDays + 7, maxDays));
  };

  const resetPub = () => {
    setPubDays(30);
  };

  const resetResp = () => {
    setRespDays(90);
  };

  const selectPreset = (preset: TimelinePreset) => {
    setPubDays(preset.pubDays);
    setRespDays(preset.respDays);
    setIsPresetsOpen(false);
  };

  // Generate activity heatmap bars (mock data)
  const generateHeatmap = () => {
    const bars: JSX.Element[] = [];
    const segments = 30;

    for (let i = 0; i < segments; i++) {
      const opacity = Math.random() * 0.6 + 0.1;
      const isPast = i < segments / 2;
      const color = isPast ? 'bg-blue-500' : 'bg-green-500';

      bars.push(
        <div
          key={i}
          className={`flex-1 h-full ${color}`}
          style={{ opacity }}
        />
      );
    }

    return bars;
  };

  return (
    <div className="w-full space-y-0 bg-gradient-to-b from-neutral-900 to-neutral-800 rounded-xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 pb-4">
        <h3 className="text-sm font-semibold text-white">
          Filtre de plage temporelle
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-neutral-400">Proposition 3: Timeline</span>
          <div className="relative" ref={presetsRef}>
            <button
              onClick={() => setIsPresetsOpen(!isPresetsOpen)}
              className="px-3 py-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-md transition-colors flex items-center gap-1"
            >
              Presets
              <motion.svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                animate={{ rotate: isPresetsOpen ? 180 : 0 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </motion.svg>
            </button>

            {/* Presets Dropdown */}
            {isPresetsOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 mt-2 w-56 bg-neutral-800 border border-neutral-700 rounded-lg shadow-xl z-50 overflow-hidden"
              >
                {activePresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => selectPreset(preset)}
                    className="w-full px-4 py-3 text-left text-sm text-neutral-200 hover:bg-neutral-700 transition-colors"
                  >
                    {preset.icon} {preset.name}
                    <div className="text-xs text-neutral-400 mt-1">
                      {preset.pubDays}j → {preset.respDays}j
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="px-6 pb-4" ref={timelineRef}>
        {/* Axis Labels */}
        <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
          <span>◄ Publication</span>
          <span className="text-white/60 font-medium">AUJOURD'HUI</span>
          <span>Échéance ►</span>
        </div>

        {/* Activity Heatmap */}
        <div className="relative h-16 mb-2">
          {/* Background heatmap */}
          <div className="absolute inset-0 flex gap-0.5 rounded-lg overflow-hidden">
            {generateHeatmap()}
          </div>

          {/* Center divider */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/40 z-10" />

          {/* Selected range overlays */}
          <div
            className="absolute top-0 bottom-0 bg-gradient-to-r from-blue-500/30 to-blue-500/10 pointer-events-none"
            style={{
              right: '50%',
              width: `${getPositionPercent(pubDays) / 2}%`,
            }}
          />
          <div
            className="absolute top-0 bottom-0 bg-gradient-to-r from-green-500/10 to-green-500/30 pointer-events-none"
            style={{
              left: '50%',
              width: `${getPositionPercent(respDays) / 2}%`,
            }}
          />

          {/* Draggable Handles */}
          <motion.div
            drag="x"
            dragConstraints={timelineRef}
            dragElastic={0}
            dragMomentum={false}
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
            className="absolute top-1/2 w-6 h-12 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full shadow-xl ring-4 ring-blue-500/50 cursor-ew-resize flex items-center justify-center"
            style={{
              right: `calc(50% + ${getPositionPercent(pubDays) / 2}%)`,
              x: '-50%',
            }}
            whileHover={{ scale: 1.1 }}
          >
            <div className="w-px h-6 bg-blue-500" />
          </motion.div>

          <motion.div
            drag="x"
            dragConstraints={timelineRef}
            dragElastic={0}
            dragMomentum={false}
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
            className="absolute top-1/2 w-6 h-12 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full shadow-xl ring-4 ring-green-500/50 cursor-ew-resize flex items-center justify-center"
            style={{
              left: `calc(50% + ${getPositionPercent(respDays) / 2}%)`,
              x: '-50%',
            }}
            whileHover={{ scale: 1.1 }}
          >
            <div className="w-px h-6 bg-green-500" />
          </motion.div>
        </div>

        {/* Time Markers */}
        <div className="flex justify-between text-xs font-mono text-neutral-500 mb-4">
          <span>365j</span>
          <span>180j</span>
          <span>90j</span>
          <span className="text-white/60">0</span>
          <span>90j</span>
          <span>180j</span>
          <span>365j</span>
        </div>
      </div>

      {/* Info Panel */}
      <div className="grid grid-cols-2 divide-x-2 divide-gradient-to-b from-blue-500 via-purple-500 to-green-500 border-t-2 border-gradient-to-r from-blue-500 via-purple-500 to-green-500 bg-white dark:bg-neutral-950">
        {/* Publication Info */}
        <div className="px-6 py-4 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {pubRecordCount}
            </span>
            <span className="text-xs text-neutral-500">enregistrements</span>
          </div>
          <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Publié: {formatDaysLabel(pubDays, true)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={extendPub}
              className="px-3 py-1.5 text-xs bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-md transition-colors"
            >
              Extend ◄
            </button>
            <button
              onClick={resetPub}
              className="px-3 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-md transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Response Info */}
        <div className="px-6 py-4 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-green-600 dark:text-green-400">
              {respRecordCount}
            </span>
            <span className="text-xs text-neutral-500">enregistrements</span>
          </div>
          <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Échéance: {formatDaysLabel(respDays, false)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetResp}
              className="px-3 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-md transition-colors"
            >
              Reset
            </button>
            <button
              onClick={extendResp}
              className="px-3 py-1.5 text-xs bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-md transition-colors"
            >
              ► More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
