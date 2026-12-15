"use client";
import { useCallback, useEffect, useRef, type ElementType, type ComponentPropsWithoutRef, type Ref } from "react";

type Props<T extends ElementType> = {
  as?: T;
  threshold?: number;
  rootMargin?: string;
  ref?: Ref<HTMLElement> | ((el: HTMLElement | null) => void);
} & Omit<ComponentPropsWithoutRef<T>, "ref">;

/** Marks a container as in view once, driving CSS [data-reveal] transitions on its children. */
export function Reveal<T extends ElementType = "div">({ as, threshold = 0.18, rootMargin = "0px 0px -8% 0px", ref: externalRef, ...rest }: Props<T>) {
  const Tag = (as ?? "div") as ElementType;
  const inner = useRef<HTMLElement | null>(null);
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      inner.current = el;
      if (typeof externalRef === "function") externalRef(el);
      else if (externalRef && "current" in externalRef) (externalRef as { current: HTMLElement | null }).current = el;
    },
    [externalRef],
  );
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.dataset.inview = "true";
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.inview = "true";
          io.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);
  return <Tag ref={setRef} data-inview="false" {...rest} />;
}
