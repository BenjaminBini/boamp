import ActionButton from "./ActionButton";
import Icon from "../ui/Icon";

interface DeleteButtonProps {
  onClick: () => void;
  title?: string;
}

/**
 * Red delete button with trash icon
 */
export default function DeleteButton({
  onClick,
  title = "Supprimer",
}: DeleteButtonProps) {
  return (
    <ActionButton onClick={onClick} variant="danger" title={title}>
      Archiver
    </ActionButton>
  );
}
