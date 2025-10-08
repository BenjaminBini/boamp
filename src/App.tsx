import type { BOAMPError, BOAMPRecord } from "./types/boamp";
import { useEffect, useState } from "react";

import AOTable from "./components/ao/AOTable";
import type { AOTag, AOTracking } from "./services/trackingApi";
import ErrorMessage from "./components/ui/ErrorMessage";
import FilterBanner from "./components/layout/FilterBanner";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import Toast from "./components/ui/Toast";
import AnalyzeButton from "./components/ao/AnalyzeButton";
import DeleteButton from "./components/ao/DeleteButton";
import { getAOsByTag, setAOStatus, discardAO } from "./services/trackingApi";

/**
 * Main BOAMP Viewer Application
 * Bulletin Officiel des Annonces des Marchés Publics
 *
 * Refactored version that:
 * - Fetches AOs only from the database (never directly from BOAMP API)
 * - All AOs displayed are tracked in the database
 * - BOAMP API is only called by the 30-minute sync job
 */
function App() {
  // Store AOs organized by tag
  const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
  const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
  const [inProgressRecords, setInProgressRecords] = useState<BOAMPRecord[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<BOAMPError | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
   * Load all AO data from database (organized by tag)
   */
  const loadAllData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch AOs by tag from database
      const [newAOs, analyzingAOs, inProgressAOs] = await Promise.all([
        getAOsByTag("new"),
        getAOsByTag("analyzing"),
        getAOsByTag("in_progress"),
      ]);

      // Convert tracking data to BOAMPRecord format
      setNewRecords(newAOs.map(trackingToRecord));
      setAnalyzingRecords(analyzingAOs.map(trackingToRecord));
      setInProgressRecords(inProgressAOs.map(trackingToRecord));
    } catch (err) {
      setError(err as BOAMPError);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle setting an AO status (analyzing, in_progress, etc.)
   * Uses optimistic updates to prevent scroll jumping
   */
  const handleSetStatus = async (idweb: string, status: AOTag) => {
    const record = newRecords.find((r) => r.idweb === idweb);
    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Optimistic update: immediately remove from newRecords and add to target list
    const updatedNewRecords = newRecords.filter((r) => r.idweb !== idweb);
    setNewRecords(updatedNewRecords);

    if (status === "analyzing") {
      setAnalyzingRecords((prev) => [record, ...prev]);
    } else if (status === "in_progress") {
      setInProgressRecords((prev) => [record, ...prev]);
    }

    // Make API call in background
    try {
      await setAOStatus(idweb, status, record);
    } catch (err) {
      console.error("Error setting status:", err);

      // Rollback on error: restore the record to newRecords
      setNewRecords((prev) => [record, ...prev]);

      if (status === "analyzing") {
        setAnalyzingRecords((prev) => prev.filter((r) => r.idweb !== idweb));
      } else if (status === "in_progress") {
        setInProgressRecords((prev) => prev.filter((r) => r.idweb !== idweb));
      }

      // Show error to user via toast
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
   * Uses optimistic updates to prevent scroll jumping
   */
  const handleDiscardAO = async (idweb: string) => {
    const record = newRecords.find((r) => r.idweb === idweb);
    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Optimistic update: immediately remove from newRecords
    const updatedNewRecords = newRecords.filter((r) => r.idweb !== idweb);
    setNewRecords(updatedNewRecords);

    // Make API call in background
    try {
      await discardAO(idweb, record);
    } catch (err) {
      console.error("Error discarding AO:", err);

      // Rollback on error: restore the record to newRecords
      setNewRecords((prev) => [record, ...prev]);

      // Show error to user via toast
      setToastMessage(
        `Erreur lors de la suppression: ${
          err instanceof Error ? err.message : "Erreur inconnue"
        }`
      );

      throw err;
    }
  };

  /**
   * Handle removing a tag from an AO (moves it back to 'new' status in database)
   * Uses optimistic updates to prevent scroll jumping
   */
  const handleRemoveTag = async (idweb: string) => {
    // Find the record in either analyzing or inProgress lists
    const analyzingRecord = analyzingRecords.find((r) => r.idweb === idweb);
    const inProgressRecord = inProgressRecords.find((r) => r.idweb === idweb);
    const record = analyzingRecord || inProgressRecord;

    if (!record) {
      console.error("Record not found:", idweb);
      return;
    }

    // Determine which list to remove from
    const isFromAnalyzing = !!analyzingRecord;
    const isFromInProgress = !!inProgressRecord;

    // Optimistic update: immediately remove from source list and add to newRecords
    if (isFromAnalyzing) {
      setAnalyzingRecords((prev) => prev.filter((r) => r.idweb !== idweb));
    } else if (isFromInProgress) {
      setInProgressRecords((prev) => prev.filter((r) => r.idweb !== idweb));
    }

    setNewRecords((prev) => [record, ...prev]);

    // Make API call in background
    try {
      const response = await fetch(`http://localhost:3001/api/ao/${idweb}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to remove tag");
      }
    } catch (err) {
      console.error("Error removing tag:", err);

      // Rollback on error: restore the record to its original list
      if (isFromAnalyzing) {
        setAnalyzingRecords((prev) => [record, ...prev]);
      } else if (isFromInProgress) {
        setInProgressRecords((prev) => [record, ...prev]);
      }

      setNewRecords((prev) => prev.filter((r) => r.idweb !== idweb));

      // Show error to user via toast
      setToastMessage(
        `Erreur lors de la suppression du tag: ${
          err instanceof Error ? err.message : "Erreur inconnue"
        }`
      );

      throw err;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <Header />
        <main className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <LoadingSpinner message="Chargement des annonces..." />
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <Header />
        <main className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <ErrorMessage message={error.message} onRetry={loadAllData} />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />
      <main className="px-4 py-8 mx-auto space-y-8 max-w-7xl sm:px-6 lg:px-8">
        <FilterBanner />

        {/* Tagged AO Tables */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Analyse en cours */}
          <AOTable
            title="Analyse en cours"
            records={analyzingRecords}
            renderActions={(record) => (
              <DeleteButton
                onClick={() => handleRemoveTag(record.idweb)}
                title="Retirer le tag"
              />
            )}
            height="h-96"
            emptyMessage="Aucun AO dans cette catégorie"
          />

          {/* Réponse en cours */}
          <AOTable
            title="Réponse en cours"
            records={inProgressRecords}
            renderActions={(record) => (
              <DeleteButton
                onClick={() => handleRemoveTag(record.idweb)}
                title="Retirer le tag"
              />
            )}
            height="h-96"
            emptyMessage="Aucun AO dans cette catégorie"
          />
        </div>

        {/* Main AO Table */}
        <AOTable
          title="Nouveaux appels d'offres"
          records={newRecords}
          renderActions={(record) => (
            <div className="flex flex-col items-center gap-2">
              <AnalyzeButton
                onClick={() => handleSetStatus(record.idweb, "analyzing")}
              />
              <DeleteButton
                onClick={() => handleDiscardAO(record.idweb)}
                title="Supprimer (blacklist)"
              />
            </div>
          )}
          showDeletedButton={true}
        />
      </main>
      <Footer />

      {/* Toast notification */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="error"
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}

export default App;
