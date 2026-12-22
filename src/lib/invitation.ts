export const celebrationDate = "2026-12-23T20:30:00-05:00";

export function parseSeats(value: unknown): number {
  const seats = Number(value);
  return Number.isSafeInteger(seats) && seats > 0 ? Math.min(seats, 100) : 1;
}

export function countdownAt(now: number) {
  const remaining = Math.max(0, new Date(celebrationDate).getTime() - now);
  return [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
}

export function confirmationPayload(invitation: string, name: string, attendance: boolean | null, guests: number, seats: number, message: string) {
  if (!name.trim()) throw new Error("Por favor escribe tu nombre.");
  if (attendance === null) throw new Error("Cuéntanos si podrás asistir.");
  if (attendance && (!Number.isInteger(guests) || guests < 1 || guests > seats)) throw new Error("Elige cuántas personas asistirán.");
  return { invitacion: invitation || null, nombre: name.trim(), asistencia: attendance ? "si" : "no", asistentes: attendance ? guests : 0, cupos: seats, mensaje: message.trim() || null };
}
