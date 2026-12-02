import { useEffect } from 'react';
import { Sparkles, Trophy } from 'lucide-react';

const colors = ['#ee8550', '#54a36b', '#f2c14e', '#8a78d6', '#53a9c7'];

export default function Celebration({ title = 'Great work!', message = 'You made progress today.', onClose }) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(timeout);
  }, [onClose]);

  return <div className="celebration-layer" role="status" aria-live="polite" aria-atomic="true">
    <div className="celebration-confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <i key={index} style={{ '--piece': index, '--piece-color': colors[index % colors.length] }} />)}</div>
    <div className="celebration-toast"><span className="celebration-icon"><Trophy size={21} /></span><span><b>{title}</b><small>{message}</small></span><Sparkles className="celebration-sparkle" size={17} /></div>
  </div>;
}
