export function formatDistance(distanciaM: number | null): string | null {
  if (distanciaM === null) return null;
  return distanciaM < 1000 ? `A ${Math.round(distanciaM)}m de ti` : `A ${(distanciaM / 1000).toFixed(1)}km de ti`;
}

// ponytail: nada de Intl.RelativeTimeFormat — el soporte de Intl en Hermes/RN es
// inconsistente entre plataformas (falta en varios builds sin full-icu), así que un
// formateo manual es más portable que depender de esa API del engine.
const DIVISIONS: { amount: number; singular: string; plural: string }[] = [
  { amount: 60, singular: 'segundo', plural: 'segundos' },
  { amount: 60, singular: 'minuto', plural: 'minutos' },
  { amount: 24, singular: 'hora', plural: 'horas' },
  { amount: 7, singular: 'día', plural: 'días' },
  { amount: 4.34524, singular: 'semana', plural: 'semanas' },
  { amount: 12, singular: 'mes', plural: 'meses' },
  { amount: Number.POSITIVE_INFINITY, singular: 'año', plural: 'años' },
];

export function formatRelativeDate(iso: string): string {
  let duration = (Date.now() - new Date(iso).getTime()) / 1000;
  if (duration < 30) return 'Recién';

  for (const division of DIVISIONS) {
    if (duration < division.amount) {
      const value = Math.round(duration);
      return `Hace ${value} ${value === 1 ? division.singular : division.plural}`;
    }
    duration /= division.amount;
  }
  const value = Math.round(duration);
  return `Hace ${value} ${value === 1 ? 'año' : 'años'}`;
}
