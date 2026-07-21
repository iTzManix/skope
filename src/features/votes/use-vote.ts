import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';

import type { VoteType } from '../reports/types';

type VoteInput = {
  reporteId: string;
  tipoVoto: VoteType;
  /** Voto actual del usuario en este reporte, si ya tenía uno — permite destogglear. */
  miVotoActual: VoteType | null;
};

export function useVote() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reporteId, tipoVoto, miVotoActual }: VoteInput) => {
      const usuarioId = session?.user.id;
      if (!usuarioId) throw new Error('No hay sesión activa.');

      if (miVotoActual === tipoVoto) {
        const { error } = await supabase
          .from('votos_vecinos')
          .delete()
          .eq('reporte_id', reporteId)
          .eq('usuario_id', usuarioId);
        if (error) throw error;
        return;
      }

      const { error } = await supabase
        .from('votos_vecinos')
        .upsert(
          { reporte_id: reporteId, usuario_id: usuarioId, tipo_voto: tipoVoto },
          { onConflict: 'reporte_id,usuario_id' }
        );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });
}
