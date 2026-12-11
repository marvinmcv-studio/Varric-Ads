import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "./motion";

/** Scoped GSAP context hook: everything created inside `fn` is reverted on unmount. */
export function useGsap(scope: RefObject<HTMLElement | null>, fn: (ctx: gsap.Context) => void, deps: unknown[] = []) {
  useLayoutEffect(() => {
    if (!scope.current) return;
    const ctx = gsap.context((self) => fn(self), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
