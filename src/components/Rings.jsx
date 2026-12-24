import { useEffect, useRef, useState } from 'react';
import { createRings, loadFont } from '../rings.js';

// The page's title, shown as two turning rings of words. The plain title stays in the
// page for screen readers, and is seen when the browser cannot draw the rings.
export default function Rings({ title, playing, onReady }) {
  const canvas = useRef(null);
  const rings = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const words = title.toUpperCase();
    let stopped = false;
    const show = (on) => {
      setLive(on);
      onReady(on);
    };
    loadFont(words).then(() => {
      if (stopped) return;
      rings.current = createRings(canvas.current, words, { onLost: () => show(false) });
      show(Boolean(rings.current));
    });
    return () => {
      stopped = true;
      rings.current?.stop();
      rings.current = null;
    };
  }, [title, onReady]);

  useEffect(() => rings.current?.setPlaying(playing && live), [playing, live]);

  return (
    <div className={live ? 'rings is-live' : 'rings'}>
      <h1 className="title">{title}</h1>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
