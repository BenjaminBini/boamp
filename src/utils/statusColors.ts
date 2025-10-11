import type { AOTag } from "../services/trackingApi";

export interface StatusColors {
  border: string;
  borderHover: string;
  badge: string;
  badgeBg: string;
  badgeBorder: string;
  accent: string;
}

/**
 * Color scheme for each AO status
 */
export const STATUS_COLORS: Record<AOTag, StatusColors> = {
  new: {
    border: "border-green-800/50",
    borderHover: "hover:border-green-500/50",
    badge: "text-green-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-green-500",
    accent: "text-green-400",
  },
  analyzing: {
    border: "border-yellow-800/50",
    borderHover: "hover:border-yellow-500/50",
    badge: "text-yellow-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-yellow-500",
    accent: "text-yellow-400",
  },
  in_progress: {
    border: "border-purple-800/50",
    borderHover: "hover:border-purple-500/50",
    badge: "text-purple-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-purple-500",
    accent: "text-purple-400",
  },
  no_go: {
    border: "border-orange-800/50",
    borderHover: "hover:border-orange-500/50",
    badge: "text-orange-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-orange-500",
    accent: "text-orange-400",
  },
  lost: {
    border: "border-red-800/50",
    borderHover: "hover:border-red-500/50",
    badge: "text-red-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-red-500",
    accent: "text-red-400",
  },
  won: {
    border: "border-blue-800/50",
    borderHover: "hover:border-blue-500/50",
    badge: "text-blue-400",
    badgeBg: "bg-neutral-950",
    badgeBorder: "border-blue-500",
    accent: "text-blue-400",
  },
};

/**
 * Get color scheme for a status, with fallback to primary green
 */
export function getStatusColors(status: AOTag | null): StatusColors {
  if (!status) {
    // Default to primary green
    return {
      border: "border-neutral-800",
      borderHover: "hover:border-primary-500/50",
      badge: "text-primary-500",
      badgeBg: "bg-neutral-950",
      badgeBorder: "border-primary-500",
      accent: "text-primary-400",
    };
  }
  return STATUS_COLORS[status];
}
