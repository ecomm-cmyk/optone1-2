import { useEffect, useRef } from 'react';
import { startSky } from '../sky.js';

// The night sky behind the page. Decoration only.
export default function Sky() {
  const canvas = useRef(null);

  useEffect(() => startSky(canvas.current, canvas.current.parentElement), []);

  return <canvas className="sky" ref={canvas} aria-hidden="true" />;
}
