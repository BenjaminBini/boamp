import ActionButton from "./ActionButton";

interface NoGoButtonProps {
  onClick: () => void;
}

/**
 * Button for marking an AO as "no go"
 */
export default function NoGoButton({ onClick }: NoGoButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="warning" title="No go">
      No go
    </ActionButton>
  );
}
