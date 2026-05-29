import { useEffect, useRef, useState, type ReactNode } from 'react';

type ChartSize = {
  width: number;
  height: number;
};

type ChartFrameProps = {
  children: (size: ChartSize) => ReactNode;
  fallback?: ReactNode;
};

export function ChartFrame({ children, fallback = null }: ChartFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<ChartSize>({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const updateSize = () => {
      const rect = element.getBoundingClientRect();
      setSize({
        width: Math.max(1, Math.floor(rect.width)),
        height: Math.max(1, Math.floor(rect.height)),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-full min-h-0 w-full min-w-0">
      {size.width > 1 && size.height > 1 ? children(size) : fallback}
    </div>
  );
}
