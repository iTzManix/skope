import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export function useCategorias() {
  return useQuery({
    queryKey: ['categorias'],
    staleTime: Infinity, // tabla estática (5 filas fijas, ver AGENTS.md "Categorías de reporte")
    queryFn: async () => {
      const { data, error } = await supabase.from('categorias').select('id, nombre_categoria');
      if (error) throw error;
      return data;
    },
  });
}
