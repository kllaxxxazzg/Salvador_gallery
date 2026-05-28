"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type ParallaxCtx = {
  mx: number;
  my: number;
  scrollY: number;
  reduced: boolean;
};

const ParallaxContext = createContext<ParallaxCtx>({
  mx: 0,
  my: 0,
  scrollY: 0,
  reduced: true,
});

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function HeroParallaxSection({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [mx, setMx] = useState(0);
  const [my, setMy] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  const updateScroll = useCallback(() => {
    const el = ref.current;
    if (!el || reduced) {
      setScrollY(0);
      return;
    }
    const rect = el.getBoundingClientRect();
    const passed = Math.max(0, -rect.top);
    const cap = Math.min(rect.height * 0.75, 420);
    setScrollY(Math.min(passed, cap) * 0.12);
  }, [reduced]);

  useEffect(() => {
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [updateScroll]);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    setMx(Math.max(-1, Math.min(1, nx)));
    setMy(Math.max(-1, Math.min(1, ny)));
  };

  const onMouseLeave = () => {
    setMx(0);
    setMy(0);
  };

  return (
    <ParallaxContext.Provider value={{ mx, my, scrollY, reduced }}>
      <section
        ref={ref}
        className={className}
        style={style}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </section>
    </ParallaxContext.Provider>
  );
}

export function HeroParallaxLayer({
  children,
  className,
  style,
  mouseX = 16,
  mouseY = 10,
  scrollMulX = 0,
  scrollMulY = 0.35,
  translateYCenter = false,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  mouseX?: number;
  mouseY?: number;
  scrollMulX?: number;
  scrollMulY?: number;
  translateYCenter?: boolean;
}) {
  const { mx, my, scrollY, reduced } = useContext(ParallaxContext);
  if (reduced) {
    return (
      <div
        className={className}
        style={{
          ...style,
          ...(translateYCenter ? { transform: "translateY(-50%)" } : {}),
        }}
      >
        {children}
      </div>
    );
  }
  const tx = mx * mouseX + scrollY * scrollMulX;
  const ty = my * mouseY + scrollY * scrollMulY;
  const center = translateYCenter ? "translateY(-50%) " : "";
  return (
    <div
      className={className}
      style={{
        ...style,
        willChange: "transform",
        transform: `${center}translate3d(${tx}px, ${ty}px, 0)`,
        transition: "transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      }}
    >
      {children}
    </div>
  );
}
