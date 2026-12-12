import VMark from "./VMark";
/** VARRIC (bone, 700) + ADS (gold, 400) — matches their carousel lockup. `mark` prepends the V monogram. */
export default function Wordmark({ className = "", mark = true, tagline = false }: { className?: string; mark?: boolean; tagline?: boolean }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="inline-flex items-center gap-2.5">
        {mark && <VMark className="h-[1.05em] w-auto text-gold" strokeWidth={5} />}
        <span className="font-sans text-[1em] font-bold tracking-[0.02em] text-bone">VARRIC <span className="font-normal text-gold">ADS</span></span>
      </span>
      {tagline && <span className="mt-1.5 font-sans text-[0.42em] font-medium uppercase tracking-[0.28em] text-mute">Estrategia · Sistemas · Resultados</span>}
    </span>
  );
}
