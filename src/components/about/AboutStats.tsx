"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 100, label: "Художников" },
  { value: 3000, label: "Работ в галерее" },
  { value: 12000, label: "Покупателей" },
];

function formatCount(n: number) {
  return n.toLocaleString("ru-RU");
}

function useCountUp(target: number, active: boolean, duration = 1600) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    let start: number | null = null;
    let frame: number;

    const step = (timestamp: number) => {
      if (start === null) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);

  return count;
}

function StatCard({ value, label, active }: { value: number; label: string; active: boolean }) {
  const count = useCountUp(value, active);

  return (
    <div className="text-center border border-[#3D1A0A]/20 py-8 px-4">
      <p className="text-4xl text-[#3D1A0A] mb-2 tabular-nums" style={{ fontFamily: "'Farabee', Georgia, serif" }}>
        {formatCount(count)}+
      </p>
      <p className="text-[#3D1A0A]/60 text-sm tracking-wider">{label}</p>
    </div>
  );
}

export default function AboutStats() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-20">
      {stats.map((s) => (
        <StatCard key={s.label} value={s.value} label={s.label} active={active} />
      ))}
    </div>
  );
}
