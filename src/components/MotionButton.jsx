const PAUSE = 'M4 2H7.4V16H4ZM10.6 2H14V16H10.6Z';
const PLAY = 'M5 2L16 9L5 16Z';

export default function MotionButton({ playing, hidden, onClick }) {
  return (
    <button
      className={hidden ? 'motion is-hidden' : 'motion'}
      type="button"
      aria-label={playing ? 'Pause the motion' : 'Play the motion'}
      onClick={onClick}
    >
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path fill="currentColor" d={playing ? PAUSE : PLAY} />
      </svg>
    </button>
  );
}
