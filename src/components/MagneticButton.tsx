/**
 * MagneticButton — pill that leans toward the pointer; its label parallaxes a little further.
 * Works as <button> (default), <a> (`as="a"`) or an internal router link (`to="/casos"`); forwards className and native props.
 *
 *   <MagneticButton className="btn btn-gold" onClick={...}>Calcular mi fuga gratis</MagneticButton>
 *   <MagneticButton as="a" href="#faq" className="btn btn-ghost">FAQ</MagneticButton>
 *
 * Only active for fine pointers without reduced motion; otherwise it is a plain button/link.
 */
import { useEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useRouter } from "../router/Router";

type Common = {
  children: ReactNode;
  className?: string;
  /** Inner label wrapper classes (e.g. to lay out an icon + text). */
  innerClassName?: string;
  /** Fraction of the pointer offset the button follows (default 0.35). */
  strength?: number;
};
type AsButton = Common & { as?: "button" } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;
type AsAnchor = Common & { as: "a" } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">;
type AsLink = Common & { as: "link"; to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className" | "href">;
export type MagneticButtonProps = AsButton | AsAnchor | AsLink;

export default function MagneticButton(props: MagneticButtonProps) {
  const { children, className, innerClassName, strength = 0.35, ...rest } = props;
  const ref = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const { navigate } = useRouter();

  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    const ixTo = gsap.quickTo(inner, "x", { duration: 0.6, ease: "power3.out" });
    const iyTo = gsap.quickTo(inner, "y", { duration: 0.6, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength); yTo(dy * strength);
      ixTo(dx * strength * 0.45); iyTo(dy * strength * 0.45);
    };
    const leave = () => {
      gsap.to([el, inner], { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: true });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([el, inner]);
      gsap.set([el, inner], { clearProps: "transform" });
    };
  }, [strength]);

  const label = (
    <span ref={innerRef} className={innerClassName ?? "inline-flex items-center gap-3"}>
      {children}
    </span>
  );

  if (rest.as === "link") {
    const { as: _as, to, onClick, ...a } = rest;
    void _as;
    return (
      <a ref={(n) => { ref.current = n; }} className={className} href={to} {...a}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault(); navigate(to);
        }}>{label}</a>
    );
  }
  if (rest.as === "a") {
    const { as: _as, ...a } = rest;
    void _as;
    return <a ref={(n) => { ref.current = n; }} className={className} {...a}>{label}</a>;
  }
  const { as: _as, type, ...b } = rest as AsButton;
  void _as;
  return <button ref={(n) => { ref.current = n; }} type={type ?? "button"} className={className} {...b}>{label}</button>;
}
