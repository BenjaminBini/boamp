import type { BOAMPError, BOAMPRecord } from "../types/boamp";
import { useEffect, useState } from "react";

import { RECORDS_PER_PAGE } from "../constants/filters";
import { setAOStatus } from "../services/trackingApi";

interface UseAOTableResult {
  records: BOAMPRecord[];
  totalCount: number;
  isLoading: boolean;
  error: BOAMPError | null;
  currentPage: number;
  totalPages: number;
  displayedCount: number;
  setCurrentPage: (page: number) => void;
  handleStartAnalysis: (idweb: string) => Promise<void>;
  handleDelete: (idweb: string) => Promise<void>;
  loadRecords: (page: number) => Promise<void>;
}

/**
 * Custom hook for managing AOTable state and operations
 */
export function useAOTable(onTagChange?: () => void): UseAOTableResult {
  const [records, setRecords] = useState<BOAMPRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<BOAMPError | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Load records when page changes
  useEffect(() => {
    loadRecords(currentPage);
  }, [currentPage]);

  /**
   * Load records for a specific page (only "new" AOs from backend)
   */
  const loadRecords = async (page: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:3001/api/ao/new/list?limit=${RECORDS_PER_PAGE}&offset=${
          (page - 1) * RECORDS_PER_PAGE
        }`
      );

      if (!response.ok) {
        throw {
          message: `API request failed: ${response.statusText}`,
          status: response.status,
        };
      }

      const data = await response.json();
      setRecords(data.results);
      setTotalCount(data.total_count);
    } catch (err) {
      setError(err as BOAMPError);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Backfill the current page by fetching the next item
   */
  const backfillPage = async () => {
    try {
      const currentSize = records.length;
      const itemsNeeded = RECORDS_PER_PAGE - currentSize;

      if (itemsNeeded <= 0) return;

      const maxPossibleItems =
        totalCount - (currentPage - 1) * RECORDS_PER_PAGE;

      if (maxPossibleItems <= currentSize) {
        return;
      }

      const nextOffset = (currentPage - 1) * RECORDS_PER_PAGE + currentSize;
      const response = await fetch(
        `http://localhost:3001/api/ao/new/list?limit=${itemsNeeded}&offset=${nextOffset}`
      );

      if (!response.ok) {
        throw new Error(`Backfill failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.results.length > 0) {
        setRecords((prev) => [...prev, ...data.results]);
      }
    } catch (err) {
      console.error("Error backfilling page:", err);
    }
  };

  /**
   * Handle starting analysis for an AO
   */
  const handleStartAnalysis = async (idweb: string) => {
    try {
      const record = records.find((r) => r.idweb === idweb);
      await setAOStatus(idweb, "analyzing", record);

      setRecords((prev) => prev.filter((r) => r.idweb !== idweb));
      setTotalCount((prev) => Math.max(0, prev - 1));

      console.log(`AO ${idweb} marked as analyzing`);

      if (onTagChange) {
        onTagChange();
      }

      setTimeout(() => backfillPage(), 100);
    } catch (err) {
      console.error("Error starting analysis:", err);
      setError({ message: "Erreur lors du démarrage de l'analyse" });
    }
  };

  /**
   * Handle deleting an AO (moves to blacklist)
   */
  const handleDelete = async (idweb: string) => {
    try {
      const record = records.find((r) => r.idweb === idweb);
      // Use discardAO instead of setAOStatus to move to blacklist
      const response = await fetch(`http://localhost:3001/api/ao/${idweb}/discard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ record }),
      });

      if (!response.ok) {
        throw new Error('Failed to discard AO');
      }

      setRecords((prev) => prev.filter((r) => r.idweb !== idweb));
      setTotalCount((prev) => Math.max(0, prev - 1));

      console.log(`AO ${idweb} moved to blacklist`);
    } catch (err) {
      console.error("Error deleting AO:", err);
      setError({ message: "Erreur lors de la suppression de l'AO" });
    }
  };

  const totalPages = Math.ceil(totalCount / RECORDS_PER_PAGE);
  const displayedCount = records.length;

  return {
    records,
    totalCount,
    isLoading,
    error,
    currentPage,
    totalPages,
    displayedCount,
    setCurrentPage,
    handleStartAnalysis,
    handleDelete,
    loadRecords,
  };
}
