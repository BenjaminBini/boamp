import type { BOAMPError, BOAMPRecord } from "./types/boamp";
import { useEffect, useState, useMemo } from "react";

import type { AOTag, AOTracking } from "./services/trackingApi";
import ErrorMessage from "./components/ui/ErrorMessage";
import FilterBanner from "./components/layout/FilterBanner";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import Toast from "./components/ui/Toast";
import GridCard from "./components/ao/GridCard";
import FilterBar from "./components/ui/FilterBar";
import type { PublicationDateFilter, ResponseDateFilter, StatusFilter } from "./components/ui/FilterBar";
import AnalyzeButton from "./components/ao/AnalyzeButton";
import InProgressButton from "./components/ao/InProgressButton";
import NoGoButton from "./components/ao/NoGoButton";
import LostButton from "./components/ao/LostButton";
import WonButton from "./components/ao/WonButton";
import RemoveTagButton from "./components/ao/RemoveTagButton";
import DeleteButton from "./components/ao/DeleteButton";
import { setAOStatus, discardAO } from "./services/trackingApi";
import {
  filterByPublicationDate,
  filterByResponseDate,
  calculatePublicationDateCounts,
  calculateResponseDateCounts,
} from "./utils/dateFilters";
import ColumnContainer from "./components/layout/ColumnContainer";
import SectionTitle from "./components/ui/SectionTitle";

/**
 * Main BOAMP Viewer Application
 * Bulletin Officiel des Annonces des Marchés Publics
 *
 * Refactored version with comprehensive multi-row filter system:
 * - Publication date filter
 * - Response date filter
 * - Status filter with proper state transitions
 */
