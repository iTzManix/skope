import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';

import type { ReportCategory } from './constants';

const MAX_PHOTO_WIDTH = 1600;
const PHOTO_COMPRESSION = 0.7;

async function compressToWebp(uri: string): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: MAX_PHOTO_WIDTH, height: null });
  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({ format: SaveFormat.WEBP, compress: PHOTO_COMPRESSION });
  return result.uri;
}

async function uploadPhoto(uri: string, userId: string, index: number): Promise<string> {
  const webpUri = await compressToWebp(uri);
  const arraybuffer = await fetch(webpUri).then((res) => res.arrayBuffer());
  const path = `${userId}/${Date.now()}-${index}.webp`;

  const { error } = await supabase.storage
    .from('reportes-fotos')
    .upload(path, arraybuffer, { contentType: 'image/webp' });
  if (error) throw error;

  return supabase.storage.from('reportes-fotos').getPublicUrl(path).data.publicUrl;
}

function toPointWkt(lngLat: [number, number]): string {
  return `POINT(${lngLat[0]} ${lngLat[1]})`;
}

export type CreateReportInput = {
  titulo: string;
  descripcion: string;
  categoria: ReportCategory;
  ubicacion: [number, number];
  ubicacionReportero: [number, number] | null;
  fotos: string[];
};

export function useCreateReport() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReportInput) => {
      const userId = session?.user.id;
      if (!userId) throw new Error('No hay sesión activa.');

      const { data: categoriaRow, error: categoriaError } = await supabase
        .from('categorias')
        .select('id')
        .eq('nombre_categoria', input.categoria)
        .single();
      if (categoriaError) throw categoriaError;

      const fotosUrls = await Promise.all(
        input.fotos.map((uri, index) => uploadPhoto(uri, userId, index))
      );

      const { error } = await supabase.from('reportes').insert({
        titulo: input.titulo,
        descripcion: input.descripcion,
        categoria_id: categoriaRow.id,
        creador_id: userId,
        ubicacion: toPointWkt(input.ubicacion),
        ubicacion_reportero: input.ubicacionReportero ? toPointWkt(input.ubicacionReportero) : null,
        fotos_urls: fotosUrls,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });
}
