import * as Linking from 'expo-linking';
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

export type RegisterFields = {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  carnetUnico?: string;
  fechaNacimiento?: string; // YYYY-MM-DD
  direccion?: string;
  ubicacionLng?: number;
  ubicacionLat?: number;
};

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fields: RegisterFields) => Promise<void>;
  signOut: () => Promise<void>;
  resendConfirmation: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const emailRedirectTo = Linking.createURL('/auth/callback');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    session,
    loading,
    async signIn(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signUp(fields) {
      const { error } = await supabase.auth.signUp({
        email: fields.email,
        password: fields.password,
        options: {
          emailRedirectTo,
          data: {
            nombre: fields.nombre,
            apellido: fields.apellido,
            carnet_unico: fields.carnetUnico,
            fecha_nacimiento: fields.fechaNacimiento,
            direccion: fields.direccion,
            ubicacion_lng: fields.ubicacionLng,
            ubicacion_lat: fields.ubicacionLat,
          },
        },
      });
      if (error) throw error;
    },
    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    async resendConfirmation(email) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo },
      });
      if (error) throw error;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