function App() {
  // Store AOs organized by tag
  const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
  const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
  const [inProgressRecords, setInProgressRecords] = useState<BOAMPRecord[]>([]);
  const [noGoRecords, setNoGoRecords] = useState<BOAMPRecord[]>([]);
  const [lostRecords, setLostRecords] = useState<BOAMPRecord[]>([]);
  const [wonRecords, setWonRecords] = useState<BOAMPRecord[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<BOAMPError | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter state
  const [publicationDateFilter, setPublicationDateFilter] = useState<PublicationDateFilter>("all");
  const [responseDateFilter, setResponseDateFilter] = useState<ResponseDateFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Load all data on mount
  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Convert AOTracking to BOAMPRecord
   */
  const trackingToRecord = (tracking: AOTracking): BOAMPRecord => {
    // If record_data exists, use it. Otherwise create a minimal record from idweb
    if (tracking.record_data) {
      return tracking.record_data;
    }
    // Fallback: create minimal record (should not happen in normal operation)
    return {
      idweb: tracking.idweb,
    } as BOAMPRecord;
  };

  /**
   * Load all AO data from database once
   * Filtering happens on the frontend
   */
  const loadAllData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch ALL tracked AOs from database in a single call
      const response = await fetch('http://localhost:3001/api/ao/all');
      if (!response.ok) {
        throw new Error('Failed to fetch AOs');
      }
      const allTracking: AOTracking[] = await response.json();

      // Organize by tag on the frontend
      const byTag: Record<AOTag, BOAMPRecord[]> = {
        new: [],
        analyzing: [],
        in_progress: [],
        no_go: [],
        lost: [],
        won: [],
      };

      allTracking.forEach((tracking) => {
        if (tracking.tag && byTag[tracking.tag]) {
          byTag[tracking.tag].push(trackingToRecord(tracking));
        }
      });

      // Update state
      setNewRecords(byTag.new);
      setAnalyzingRecords(byTag.analyzing);
      setInProgressRecords(byTag.in_progress);
      setNoGoRecords(byTag.no_go);
      setLostRecords(byTag.lost);
      setWonRecords(byTag.won);
    } catch (err) {
      setError(err as BOAMPError);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle setting an AO status with proper state transitions
   * Uses optimistic updates to prevent scroll jumping
   */
  const handleSetStatus = async (idweb: string, newStatus: AOTag, currentStatus: AOTag | null) => {
    // Find the record in the appropriate list
    let record: BOAMPRecord | undefined;
    let sourceList: BOAMPRecord[] = [];
    let setSourceList: React.Dispatch<React.SetStateAction<BOAMPRecord[]>> = () => {};

    // Determine source list based on current status
    switch (currentStatus) {
      case "new":
        record = newRecords.find((r) => r.idweb === idweb);
        sourceList = newRecords;
        setSourceList = setNewRecords;
        break;
      case "analyzing":
        record = analyzingRecords.find((r) => r.idweb === idweb);
        sourceList = analyzingRecords;
        setSourceList = setAnalyzingRecords;
        break;
      case "in_progress":
        record = inProgressRecords.find((r) => r.idweb === idweb);
        sourceList = inProgressRecords;
        setSourceList = setInProgressRecords;
        break;
      case "no_go":
        record = noGoRecords.find((r) => r.idweb === idweb);
        sourceList = noGoRecords;
        setSourceList = setNoGoRecords;
        break;
      case "lost":
        record = lostRecords.find((r) => r.idweb === idweb);
        sourceList = lostRecords;
        setSourceList = setLostRecords;
        break;
      case "won":
        record = wonRecords.find((r) => r.idweb === idweb);
        sourceList = wonRecords;
        setSourceList = setWonRecords;
        break;
      default:
        console.error("Unknown current status:", currentStatus);
        return;
    }

    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Optimistic update: remove from source list
    const updatedSourceList = sourceList.filter((r) => r.idweb !== idweb);
    setSourceList(updatedSourceList);

    // Add to target list based on new status
    switch (newStatus) {
      case "new":
        setNewRecords((prev) => [record!, ...prev]);
        break;
      case "analyzing":
        setAnalyzingRecords((prev) => [record!, ...prev]);
        break;
      case "in_progress":
        setInProgressRecords((prev) => [record!, ...prev]);
        break;
      case "no_go":
        setNoGoRecords((prev) => [record!, ...prev]);
        break;
      case "lost":
        setLostRecords((prev) => [record!, ...prev]);
        break;
      case "won":
        setWonRecords((prev) => [record!, ...prev]);
        break;
    }

    // Make API call in background
    try {
      await setAOStatus(idweb, newStatus, record);
    } catch (err) {
      console.error("Error setting status:", err);

      // Rollback on error: restore to source list
      setSourceList((prev) => [record!, ...prev]);

      // Remove from target list
      switch (newStatus) {
        case "new":
          setNewRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
        case "analyzing":
          setAnalyzingRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
        case "in_progress":
          setInProgressRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
        case "no_go":
          setNoGoRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
        case "lost":
          setLostRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
        case "won":
          setWonRecords((prev) => prev.filter((r) => r.idweb !== idweb));
          break;
      }

      setToastMessage(
        `Erreur lors du changement de statut: ${
          err instanceof Error ? err.message : "Erreur inconnue"
        }`
      );

      throw err;
    }
  };

  /**
   * Handle discarding an AO (moves to blacklist)
   */
  const handleDiscardAO = async (idweb: string, currentStatus: AOTag | null) => {
    let record: BOAMPRecord | undefined;
    let setSourceList: React.Dispatch<React.SetStateAction<BOAMPRecord[]>> = () => {};

    switch (currentStatus) {
      case "new":
        record = newRecords.find((r) => r.idweb === idweb);
        setSourceList = setNewRecords;
        break;
      case "analyzing":
        record = analyzingRecords.find((r) => r.idweb === idweb);
        setSourceList = setAnalyzingRecords;
        break;
      case "in_progress":
        record = inProgressRecords.find((r) => r.idweb === idweb);
        setSourceList = setInProgressRecords;
        break;
      default:
        console.error("Cannot discard from status:", currentStatus);
        return;
    }

    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Optimistic update
    setSourceList((prev) => prev.filter((r) => r.idweb !== idweb));

    try {
      await discardAO(idweb, record);
    } catch (err) {
      console.error("Error discarding AO:", err);
      setSourceList((prev) => [record!, ...prev]);
      setToastMessage(
        `Erreur lors de la suppression: ${
          err instanceof Error ? err.message : "Erreur inconnue"
        }`
      );
      throw err;
    }
  };

  /**
   * Handle removing a tag (moves back to 'new')
   */
  const handleRemoveTag = async (idweb: string, currentStatus: AOTag | null) => {
    let record: BOAMPRecord | undefined;
    let setSourceList: React.Dispatch<React.SetStateAction<BOAMPRecord[]>> = () => {};

    switch (currentStatus) {
      case "analyzing":
        record = analyzingRecords.find((r) => r.idweb === idweb);
        setSourceList = setAnalyzingRecords;
        break;
      case "in_progress":
        record = inProgressRecords.find((r) => r.idweb === idweb);
        setSourceList = setInProgressRecords;
        break;
      case "no_go":
        record = noGoRecords.find((r) => r.idweb === idweb);
        setSourceList = setNoGoRecords;
        break;
      case "lost":
        record = lostRecords.find((r) => r.idweb === idweb);
        setSourceList = setLostRecords;
        break;
      case "won":
        record = wonRecords.find((r) => r.idweb === idweb);
        setSourceList = setWonRecords;
        break;
      default:
        console.error("Cannot remove tag from status:", currentStatus);
        return;
    }

    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Optimistic update
    setSourceList((prev) => prev.filter((r) => r.idweb !== idweb));
    setNewRecords((prev) => [record!, ...prev]);

    try {
      const response = await fetch(`http://localhost:3001/api/ao/${idweb}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to remove tag");
      }
    } catch (err) {
      console.error("Error removing tag:", err);
      setSourceList((prev) => [record!, ...prev]);
      setNewRecords((prev) => prev.filter((r) => r.idweb !== idweb));
      setToastMessage(
        `Erreur lors de la suppression du tag: ${
          err instanceof Error ? err.message : "Erreur inconnue"
        }`
      );
      throw err;
    }
  };

  // Combine all records
  const allRecords = useMemo(() => {
    return [...newRecords, ...analyzingRecords, ...inProgressRecords, ...noGoRecords, ...lostRecords, ...wonRecords];
  }, [newRecords, analyzingRecords, inProgressRecords, noGoRecords, lostRecords, wonRecords]);

  // Apply all filters
  const filteredRecords = useMemo(() => {
    let records = allRecords;

    // Filter by status
    if (statusFilter !== "all") {
      switch (statusFilter) {
        case "new":
          records = newRecords;
          break;
        case "analyzing":
          records = analyzingRecords;
          break;
        case "in_progress":
          records = inProgressRecords;
          break;
        case "no_go":
          records = noGoRecords;
          break;
        case "lost":
          records = lostRecords;
          break;
        case "won":
          records = wonRecords;
          break;
      }
    }

    // Filter by publication date
    records = filterByPublicationDate(records, publicationDateFilter);

    // Filter by response date
    records = filterByResponseDate(records, responseDateFilter);

    return records;
  }, [
    allRecords,
    newRecords,
    analyzingRecords,
    inProgressRecords,
    noGoRecords,
    lostRecords,
    wonRecords,
    statusFilter,
    publicationDateFilter,
    responseDateFilter,
  ]);

  // Calculate filter counts
  const filterCounts = useMemo(() => {
    // For each status filter option, calculate counts with date filters applied
    const getStatusRecords = (status: StatusFilter): BOAMPRecord[] => {
      let records: BOAMPRecord[] = [];
      switch (status) {
        case "all":
          records = allRecords;
          break;
        case "new":
          records = newRecords;
          break;
        case "analyzing":
          records = analyzingRecords;
          break;
        case "in_progress":
          records = inProgressRecords;
          break;
        case "no_go":
          records = noGoRecords;
          break;
        case "lost":
          records = lostRecords;
          break;
        case "won":
          records = wonRecords;
          break;
      }
      // Apply date filters
      records = filterByPublicationDate(records, publicationDateFilter);
      records = filterByResponseDate(records, responseDateFilter);
      return records;
    };

    const statusCounts: Record<StatusFilter, number> = {
      all: getStatusRecords("all").length,
      new: getStatusRecords("new").length,
      analyzing: getStatusRecords("analyzing").length,
      in_progress: getStatusRecords("in_progress").length,
      no_go: getStatusRecords("no_go").length,
      lost: getStatusRecords("lost").length,
      won: getStatusRecords("won").length,
    };

    // For publication date, use status filter + response date filter
    let recordsForPubDate = allRecords;
    if (statusFilter !== "all") {
      recordsForPubDate = getStatusRecords(statusFilter);
    } else {
      recordsForPubDate = filterByResponseDate(allRecords, responseDateFilter);
    }
    const publicationDateCounts = calculatePublicationDateCounts(recordsForPubDate);

    // For response date, use status filter + publication date filter
    let recordsForRespDate = allRecords;
    if (statusFilter !== "all") {
      recordsForRespDate = getStatusRecords(statusFilter);
    } else {
      recordsForRespDate = filterByPublicationDate(allRecords, publicationDateFilter);
    }
    const responseDateCounts = calculateResponseDateCounts(recordsForRespDate);

    return {
      publicationDate: publicationDateCounts,
      responseDate: responseDateCounts,
      status: statusCounts,
    };
  }, [
    allRecords,
    newRecords,
    analyzingRecords,
    inProgressRecords,
    noGoRecords,
    lostRecords,
    wonRecords,
    statusFilter,
    publicationDateFilter,
    responseDateFilter,
  ]);

  // Helper to determine status for each record
  const getRecordStatus = (record: BOAMPRecord): AOTag | null => {
    if (newRecords.some((r) => r.idweb === record.idweb)) return "new";
    if (analyzingRecords.some((r) => r.idweb === record.idweb)) return "analyzing";
    if (inProgressRecords.some((r) => r.idweb === record.idweb)) return "in_progress";
    if (noGoRecords.some((r) => r.idweb === record.idweb)) return "no_go";
    if (lostRecords.some((r) => r.idweb === record.idweb)) return "lost";
    if (wonRecords.some((r) => r.idweb === record.idweb)) return "won";
    return null;
  };

  // Helper to render actions based on status
  const getRenderActions = (record: BOAMPRecord) => {
    const status = getRecordStatus(record);

    // Status transitions:
    // - From "new" → can go to "analyzing" OR archive
    // - From "analyzing" → can go to "in_progress" OR "no_go"
    // - From "in_progress" → can go to "lost" OR "won"
    // - From "no_go", "lost", "won" → can only remove tag

    switch (status) {
      case "new":
        return (
          <div className="flex flex-wrap items-center gap-2">
            <AnalyzeButton onClick={() => handleSetStatus(record.idweb, "analyzing", status)} />
            <DeleteButton onClick={() => handleDiscardAO(record.idweb, status)} title="Archiver" />
          </div>
        );

      case "analyzing":
        return (
          <div className="flex flex-wrap items-center gap-2">
            <InProgressButton onClick={() => handleSetStatus(record.idweb, "in_progress", status)} />
            <NoGoButton onClick={() => handleSetStatus(record.idweb, "no_go", status)} />
            <RemoveTagButton onClick={() => handleRemoveTag(record.idweb, status)} />
          </div>
        );

      case "in_progress":
        return (
          <div className="flex flex-wrap items-center gap-2">
            <LostButton onClick={() => handleSetStatus(record.idweb, "lost", status)} />
            <WonButton onClick={() => handleSetStatus(record.idweb, "won", status)} />
            <RemoveTagButton onClick={() => handleRemoveTag(record.idweb, status)} />
          </div>
        );

      case "no_go":
      case "lost":
      case "won":
        return (
          <div className="flex flex-wrap items-center gap-2">
            <RemoveTagButton onClick={() => handleRemoveTag(record.idweb, status)} />
          </div>
        );

      default:
        return null;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-950">
        <Header />
        <main className="px-8 py-8 mx-auto max-w-7xl">
          <LoadingSpinner message="Chargement des annonces..." />
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-neutral-950">
        <Header />
        <main className="px-8 py-8 mx-auto max-w-7xl">
          <ErrorMessage message={error.message} onRetry={loadAllData} />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950">
      <Header />
      <main className="px-8 py-8 mx-auto space-y-8 max-w-7xl">
        {/* Filter Banner */}
        <FilterBanner />

        {/* Multi-row Filter System */}
        <FilterBar
          publicationDate={publicationDateFilter}
          responseDate={responseDateFilter}
          status={statusFilter}
          onPublicationDateChange={setPublicationDateFilter}
          onResponseDateChange={setResponseDateFilter}
          onStatusChange={setStatusFilter}
          counts={filterCounts}
        />

        <SectionTitle title="Appels d'Offres" count={filteredRecords.length} />

        <ColumnContainer
          items={filteredRecords}
          keyExtractor={(record) => record.idweb}
          renderItem={(record) => (
            <GridCard
              record={record}
              status={getRecordStatus(record)}
              renderActions={getRenderActions}
            />
          )}
          emptyMessage="Aucun AO ne correspond aux filtres"
        />
      </main>
      <Footer />

      {/* Toast notification */}
      {toastMessage && (
        <Toast message={toastMessage} type="error" onClose={() => setToastMessage(null)} />
      )}
    </div>
  );
}

export default App;
