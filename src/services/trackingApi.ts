/**
 * API service for AO tracking backend
 */

import type { BOAMPRecord } from '../types/boamp';

const API_BASE_URL = 'http://localhost:3001/api';

export type AOTag = 'new' | 'in_progress' | 'negative_analysis' | 'analyzing' | 'won' | 'lost';

export interface AOTracking {
  idweb: string;
  tag: AOTag | null;
  discarded: number;
  record_data?: BOAMPRecord;
  created_at: string;
  updated_at: string;
}

/**
 * Get tracking info for a specific AO
 */
export async function getAOTracking(idweb: string): Promise<AOTracking | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/ao/${idweb}`);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching AO tracking:', error);
    return null;
  }
}

/**
 * Set a tag for an AO
 */
export async function setAOTag(idweb: string, tag: AOTag, record?: BOAMPRecord): Promise<AOTracking> {
  const response = await fetch(`${API_BASE_URL}/ao/${idweb}/tag`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tag, record }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to set tag');
  }

  return await response.json();
}

/**
 * Mark an AO as discarded
 */
export async function discardAO(idweb: string, record?: BOAMPRecord): Promise<AOTracking> {
  const response = await fetch(`${API_BASE_URL}/ao/${idweb}/discard`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ record }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to discard AO');
  }

  return await response.json();
}

/**
 * Remove tracking info for an AO (reset)
 */
export async function removeAOTracking(idweb: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/ao/${idweb}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to remove tracking');
  }
}

/**
 * Get all AOs with a specific tag
 */
export async function getAOsByTag(tag: AOTag): Promise<AOTracking[]> {
  const response = await fetch(`${API_BASE_URL}/ao/by-tag/${encodeURIComponent(tag)}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch AOs by tag');
  }

  return await response.json();
}

/**
 * Get all discarded AOs (legacy)
 */
export async function getDiscardedAOs(): Promise<AOTracking[]> {
  const response = await fetch(`${API_BASE_URL}/ao/discarded/list`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch discarded AOs');
  }

  return await response.json();
}

export interface BlacklistedAO {
  idweb: string;
  record_data: BOAMPRecord;
  deleted_at: string;
  reason: 'expired' | 'manual';
}

/**
 * Get all blacklisted AOs
 */
export async function getBlacklistedAOs(): Promise<BlacklistedAO[]> {
  const response = await fetch(`${API_BASE_URL}/ao/blacklist`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch blacklisted AOs');
  }

  return await response.json();
}

/**
 * Get restorable blacklisted AOs (those with future deadlines)
 */
export async function getRestorableBlacklistedAOs(): Promise<BlacklistedAO[]> {
  const response = await fetch(`${API_BASE_URL}/ao/blacklist/restorable`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch restorable blacklisted AOs');
  }

  return await response.json();
}

/**
 * Restore an AO from blacklist (only if deadline is in the future)
 */
export async function restoreAO(idweb: string): Promise<{ success: boolean; idweb: string; message: string; record_data: BOAMPRecord }> {
  const response = await fetch(`${API_BASE_URL}/ao/restore/${idweb}`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to restore AO');
  }

  return await response.json();
}

/**
 * Permanently remove an AO from blacklist
 */
export async function permanentlyRemoveFromBlacklist(idweb: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/ao/blacklist/${idweb}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to remove from blacklist');
  }
}

/**
 * Set status for an AO
 */
export async function setAOStatus(idweb: string, status: AOTag, record?: BOAMPRecord): Promise<AOTracking> {
  const response = await fetch(`${API_BASE_URL}/ao/${idweb}/status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status, record }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to set status');
  }

  return await response.json();
}
