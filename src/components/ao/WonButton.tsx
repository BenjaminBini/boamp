import ActionButton from "./ActionButton";

interface WonButtonProps {
  onClick: () => void;
}

/**
 * Button for marking an AO as "won"
 */
export default function WonButton({ onClick }: WonButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="success" title="Gagné">
      Gagné
    </ActionButton>
  );
}
