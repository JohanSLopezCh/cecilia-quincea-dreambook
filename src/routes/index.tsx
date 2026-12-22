import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { InvitationContent } from "@/components/invitation-content";
import { parseSeats } from "@/lib/invitation";
import poster from "@/assets/intro-clear.jpg.asset.json";
import video from "@/assets/intro.mp4.asset.json";
import videoWebm from "@/assets/intro.webm.asset.json";
import music from "@/assets/cree-y-atrevete.mp3.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): {n?: string; c?: string} => ({...(typeof search["n"] === "string" ? {n: search["n"]} : {}), ...(search["c"] !== undefined ? {c: String(search["c"])} : {})}),
  head: () => ({ meta: [
    {title: "Sheilyn Sofía | Mis XV años"},
    {name: "description", content: "Te esperamos en el jardín encantado de Sheilyn Sofía. Miércoles 23 de diciembre de 2026, 8:30 pm."},
    {property: "og:title", content: "Sheilyn Sofía | Mis XV años"},
    {property: "og:description", content: "Una noche mágica, donde un sueño se hace realidad. Acompáñame a celebrar mis XV años."},
    {property: "og:type", content: "website"},
    {name: "twitter:card", content: "summary_large_image"},
  ]}),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const name = search.n?.trim() ?? "Cecilia";
  const seats = parseSeats(search.c ?? "3");
  const [opened, setOpened] = useState(false);
  const [started, setStarted] = useState(false);
  const [flash, setFlash] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const completed = useRef(false);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { setHydrated(true); return () => { if (finishTimer.current) clearTimeout(finishTimer.current); }; }, []);
  useEffect(() => { if (opened) return; const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => {document.body.style.overflow = previous;}; }, [opened]);
  useEffect(() => {
    if (!opened) return;
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) {entry.target.classList.add("is-visible"); observer.unobserve(entry.target);} }, {threshold: .06});
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [opened]);
  useEffect(() => {
    if (!started || opened) return;
    const timer = setTimeout(finish, 20000);
    return () => clearTimeout(timer);
  }, [started, opened]);
  function finish() {
    if (completed.current) return;
    completed.current = true;
    setFlash(true);
    finishTimer.current = setTimeout(() => {setOpened(true); window.scrollTo(0, 0); const audio = audioRef.current; if (audio) {audio.volume = 1; audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));}}, 600);
  }
  async function start() {
    setStarted(true);
    const audio = audioRef.current;
    if (audio) {audio.volume = 0; void audio.play().catch(() => setPlaying(false));}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {finish(); return;}
    const intro = videoRef.current;
    if (!intro) {finish(); return;}
    try {intro.muted = false; intro.currentTime = 0; await intro.play();} catch {finish();}
  }
  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else {audio.pause(); setPlaying(false);}
  }
  return <main className="relative overflow-x-hidden">
    <audio ref={audioRef} src={music.url} loop preload="auto" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
    {!opened && <div className="intro bg-placeholder fixed inset-0 z-50 overflow-hidden">
      <video ref={videoRef} poster={poster.url} playsInline preload="auto" muted onEnded={finish} onError={() => {if (started) finish();}} onTimeUpdate={event => {const media = event.currentTarget; if (started && Number.isFinite(media.duration) && media.duration > 0 && media.currentTime >= media.duration - 1) finish();}} className="absolute inset-0 h-full w-full object-cover"><source src={video.url} type="video/mp4" /><source src={videoWebm.url} type="video/webm" /></video>
      {!started && <><img src={poster.url} alt="Las puertas del jardín encantado de Sheilyn" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" /><div className="intro-controls absolute inset-0 flex flex-col items-center justify-end"><button disabled={!hydrated} onClick={start} className="btn-gold animate-pulse-soft relative rounded-full px-10 py-5 font-serif text-xl font-semibold tracking-[0.15em]">Toca para abrir<span aria-hidden="true" className="animate-twinkle absolute -right-2 -top-2 h-3 w-3 rounded-full bg-gold-light" /><span aria-hidden="true" className="animate-twinkle absolute -bottom-1 left-3 h-2 w-2 rounded-full bg-gold-light" style={{animationDelay: "1s"}} /></button></div></>}
      {flash && <div className="intro-flash absolute inset-0" />}
    </div>}
    {opened && <><button onClick={toggleMusic} aria-label={playing ? "Pausar música" : "Reproducir música"} className="btn-gold fixed bottom-3 right-3 z-50 flex h-10 w-10 items-center justify-center rounded-full"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <><path d="M9 18V5l11-2v13" stroke="currentColor" strokeWidth="2" fill="none" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>}</svg></button><InvitationContent name={name} seats={seats} /></>}
  </main>;
}
