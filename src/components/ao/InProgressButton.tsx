import ActionButton from "./ActionButton";

interface InProgressButtonProps {
  onClick: () => void;
}

/**
 * Button for marking an AO as "in progress" (response in progress)
 */
export default function InProgressButton({ onClick }: InProgressButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="primary" title="Réponse en cours">
      Réponse en cours
    </ActionButton>
  );
}
