'use client';

import { useEffect, useRef } from 'react';

interface WanderingButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  clickCount: number;
}

export default function WanderingButton({
  onClick,
  disabled,
  className,
  children,
  clickCount,
}: WanderingButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (clickCount < 30) return;

    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const move = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = 24;
      const rect = wrapper.getBoundingClientRect();
      const w = rect.width || 200;
      const h = rect.height || 60;

      const maxX = vw - w - pad;
      const maxY = vh - h - pad;

      const x = pad + Math.random() * (maxX - pad);
      const y = pad + Math.random() * (maxY - pad);

      wrapper.style.left = `${x}px`;
      wrapper.style.top = `${y}px`;

      const delay = 1200 + Math.random() * 1300;
      timerRef.current = setTimeout(move, delay);
    };

    // initial position (somewhere in corners)
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 24;
    const rect = wrapper.getBoundingClientRect();
    const w = rect.width || 200;
    const h = rect.height || 60;
    const corners = [
      { x: pad, y: pad },
      { x: vw - w - pad, y: pad },
      { x: pad, y: vh - h - pad },
      { x: vw - w - pad, y: vh - h - pad },
    ];
    const start = corners[Math.floor(Math.random() * corners.length)];
    wrapper.style.left = `${start.x}px`;
    wrapper.style.top = `${start.y}px`;

    timerRef.current = setTimeout(move, 800);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [clickCount]);

  return (
    <div
      ref={wrapperRef}
      className="fixed z-50 flex items-center gap-2"
      style={{
        transition: 'all 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
        left: '50%',
        top: '60%',
        transform: 'translate(-50%, -50%)',
      }}
    >
      <button
        onClick={onClick}
        disabled={disabled}
        className={className}
      >
        {children}
      </button>
      <span className="text-3xl animate-wave-hand animate-peek-boo select-none" aria-hidden>
        👋
      </span>
    </div>
  );
}
