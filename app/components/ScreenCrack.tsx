'use client';

interface ScreenCrackProps {
  visible: boolean;
  buttonExploded: boolean;
}

export default function ScreenCrack({ visible, buttonExploded }: ScreenCrackProps) {
  if (!visible) return null;

  const cracks = [
    { top: '10%', left: '20%', width: '60%', rotate: 25 },
    { top: '30%', left: '10%', width: '70%', rotate: -15 },
    { top: '50%', left: '40%', width: '50%', rotate: 45 },
    { top: '70%', left: '15%', width: '65%', rotate: -35 },
    { top: '20%', left: '60%', width: '35%', rotate: 70 },
    { top: '60%', left: '55%', width: '40%', rotate: -60 },
    { top: '40%', left: '30%', width: '45%', rotate: 10 },
    { top: '80%', left: '25%', width: '55%', rotate: -20 },
  ];

  return (
    <div className="fixed inset-0 z-30 pointer-events-none overflow-hidden">
      {/* Main crack lines */}
      {cracks.map((c, i) => (
        <div
          key={i}
          className={`absolute bg-white/20 ${buttonExploded ? 'animate-crack-spread' : 'opacity-15'}`}
          style={{
            top: c.top,
            left: c.left,
            width: c.width,
            height: '2px',
            transform: `rotate(${c.rotate}deg)`,
            transformOrigin: 'left center',
            opacity: buttonExploded ? undefined : 0.12 + Math.random() * 0.08,
          }}
        />
      ))}

      {/* Fine cracks */}
      {cracks.slice(0, 5).map((c, i) => (
        <div
          key={`fine-${i}`}
          className="absolute bg-white/10"
          style={{
            top: `calc(${c.top} + ${(i % 3) * 3}%)`,
            left: `calc(${c.left} + ${(i % 4) * 5}%)`,
            width: `${20 + (i % 3) * 10}%`,
            height: '1px',
            transform: `rotate(${c.rotate + 30}deg)`,
            transformOrigin: 'left center',
            opacity: 0.08,
          }}
        />
      ))}

      {/* Shimmer spots */}
      {buttonExploded && (
        <>
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/40 rounded-full animate-pulse" />
          <div className="absolute top-2/3 left-3/4 w-3 h-3 bg-white/30 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
          <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white/50 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
        </>
      )}
    </div>
  );
}
