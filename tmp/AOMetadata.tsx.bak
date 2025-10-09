import type { BOAMPRecord } from '../../types/boamp';
import MetadataItem from './MetadataItem';
import MetadataDateTimeItem from './MetadataDateTimeItem';

interface AOMetadataProps {
  record: BOAMPRecord;
}

/**
 * Metadata display component for AO summary
 */
export default function AOMetadata({ record }: AOMetadataProps) {
  return (
    <div className="grid grid-cols-1 text-sm md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
      {/* AO ID */}
      <MetadataItem
        label="ID"
        value={record.idweb}
        valueClassName="font-medium text-gray-700"
      />

      {/* Publication date */}
      <MetadataDateTimeItem
        label="Publié"
        date={record.dateparution}
      />

      {/* Response deadline with time below */}
      <MetadataDateTimeItem
        label="Date limite"
        date={record.datelimitereponse}
        showTime
        dateClassName="font-semibold text-gray-900"
      />

      {/* Department */}
      <MetadataItem
        label="Dép"
        value={record.code_departement || []}
        show={record.code_departement && record.code_departement.length > 0}
      />
    </div>
  );
}
