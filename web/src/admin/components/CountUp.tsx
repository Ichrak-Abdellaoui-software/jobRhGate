import { useEffect, useRef, useState } from 'react';

export default function CountUp({ value = 0, duration = 800 }: { value: number; duration?: number }) {
  const [val, setVal] = useState(0);
  const from = useRef(0);
  const start = useRef<number | null>(null);

  useEffect(() => {
    from.current = val;
    start.current = null;

    const step = (ts: number) => {
      if (!start.current) start.current = ts;
      const p = Math.min(1, (ts - start.current) / duration);
      const next = Math.round(from.current + (value - from.current) * p);
      setVal(next);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span>{val.toLocaleString()}</span>;
}
