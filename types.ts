export enum SiteStatus {
  ACTIVE = 'Activo',
  INACTIVE = 'Desactivo',
}

export interface TelecomSite {
  id: string;          // Código
  name: string;        // Nombre de emplazamiento
  type: string;        // Tipo de emplazamiento (Flexible string)
  address: string;     // Dirección
  municipality: string;// Municipio
  province: string;    // Provincia
  cups: string;        // Código Universal del Punto de Suministro
  status: SiteStatus;  // Estado
  notes: string;       // Notas
  powerType?: string;  // Tipo de Alimentación (e.g., 220V, 64V)
  cmcModel?: string;   // Modelo CMC (e.g., Generación 1, Generación 2)
  oldName?: string;    // Nombre Antiguo (e.g. Ex-MoviStar Centro)
  coordinates?: [number, number]; // Latitude, Longitude
}

export interface MapSearchResult {
  title: string;
  address?: string;
  uri?: string;
  rating?: number;
  userRatingCount?: number;
  location?: {
    latitude: number;
    longitude: number;
  };
}

export type ViewMode = 'INVENTORY' | 'SECONDARY_NODES' | 'TELE_POWER_220V' | 'DISCOVERY' | 'ANALYTICS';