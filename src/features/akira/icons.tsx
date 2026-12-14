/** Minimal stroke icons for Akira (currentColor, 20px default). Decorative: aria-hidden. */
type P = { size?: number; className?: string };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const IconClose = ({ size = 20, className }: P) => (<svg {...base(size)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconSend = ({ size = 18, className }: P) => (<svg {...base(size)} className={className} strokeWidth={2.2}><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg>);
export const IconMic = ({ size = 20, className }: P) => (<svg {...base(size)} className={className}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>);
export const IconStop = ({ size = 16, className }: P) => (<svg {...base(size)} className={className} fill="currentColor" stroke="none"><rect x="6" y="6" width="12" height="12" rx="2.5" /></svg>);
export const IconSpeaker = ({ size = 20, className, on }: P & { on?: boolean }) => (
  <svg {...base(size)} className={className}>
    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" />
    {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
  </svg>
);
export const IconRefresh = ({ size = 18, className }: P) => (<svg {...base(size)} className={className}><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" /></svg>);
export const IconArrow = ({ size = 16, className }: P) => (<svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconCheck = ({ size = 14, className }: P) => (<svg {...base(size)} className={className} strokeWidth={2.4}><path d="M5 12.5l4.5 4.5L19 7" /></svg>);
export const IconChevronDown = ({ size = 18, className }: P) => (<svg {...base(size)} className={className}><path d="M6 9l6 6 6-6" /></svg>);
export const IconWhatsApp = ({ size = 18, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z" />
  </svg>
);
