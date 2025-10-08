import ActionButton from "./ActionButton";

interface AnalyzeButtonProps {
  onClick: () => void;
}

/**
 * Button for marking an AO as "analyzing"
 */
export default function AnalyzeButton({ onClick }: AnalyzeButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="primary" title="Analyser">
      Analyser
    </ActionButton>
  );
}
