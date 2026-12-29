import { useMemo } from 'react';
export function CelebrationEffect({ token }: { token: number }) {
  const particles = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ id: i, symbol: ['⭐','✨','🌟','💫'][i % 4], left: `${10 + Math.random() * 80}%`, top: `${28 + Math.random() * 48}%`, delay: `${Math.random() * .35}s` })), [token]);
  return <div className="absolute inset-0 pointer-events-none overflow-visible" aria-hidden="true">{particles.map(p => <span key={`${token}-${p.id}`} className="star-particle" style={{ left: p.left, top: p.top, animationDelay: p.delay }}>{p.symbol}</span>)}</div>;
}
