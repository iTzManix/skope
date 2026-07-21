import type { ReportCategory } from './constants';
import type { ReliabilityLevel } from './reliability';

export type ReportStatus = 'pendiente' | 'en_revision' | 'resuelto';
export type VoteType = 'positivo' | 'negativo';

export type Report = {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: ReportCategory;
  estado: ReportStatus;
  nivelFiabilidad: ReliabilityLevel;
  creadoEn: string;
  fotosUrls: string[];
  votosPositivos: number;
  votosNegativos: number;
  miVoto: VoteType | null;
  /** null si no se pidió ubicación de referencia al pedir el feed (ej. "Mis Reportes"). */
  distanciaM: number | null;
  /** [longitud, latitud] — orden que espera MapLibre. */
  lngLat: [number, number];
};
