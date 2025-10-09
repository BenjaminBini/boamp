import ActionButton from "./ActionButton";

interface RemoveTagButtonProps {
  onClick: () => void;
}

/**
 * Button for removing a tag from an AO
 */
export default function RemoveTagButton({ onClick }: RemoveTagButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="secondary" title="Retirer le tag">
      Retirer le tag
    </ActionButton>
  );
}
