import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import MotionButton from './components/MotionButton.jsx';
import Rings from './components/Rings.jsx';
import Sky from './components/Sky.jsx';
import { content } from './content.js';

// Keeps hyphenated words such as "real-world" on one line.
const keepTogether = (text) =>
  text
    .split(/(\S+-\S+)/)
    .map((part, index) => (index % 2 ? <span className="nowrap" key={index}>{part}</span> : part));

export default function App() {
  const [playing, setPlaying] = useState(true);
  const [ringsReady, setRingsReady] = useState(false);

  // Visitors who ask for less motion start with still rings. They can press play.
  useEffect(() => {
    const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const follow = () => setPlaying(!lessMotion.matches);
    follow();
    lessMotion.addEventListener('change', follow);
    return () => lessMotion.removeEventListener('change', follow);
  }, []);

  return (
    <div className="page">
      <Sky />
      <header className="top">
        <Logo label={content.brand} />
        <p className="tagline">{content.tagline}</p>
      </header>
      <main className="middle">
        <Rings title={content.title} playing={playing} onReady={setRingsReady} />
        {/* One half of the headline on each side of the rings. */}
        <p className="headline">
          {content.headline.map((half, index) => (
            <span className={index ? 'half right' : 'half left'} key={index}>
              {half.map((line) => (
                <span className="line" key={line}>{line} </span>
              ))}
            </span>
          ))}
        </p>
      </main>
      <footer className="bottom">
        <p className="summary">{keepTogether(content.summary)}</p>
        <div className="end">
          <p className="copyright">{content.copyright}</p>
          <MotionButton playing={playing} hidden={!ringsReady} onClick={() => setPlaying(!playing)} />
        </div>
      </footer>
    </div>
  );
}
