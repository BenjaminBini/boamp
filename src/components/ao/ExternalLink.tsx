import Icon from "../ui/Icon";

interface ExternalLinkProps {
  href: string;
  title?: string;
}

/**
 * External link button for viewing full AO on BOAMP website
 */
export default function ExternalLink({
  href,
  title = "Voir l'avis complet sur BOAMP (ouvre dans un nouvel onglet)",
}: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="p-1.5 m-auto inline-block text-gray-500 transition-colors duration-150 rounded  hover:text-indigo-600 hover:bg-indigo-50"
      title={title}
      aria-label="Voir l'avis complet sur BOAMP"
      onClick={(e) => e.stopPropagation()}
    >
      <Icon name="external-link" />
    </a>
  );
}
