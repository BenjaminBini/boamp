/**
 * BOAMP API Response Types
 * Based on Opendatasoft API structure
 */

export interface BOAMPRecord {
  idweb: string;
  id: string;
  contractfolderid: string | null;
  objet: string;
  filename: string;
  famille: string;
  code_departement: string[];
  code_departement_prestation: string;
  famille_libelle: string;
  dateparution: string;
  datefindiffusion: string;
  datelimitereponse: string;
  nomacheteur: string;
  titulaire: string | null;
  perimetre: string;
  type_procedure: string | null;
  procedure_libelle: string;
  nature: string;
  nature_libelle: string;
  etat: string;
  descripteur_code: string[];
  descripteur_libelle: string[];
  type_marche: string[];
  url_avis: string;
  gestion?: string; // JSON string
  donnees?: string; // JSON string
}

export interface BOAMPApiResponse {
  total_count: number;
  results: BOAMPRecord[];
}

export interface BOAMPQueryParams {
  where?: string;
  limit?: number;
  offset?: number;
  order_by?: string;
}

export interface BOAMPError {
  message: string;
  status?: number;
}
