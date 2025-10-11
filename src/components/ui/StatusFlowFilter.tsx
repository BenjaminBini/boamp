import { useEffect, useRef, useState } from "react";

import { STATUS_COLORS } from "../../utils/statusColors";
import type { StatusFilter } from "./FilterBar";

interface StatusFlowFilterProps {
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  counts: Record<StatusFilter, number>;
}

interface StatusNode {
  id: StatusFilter;
  label: string;
  icon: string;
  row: number; // Which row (vertical position)
  column: number; // Which column within row (for final outcomes)
}

interface NodePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * StatusFlowFilter - Vertical state machine visualization for AO status filtering
 * Clean, compact vertical flowchart showing the AO lifecycle from top to bottom
 */
export default function StatusFlowFilter({
  status,
  onStatusChange,
  counts,
}: StatusFlowFilterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodePositions, setNodePositions] = useState<
    Record<string, NodePosition>
  >({});

  // Define the flowchart nodes in a vertical layout (excluding "all")
  // Following correct lifecycle: New ↓ Analyzing ↓ (No Go | In Progress) ↓ Won/Lost
  const nodes: StatusNode[] = [
    { id: "new", label: "Nouveau", icon: "★", row: 0, column: 0 },
    { id: "analyzing", label: "Analyse", icon: "◆", row: 1, column: 0 },
    { id: "in_progress", label: "En cours", icon: "▶", row: 2, column: 0 },
    { id: "no_go", label: "No go", icon: "⊘", row: 2, column: 1 },
    { id: "won", label: "Gagné", icon: "✓", row: 3, column: 0 },
    { id: "lost", label: "Perdu", icon: "✗", row: 3, column: 1 },
  ];

  // Define connections between nodes (following correct lifecycle)
  const connections: Array<{ from: StatusFilter; to: StatusFilter }> = [
    { from: "new", to: "analyzing" },
    { from: "analyzing", to: "in_progress" },
    { from: "analyzing", to: "no_go" },
    { from: "in_progress", to: "won" },
    { from: "no_go", to: "lost" },
  ];

  // Helper to check if a node is on the active path
  const isOnActivePath = (nodeId: StatusFilter): boolean => {
    if (status === "all") return false; // No nodes active when showing all
    if (status === nodeId) return true;

    // Define all valid paths through the state machine
    const paths: Record<StatusFilter, StatusFilter[]> = {
      all: [],
      new: ["new"],
      analyzing: ["new", "analyzing"],
      no_go: ["new", "analyzing", "no_go"],
      in_progress: ["new", "analyzing", "in_progress"],
      won: ["new", "analyzing", "in_progress", "won"],
      lost: ["new", "analyzing", "no_go", "lost"],
    };

    // Check if nodeId is in the path to the current status
    return paths[status]?.includes(nodeId) || false;
  };

  // Helper to check if a connection is active
  const isConnectionActive = (
    from: StatusFilter,
    to: StatusFilter
  ): boolean => {
    return isOnActivePath(from) && isOnActivePath(to);
  };

  // Measure node positions after render
  useEffect(() => {
    if (!containerRef.current) return;

    const updatePositions = () => {
      const positions: Record<string, NodePosition> = {};
      nodes.forEach((node) => {
        const element = document.getElementById(`node-${node.id}`);
        if (element) {
          const rect = element.getBoundingClientRect();
          const containerRect = containerRef.current!.getBoundingClientRect();
          positions[node.id] = {
            x: rect.left + rect.width / 2 - containerRect.left,
            y: rect.top + rect.height / 2 - containerRect.top,
            width: rect.width,
            height: rect.height,
          };
        }
      });
      setNodePositions(positions);
    };

    // Initial measurement
    updatePositions();

    // Update on resize
    const resizeObserver = new ResizeObserver(updatePositions);
    resizeObserver.observe(containerRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full p-6 overflow-hidden border rounded-lg bg-neutral-900 border-neutral-800"
    >
      {/* SVG for connection lines - positioned absolutely behind nodes */}
      {Object.keys(nodePositions).length > 0 && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 0 }}
        >
          {connections.map(({ from, to }) => {
            const fromPos = nodePositions[from];
            const toPos = nodePositions[to];

            if (!fromPos || !toPos) return null;

            const isActive = isConnectionActive(from, to);

            // All connections start from BOTTOM of source node and end at TOP of target node
            const startX = fromPos.x; // Center X of source node
            const startY = fromPos.y + fromPos.height / 2; // Bottom edge of source node
            const endX = toPos.x; // Center X of target node
            const arrowSize = 6;
            const endY = toPos.y - toPos.height / 2 - arrowSize - 4; // Top edge of target node (with gap for arrow)

            const dx = Math.abs(endX - startX);
            const dy = endY - startY;

            let pathD: string;

            // Corner radius for rounded turns
            const cornerRadius = 15;

            // Determine if we need horizontal offset
            if (dx < 1) {
              // Straight vertical connection (no horizontal offset)
              pathD = `M ${startX} ${startY} L ${endX} ${endY}`;
            } else {
              // Orthogonal path with rounded corners
              // Path: vertical down → horizontal across → vertical down

              // Position horizontal segment close to target (not source)
              // This creates a long vertical segment from source, then short horizontal + vertical to target
              const horizontalSegmentOffset = 30; // Distance above target for horizontal segment
              const midY = endY - horizontalSegmentOffset; // Horizontal segment positioned near bottom

              // Determine if we're going left or right
              const goingRight = endX > startX;

              // Calculate corner positions
              const corner1Y = midY - cornerRadius; // End of first vertical segment
              const corner2Y = midY + cornerRadius; // Start of second vertical segment

              if (goingRight) {
                // Path going right
                pathD = `
                  M ${startX} ${startY}
                  L ${startX} ${corner1Y}
                  Q ${startX} ${midY} ${startX + cornerRadius} ${midY}
                  L ${endX - cornerRadius} ${midY}
                  Q ${endX} ${midY} ${endX} ${corner2Y}
                  L ${endX} ${endY}
                `.trim();
              } else {
                // Path going left
                pathD = `
                  M ${startX} ${startY}
                  L ${startX} ${corner1Y}
                  Q ${startX} ${midY} ${startX - cornerRadius} ${midY}
                  L ${endX + cornerRadius} ${midY}
                  Q ${endX} ${midY} ${endX} ${corner2Y}
                  L ${endX} ${endY}
                `.trim();
              }
            }

            // Arrow properties
            const arrowColor = isActive ? "#22c55e" : "#6b7280";
            const arrowOpacity = isActive ? "1" : "0.5";

            return (
              <g key={`${from}-${to}`}>
                {/* Connection path */}
                <path
                  d={pathD}
                  stroke={isActive ? "#22c55e" : "#6b7280"}
                  strokeWidth={isActive ? "2" : "1.5"}
                  fill="none"
                  strokeDasharray={isActive ? "0" : "4 2"}
                  opacity={isActive ? "1" : "0.4"}
                  strokeLinecap="round"
                />

                {/* Downward-pointing triangle arrow (always points down) */}
                <path
                  d={`M ${endX} ${endY + arrowSize + 2} L ${endX - arrowSize} ${endY - arrowSize + 2} L ${endX + arrowSize} ${endY - arrowSize + 2} Z`}
                  fill={arrowColor}
                  opacity={arrowOpacity}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Clear filter button */}
      <div className="absolute z-20 top-3 right-3">
        <button
          onClick={() => onStatusChange("all")}
          className={`
            px-3 py-1.5 rounded-lg text-xs font-semibold
            border transition-colors
            ${
              status === "all"
                ? "bg-green-500/20 border-green-500 text-green-400"
                : "bg-neutral-800 border-neutral-700 text-neutral-400 hover:border-neutral-600 hover:text-neutral-300"
            }
          `}
        >
          <div className="flex items-center gap-1.5">
            <span>✕</span>
            <span>Tous ({counts.all})</span>
          </div>
        </button>
      </div>

      {/* Node grid layout using CSS Grid - Vertical flow */}
      <div
        className="relative grid items-start gap-x-4 gap-y-6 justify-items-center"
        style={{
          gridTemplateColumns: "repeat(2, auto)",
          gridTemplateRows: "repeat(4, auto)",
          zIndex: 10,
        }}
      >
        {nodes.map((node) => {
          const isActive = status === node.id;
          const isInPath = isOnActivePath(node.id);
          const count = counts[node.id];

          // For row 0 and 1, span both columns (centered)
          const shouldSpan = node.row === 0 || node.row === 1;

          return (
            <button
              key={node.id}
              id={`node-${node.id}`}
              onClick={() => onStatusChange(node.id)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium
                border transition-all whitespace-nowrap
                ${
                  isActive
                    ? "bg-neutral-800 border-current shadow-lg"
                    : isInPath
                    ? "bg-neutral-800 border-neutral-700 hover:border-neutral-600"
                    : "bg-neutral-900 border-neutral-700 hover:border-neutral-600"
                }
                ${
                  isActive
                    ? STATUS_COLORS[node.id as keyof typeof STATUS_COLORS]
                        ?.accent || "text-neutral-300"
                    : isInPath
                    ? "text-neutral-300"
                    : "text-neutral-400"
                }
                hover:shadow-md active:scale-95
              `}
              style={{
                gridColumn: shouldSpan ? "1 / -1" : node.column + 1,
                gridRow: node.row + 1,
              }}
            >
              <div className="flex items-center gap-2">
                {/* Icon */}
                <span
                  className={`text-base ${
                    isActive ? "opacity-100" : "opacity-70"
                  }`}
                >
                  {node.icon}
                </span>

                {/* Label with inline count */}
                <span className="whitespace-nowrap">
                  {node.label}
                  {count !== undefined && count > 0 && (
                    <span
                      className={`
                        ml-2 text-xs font-bold px-1.5 py-0.5 rounded
                        ${
                          isActive
                            ? "bg-black/40"
                            : isInPath
                            ? "bg-neutral-950/50 text-neutral-400"
                            : "bg-neutral-950/40 text-neutral-500"
                        }
                      `}
                    >
                      {count}
                    </span>
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
