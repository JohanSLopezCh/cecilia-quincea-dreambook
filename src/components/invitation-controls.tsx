import { useEffect, useState, type FormEvent } from "react";
import rose from "@/assets/rose.png.asset.json";
import { countdownAt, confirmationPayload } from "@/lib/invitation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function GuestCard({ name, seats }: { name: string; seats: number }) {
  if (!name) return null;
  return <div className="reveal px-5 pb-10"><div className="glass relative mx-auto w-full max-w-md rounded-3xl px-7 py-10 text-center"><Roses /><p className="text-sm uppercase tracking-widest text-muted-foreground">Esta invitación es para</p><p className="mt-4 break-words font-script text-gold text-5xl leading-tight">{name}</p><p className="mt-4 text-xl">Válida para {seats} {seats === 1 ? "persona" : "personas"}</p></div></div>;
}
function Roses() {
  return <><img src={rose.url} alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute -left-3 -top-3 h-16 w-16" /><img src={rose.url} alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute -right-3 -top-3 h-16 w-16" style={{ transform: "scaleX(-1)" }} /></>;
}
export function Countdown() {
  const [values, setValues] = useState([0, 0, 0, 0]);
  useEffect(() => { const tick = () => setValues(countdownAt(Date.now())); tick(); const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, []);
  return <div className="reveal px-5 text-center"><h2 className="font-script text-gold text-5xl leading-tight sm:text-6xl">Falta poco para la magia</h2><div className="mx-auto mt-8 grid max-w-md grid-cols-4 gap-2.5">{["Días", "Horas", "Minutos", "Segundos"].map((label, index) => <div key={label} className="glass countdown-tile rounded-2xl px-1 py-4"><div key={values[index]} className="countdown-number text-gold text-4xl font-semibold tabular-nums">{String(values[index] ?? 0).padStart(2, "0")}</div><div className="mt-1 text-[0.6rem] uppercase tracking-wider text-muted-foreground">{label}</div></div>)}</div></div>;
}
export function CopyGift() {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(timer); }, [copied]);
  async function copy() { try { await navigator.clipboard.writeText("3014899252"); setCopied(true); setError(false); } catch { setError(true); } }
  return <><button type="button" onClick={copy} className="btn-gold mt-6 rounded-full px-8 py-3 text-base font-semibold">{copied ? "¡Copiada!" : "Copiar llave"}</button><span role="status" className="block text-sm">{error ? "No se pudo copiar. La llave es 3014899252." : ""}</span></>;
}

export function Rsvp({ name, seats }: { name: string; seats: number }) {
  const [guestName, setGuestName] = useState(name);
  const [attendance, setAttendance] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(seats);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const sending = false;
  const [sent, setSent] = useState(false);
  const field = "w-full rounded-xl border border-gold/60 bg-cream/70 px-4 py-3.5 text-lg text-wine placeholder:text-muted-foreground/70 focus:outline-hidden focus:ring-2 focus:ring-gold";
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setError("");
    try {
      confirmationPayload(name, guestName, attendance, guests, seats, message);
      setError("El envío de confirmaciones está pendiente de autorizar el destino.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "No se pudo enviar, intenta de nuevo."); }
  }
  return <div className="reveal px-5"><div className="glass relative mx-auto w-full max-w-md rounded-3xl px-7 py-10 text-center"><Roses /><h2 className="font-script text-gold text-6xl leading-tight sm:text-7xl">Confirma tu asistencia</h2>{sent ? <div className="py-10"><p className="font-script text-gold text-4xl">¡Gracias!</p><p className="mt-2 text-lg">Tu confirmación vuela hacia Sheilyn 🦋</p><button type="button" onClick={() => setSent(false)} className="btn-gold mt-6 rounded-full px-6 py-3 text-lg">Cambiar respuesta</button></div> : <form onSubmit={submit} className="mt-6 space-y-4 text-left"><input aria-label="Tu nombre" placeholder="Tu nombre" value={guestName} onChange={e => setGuestName(e.target.value)} maxLength={80} disabled={sending} className={field} />{attendance && seats > 1 && <div><label id="guests-label" className="mb-1 block text-sm uppercase tracking-widest text-muted-foreground">¿Cuántas personas asistirán?</label><Select value={String(guests)} onValueChange={value => setGuests(Number(value))} disabled={sending}><SelectTrigger aria-labelledby="guests-label" className={`${field} h-auto`}><SelectValue /></SelectTrigger><SelectContent>{Array.from({length: seats}, (_, index) => index + 1).map(count => <SelectItem key={count} value={String(count)}>{count} {count === 1 ? "persona" : "personas"}</SelectItem>)}</SelectContent></Select></div>}<div className="grid grid-cols-2 gap-3">{[true, false].map(value => <button type="button" key={String(value)} disabled={sending} aria-pressed={attendance === value} onClick={() => setAttendance(value)} className={`rounded-xl border px-3 py-3.5 text-base transition ${attendance === value ? "border-gold bg-rose/40 font-semibold shadow-(--shadow-glow)" : "border-gold/50 bg-cream/60"}`}>{value ? "Sí, asistiré" : "No podré asistir"}</button>)}</div><textarea aria-label="Palabras para nuestra quinceañera" placeholder="Déjale unas palabras lindas a nuestra quinceañera" maxLength={500} value={message} onChange={e => setMessage(e.target.value)} disabled={sending} className={`${field} min-h-28`} />{error && <p role="alert" className="text-center text-sm text-destructive">{error}</p>}<button disabled={sending} type="submit" className="btn-gold h-auto w-full rounded-full px-6 py-4 text-lg font-semibold">{sending ? "Enviando…" : "Confirmar asistencia"}</button></form>}</div></div>;
}
