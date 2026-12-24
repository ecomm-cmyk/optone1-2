import clouds from './assets/clouds-v1.webp';

// The night sky: soft clouds, small stars and a few streaks of light.
// It is drawn once for each screen size and does not move.

// The places of the page's texts, so streaks can stay clear of them.
function textAreas(page, origin) {
  return [...page.querySelectorAll('p, button')].flatMap((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return [...range.getClientRects()].map((box) => ({
      left: box.left - origin.left - 14,
      top: box.top - origin.top - 10,
      right: box.right - origin.left + 14,
      bottom: box.bottom - origin.top + 10,
    }));
  });
}

function drawSky(canvas, page, cloud) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext('2d');
  pen.scale(scale, scale);

  const cover = Math.max(width / cloud.width, height / cloud.height);
  const cloudWidth = cloud.width * cover;
  const cloudHeight = cloud.height * cover;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(cloud, (width - cloudWidth) / 2, (height - cloudHeight) / 2, cloudWidth, cloudHeight);

  // The same "random" numbers every time, so the sky never changes between visits.
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  pen.fillStyle = '#ffffff';
  const stars = Math.round(Math.min(190, 40 + (width * height) / 9000));
  for (let i = 0; i < stars; i++) {
    const size = random();
    pen.globalAlpha = 0.12 + 0.5 * size ** 3;
    pen.beginPath();
    pen.arc(random() * width, random() * height, 0.4 + 0.9 * size * size, 0, 7);
    pen.fill();
  }

  const texts = textAreas(page, canvas.getBoundingClientRect());
  pen.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const left = i % 2 === 1;
    const x = (left ? random() * 0.36 : 0.66 + random() * 0.34) * width;
    const y = (0.5 + random() * 0.22 + (left ? 0.02 : -0.06)) * height;
    const length = (0.008 + random() * 0.03) * Math.max(width, 700);
    const drop = length * (left ? 0.13 : -0.13);
    const top = Math.min(y, y + drop);
    const bottom = Math.max(y, y + drop);
    if (texts.some((t) => x < t.right && x + length > t.left && top < t.bottom && bottom > t.top)) continue;

    const fade = pen.createLinearGradient(x, y, x + length, y + drop);
    fade.addColorStop(left ? 0 : 1, 'rgba(255, 255, 255, 0)');
    fade.addColorStop(left ? 1 : 0, 'rgba(255, 255, 255, 0.75)');
    pen.globalAlpha = 0.25 + random() * 0.6;
    pen.strokeStyle = fade;
    pen.lineWidth = 0.8 + random();
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x + length, y + drop);
    pen.stroke();
  }
}

// Draws the sky and keeps it fitting the page. Returns a function that stops this.
export function startSky(canvas, page) {
  const cloud = new Image();
  cloud.src = clouds;
  const observer = new ResizeObserver(() => drawSky(canvas, page, cloud));
  let stopped = false;
  // The texts can move when their font arrives, so the sky waits for it.
  Promise.all([cloud.decode(), document.fonts.ready]).then(
    () => {
      if (!stopped) observer.observe(canvas);
    },
    () => {}, // without the picture, the page stays plain black
  );
  return () => {
    stopped = true;
    observer.disconnect();
  };
}
