import ActionButton from "./ActionButton";

interface LostButtonProps {
  onClick: () => void;
}

/**
 * Button for marking an AO as "lost"
 */
export default function LostButton({ onClick }: LostButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="danger" title="Perdu">
      Perdu
    </ActionButton>
  );
}
