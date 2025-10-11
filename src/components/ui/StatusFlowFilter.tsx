import { useEffect, useRef, useState } from "react";

import { STATUS_COLORS } from "../../utils/statusColors";
import type { StatusFilter } from "./FilterBar";

// ============================================================================
// TYPES
// ============================================================================

interface StatusFlowFilterProps {
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  counts: Record<StatusFilter, number>;
}

interface StatusNode {
  id: StatusFilter;
  label: string;
  icon: string;
  row: number; // Vertical position in the grid
  column: number; // Horizontal position in the grid (for branching)
}

interface NodePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PathEndpoints {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

// SVG Path styling
const CORNER_RADIUS = 10;
const SHORT_DROP_DISTANCE = 15; // Distance before horizontal segment in orthogonal paths
const ARROW_SIZE = 6;
const ARROW_GAP = 4; // Gap between path end and arrow

// Stroke styling
const ACTIVE_STROKE_WIDTH = 2;
const INACTIVE_STROKE_WIDTH = 1.5;
const ACTIVE_OPACITY = 1;
const INACTIVE_OPACITY = 1;
// Colors
const ACTIVE_COLOR = "#22c55e"; // green-500
const INACTIVE_COLOR = "#6b7280"; // gray-500

// Minimum horizontal distance to consider paths as "straight"
const STRAIGHT_PATH_THRESHOLD = 1;

// ============================================================================
// DATA CONFIGURATION
// ============================================================================

// Define the flowchart nodes in a vertical layout (excluding "all")
// Following lifecycle: New ↓ Analyzing ↓ (No Go | In Progress) ↓ Won/Lost
const NODES: StatusNode[] = [
  { id: "new", label: "Nouveau", icon: "★", row: 0, column: 1 },
  { id: "analyzing", label: "Analyse", icon: "◆", row: 1, column: 1 },
  { id: "in_progress", label: "En cours", icon: "▶", row: 2, column: 0 },
  { id: "no_go", label: "No go", icon: "⊘", row: 2, column: 2 },
  { id: "won", label: "Gagné", icon: "✓", row: 3, column: 0 },
  { id: "lost", label: "Perdu", icon: "✗", row: 3, column: 1 },
];

// Define connections between nodes (following correct lifecycle)
const CONNECTIONS: Array<{ from: StatusFilter; to: StatusFilter }> = [
  { from: "new", to: "analyzing" },
  { from: "analyzing", to: "in_progress" },
  { from: "analyzing", to: "no_go" },
  { from: "in_progress", to: "won" },
  { from: "in_progress", to: "lost" },
];

// Define all valid paths through the state machine
const STATUS_PATHS: Record<StatusFilter, StatusFilter[]> = {
  all: [],
  new: ["new"],
  analyzing: ["new", "analyzing"],
  no_go: ["new", "analyzing", "no_go"],
  in_progress: ["new", "analyzing", "in_progress"],
  won: ["new", "analyzing", "in_progress", "won"],
  lost: ["new", "analyzing", "in_progress", "lost"],
};

// ============================================================================
// PATH GENERATION HELPERS
// ============================================================================

/**
 * Calculate path endpoints from node positions
 * Paths always go from BOTTOM of source to TOP of target
 */
function calculatePathEndpoints(
  fromPos: NodePosition,
  toPos: NodePosition
): PathEndpoints {
  return {
    startX: fromPos.x, // Center X of source node
    startY: fromPos.y + fromPos.height / 2, // Bottom edge of source node
    endX: toPos.x, // Center X of target node
    endY: toPos.y - toPos.height / 2 - ARROW_SIZE - ARROW_GAP, // Top edge minus arrow
  };
}

/**
 * Generate a straight vertical path (for nodes in same column)
 */
function generateStraightPath(endpoints: PathEndpoints): string {
  const { startX, startY, endX, endY } = endpoints;
  return `M ${startX} ${startY} L ${endX} ${endY}`;
}

/**
 * Generate an orthogonal path with rounded corners
 * Path structure: vertical down → horizontal across → vertical down
 *
 * @param endpoints - Start and end coordinates
 * @param direction - 'left' or 'right' horizontal direction
 */
function generateOrthogonalPath(
  endpoints: PathEndpoints,
  direction: "left" | "right"
): string {
  const { startX, startY, endX, endY } = endpoints;

  // Position horizontal segment close to source for cleaner appearance
  const midY = startY + SHORT_DROP_DISTANCE;
  const verticalBeforeCorner = midY - CORNER_RADIUS;

  // Calculate horizontal segment endpoints based on direction
  const horizontalStart =
    direction === "right" ? startX + CORNER_RADIUS : startX - CORNER_RADIUS;
  const horizontalEnd =
    direction === "right" ? endX - CORNER_RADIUS : endX + CORNER_RADIUS;

  // Build path with rounded corners using quadratic bezier curves (Q)
  // Format: M start L vertical Q corner L horizontal Q corner L vertical
  return `
    M ${startX} ${startY}
    L ${startX} ${verticalBeforeCorner}
    Q ${startX} ${midY} ${horizontalStart} ${midY}
    L ${horizontalEnd} ${midY}
    Q ${endX} ${midY} ${endX} ${midY + CORNER_RADIUS}
    L ${endX} ${endY}
  `
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Generate SVG path based on node positions
 * Returns straight path for aligned nodes, orthogonal for offset nodes
 */
function generateConnectionPath(
  fromPos: NodePosition,
  toPos: NodePosition
): string {
  const endpoints = calculatePathEndpoints(fromPos, toPos);
  const horizontalDistance = Math.abs(endpoints.endX - endpoints.startX);

  // Use straight path if nodes are vertically aligned
  if (horizontalDistance < STRAIGHT_PATH_THRESHOLD) {
    return generateStraightPath(endpoints);
  }

  // Use orthogonal path with appropriate direction
  const direction = endpoints.endX > endpoints.startX ? "right" : "left";
  return generateOrthogonalPath(endpoints, direction);
}

/**
 * Generate SVG path for a downward-pointing arrow
 */
function generateArrowPath(x: number, y: number): string {
  return `M ${x} ${y + ARROW_SIZE + 2}
          L ${x - ARROW_SIZE} ${y - ARROW_SIZE + 2}
          L ${x + ARROW_SIZE} ${y - ARROW_SIZE + 2} Z`;
}

// ============================================================================
// PATH ACTIVATION HELPERS
// ============================================================================

/**
 * Check if a node is on the active path based on current status filter
 */
function isNodeOnActivePath(
  nodeId: StatusFilter,
  status: StatusFilter
): boolean {
  if (status === "all") return false;
  return STATUS_PATHS[status]?.includes(nodeId) || false;
}

/**
 * Check if a connection between two nodes is active
 */
function isConnectionActive(
  from: StatusFilter,
  to: StatusFilter,
  status: StatusFilter
): boolean {
  return isNodeOnActivePath(from, status) && isNodeOnActivePath(to, status);
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * StatusFlowFilter - Vertical state machine visualization for AO status filtering
 *
 * Displays a clean, compact vertical flowchart showing the AO lifecycle from top to bottom.
 * Users can click nodes to filter AOs by status, with visual feedback showing the active path.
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

  // Measure and update node positions whenever layout changes
  useEffect(() => {
    if (!containerRef.current) return;

    const updatePositions = () => {
      const positions: Record<string, NodePosition> = {};

      NODES.forEach((node) => {
        const element = document.getElementById(`node-${node.id}`);
        if (element) {
          const rect = element.getBoundingClientRect();
          const containerRect = containerRef.current!.getBoundingClientRect();

          // Calculate position relative to container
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
      {/* SVG layer for connection lines - positioned behind nodes */}
      {Object.keys(nodePositions).length > 0 && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 0 }}
        >
          {CONNECTIONS.map(({ from, to }) => {
            const fromPos = nodePositions[from];
            const toPos = nodePositions[to];

            if (!fromPos || !toPos) return null;

            const isActive = isConnectionActive(from, to, status);
            const pathD = generateConnectionPath(fromPos, toPos);

            // Calculate arrow position at end of path
            const arrowX = toPos.x;
            const arrowY = toPos.y - toPos.height / 2 - ARROW_SIZE - ARROW_GAP;

            return (
              <g key={`${from}-${to}`}>
                {/* Connection path */}
                <path
                  d={pathD}
                  stroke={isActive ? ACTIVE_COLOR : INACTIVE_COLOR}
                  strokeWidth={
                    isActive ? ACTIVE_STROKE_WIDTH : INACTIVE_STROKE_WIDTH
                  }
                  fill="none"
                  opacity={isActive ? ACTIVE_OPACITY : INACTIVE_OPACITY}
                  strokeLinecap="round"
                />

                {/* Downward-pointing arrow */}
                <path
                  d={generateArrowPath(arrowX, arrowY)}
                  fill={isActive ? ACTIVE_COLOR : INACTIVE_COLOR}
                  opacity={isActive ? ACTIVE_OPACITY : INACTIVE_OPACITY * 1.25}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Clear filter button (top-right corner) */}
      <div className="absolute z-20 top-3 right-3">
        <button
          onClick={() => onStatusChange("all")}
          className={`
            px-3 py-1.5 rounded-lg text-xs font-semibold
            border transition-colors
            ${
              status === "all"
                ? "bg-green-500/20 border-green-500 text-green-400"
                : "bg-neutral-800 border-neutral-700 text-neutral-200 hover:border-neutral-600 hover:text-neutral-300"
            }
          `}
        >
          <div className="flex items-center gap-1.5">
            <span>✕</span>
            <span>Tous ({counts.all})</span>
          </div>
        </button>
      </div>

      {/* Node grid layout - vertical flow with branching */}
      <div
        className="relative grid items-start gap-x-3 gap-y-12"
        style={{
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "repeat(3, auto)",
          zIndex: 10,
          justifyItems: "center",
        }}
      >
        {NODES.map((node) => {
          const isActive = status === node.id;
          const count = counts[node.id];

          // First two rows (New, Analyzing) span both columns for centered alignment
          const shouldSpanColumns = node.row === 0 || node.row === 1;

          return (
            <button
              key={node.id}
              id={`node-${node.id}`}
              onClick={() => onStatusChange(node.id)}
              className={`relative
                px-4 py-2 rounded-lg text-sm font-medium
                hover:shadow-md active:scale-95
                border transition-all whitespace-nowrap
                ${
                  isActive
                    ? `${
                        STATUS_COLORS[node.id as keyof typeof STATUS_COLORS]
                          ?.accent || "text-neutral-300"
                      } bg-neutral-800 border-current shadow-lg`
                    : "text-neutral-100 bg-neutral-800 border-neutral-700 hover:border-neutral-600"
                }
              `}
              style={{
                gridColumn: shouldSpanColumns ? "1 / -1" : node.column + 1,
                gridRow: node.row + 1,
              }}
            >
              <div className="flex items-center gap-2 ">
                {/* Icon */}
                <span className="text-base">{node.icon}</span>

                {/* Label with count badge */}
                <span className=" whitespace-nowrap">
                  {node.label}
                  {count !== undefined && count > 0 && (
                    <span
                      className=" absolute top-0 right-0 translate-x-1/2 -translate-y-1/2
                        ml-2 text-xs font-bold px-1.5 py-0.5 rounded bg-blue-700 text-neutral-200"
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
