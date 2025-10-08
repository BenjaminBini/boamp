/**
 * Get status badge color based on etat value
 */
export const getStatusColor = (etat: string): string => {
  const statusMap: Record<string, string> = {
    publie: 'bg-green-100 text-green-800',
    archive: 'bg-gray-100 text-gray-800',
    annule: 'bg-red-100 text-red-800',
  };
  return statusMap[etat.toLowerCase()] || 'bg-blue-100 text-blue-800';
};
