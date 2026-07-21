import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { ReportCategory } from './constants';
import type { Report, ReportStatus, VoteType } from './types';
import type { ReliabilityLevel } from './reliability';

type ReportesFeedRow = {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: ReportCategory;
  creador_id: string;
  lng: number;
  lat: number;
  distancia_m: number | null;
  nivel_fiabilidad: ReliabilityLevel;
  fotos_urls: string[];
  estado: ReportStatus;
  creado_en: string;
  votos_positivos: number;
  votos_negativos: number;
  mi_voto: VoteType | null;
};

function mapRow(row: ReportesFeedRow): Report {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    categoria: row.categoria,
    estado: row.estado,
    nivelFiabilidad: row.nivel_fiabilidad,
    creadoEn: row.creado_en,
    fotosUrls: row.fotos_urls ?? [],
    votosPositivos: row.votos_positivos,
    votosNegativos: row.votos_negativos,
    miVoto: row.mi_voto,
    distanciaM: row.distancia_m,
    lngLat: [row.lng, row.lat],
  };
}

type UseReportsOptions = {
  /** Ubicación del usuario — el feed prioriza los reportes más cercanos primero (PostGIS KNN). */
  userLngLat?: [number, number] | null;
  categoria?: ReportCategory | 'Todos';
  /** "Mis Reportes": solo lo que publicó este usuario, ordenado por fecha (no hace falta ubicación). */
  creadorId?: string | null;
};

export function useReports({ userLngLat = null, categoria = 'Todos', creadorId = null }: UseReportsOptions = {}) {
  return useQuery({
    queryKey: ['reports', userLngLat, categoria, creadorId],
    queryFn: async (): Promise<Report[]> => {
      const { data, error } = await supabase.rpc('reportes_feed', {
        user_lng: userLngLat?.[0] ?? null,
        user_lat: userLngLat?.[1] ?? null,
        categoria_filtro: categoria === 'Todos' ? null : categoria,
        creador_filtro: creadorId,
        limite: 50,
      });
      if (error) throw error;
      return (data as ReportesFeedRow[]).map(mapRow);
    },
  });
}
