import { ExternalLinkIcon } from '../icons';
import Button from '../ui/Button';

interface AOActionsProps {
  idweb: string;
  urlAvis?: string;
  onStartAnalysis?: (idweb: string) => void;
  onDelete?: (idweb: string) => void;
}

/**
 * Action buttons component for AO rows
 */
export default function AOActions({
  idweb,
  urlAvis,
  onStartAnalysis,
  onDelete,
}: AOActionsProps) {
  return (
    <div className="flex items-center justify-between gap-3 pt-3 mt-3 border-t border-gray-100">
      {/* Left side - View full notice button */}
      <div>
        {urlAvis && (
          <Button href={urlAvis} variant="primary" icon={<ExternalLinkIcon />}>
            Voir l'avis complet
          </Button>
        )}
      </div>

      {/* Right side - Action buttons */}
      <div className="flex items-center gap-2">
        {onStartAnalysis && (
          <Button
            variant="success"
            onClick={() => onStartAnalysis(idweb)}
            title="Démarrer l'analyse de cet AO"
          >
            Démarrer l'analyse
          </Button>
        )}

        {onDelete && (
          <Button
            variant="danger"
            onClick={() => onDelete(idweb)}
            title="Supprimer cet AO"
          >
            Supprimer
          </Button>
        )}
      </div>
    </div>
  );
}
