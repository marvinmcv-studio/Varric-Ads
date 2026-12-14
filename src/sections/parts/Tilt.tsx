import { useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "../../lib/motion";

/** 3D hover tilt for fine pointers. Base rotation (deg) is kept as the resting pose. */
export function Tilt({ children, rest = 0, className = "" }: { children: ReactNode; rest?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.set(el, { rotationZ: rest, transformPerspective: 900 });
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "expo.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "expo.out" });
    const rz = gsap.quickTo(el, "rotationZ", { duration: 0.8, ease: "expo.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 16); rx(-y * 12); rz(rest * 0.3);
    };
    const leave = () => { rx(0); ry(0); rz(rest); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [rest]);
  return <div ref={ref} className={`will-change-transform ${className}`}>{children}</div>;
}
