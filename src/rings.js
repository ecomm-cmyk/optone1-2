// The two crossing rings of words, drawn in 3D with WebGL.

const TURN = Math.PI * 2;
const STEPS = 180; // pieces in each ring
const FONT = (size) => `800 ${size}px Manrope, system-ui, sans-serif`;

const VERTEX = `
attribute vec2 p;
uniform mat3 m;
uniform float t, r, k;
varying vec2 U;
varying float F;
void main() {
  vec3 n = vec3(sin(p.x), 0., cos(p.x));
  vec3 q = m * vec3(n.x * r, p.y * .131 * r, n.z * r);
  F = dot(m * n, normalize(vec3(0., 0., 5.2) - q));
  U = vec2(p.x * .4774648 + t, .5 - p.y * .5);
  gl_Position = vec4(q.x / 1.2, q.y * k / 1.2, 0., (5.2 - q.z) / 5.2);
}`;

// Front: solid white letters. Back: outlined letters on the first ring, grey ones on the second.
const FRAGMENT = `
precision mediump float;
varying highp vec2 U;
varying float F;
uniform sampler2D s;
uniform float side, ring;
void main() {
  if (F * side < 0.) discard;
  vec4 c = texture2D(s, vec2(U.x * side, U.y));
  float e = smoothstep(0., .3, abs(F));
  if (side > 0.) {
    float l = mix(.45, 1., e);
    gl_FragColor = vec4(vec3(c.r * l), max(c.r, c.b * .96 * smoothstep(0., .25, F)));
  } else {
    float a = ring < .5 ? c.g * .85 : c.r * .4;
    a *= mix(.35, 1., e);
    gl_FragColor = vec4(vec3(a), max(a, ring < .5 ? 0. : c.r * .75));
  }
}`;

// The words as a picture. Red holds the solid letters, green their outline, and
// blue a soft edge that keeps crossing words apart.
function drawWords(text) {
  const width = 2048;
  const height = 256;

  const layer = (paint) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    pen.font = FONT(200);
    pen.font = FONT((200 * width) / (pen.measureText(text).width + 92));
    pen.textAlign = 'center';
    pen.fillStyle = '#ffffff';
    pen.strokeStyle = '#ffffff';
    pen.lineJoin = 'round';
    const box = pen.measureText(text);
    const y = height / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    // Drawn three times, so the soft edges continue around the ring.
    for (const x of [-width / 2, width / 2, width * 1.5]) paint(pen, x, y);
    return pen.getImageData(0, 0, width, height).data;
  };

  const solid = layer((pen, x, y) => pen.fillText(text, x, y));
  const outline = layer((pen, x, y) => {
    pen.lineWidth = 5;
    pen.strokeText(text, x, y);
  });
  const soft = layer((pen, x, y) => {
    pen.shadowColor = '#ffffff';
    pen.shadowBlur = 22;
    pen.lineWidth = 26;
    pen.strokeText(text, x, y);
    pen.fillText(text, x, y);
  });

  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = solid[i + 3];
    data[i + 1] = outline[i + 3];
    data[i + 2] = soft[i + 3];
    data[i + 3] = 255;
  }
  return { width, height, data };
}

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// A ring leans towards the viewer, then turns, then rolls. Returned column by column for WebGL.
function rotation(lean, turn, roll) {
  const [a, b, d, e, g, f] = [
    Math.cos(lean), Math.sin(lean), Math.cos(turn), Math.sin(turn), Math.cos(roll), Math.sin(roll),
  ];
  const rows = [
    [g * d, g * e * b - f * a, g * e * a + f * b],
    [f * d, f * e * b + g * a, f * e * a - g * b],
    [-e, d * b, d * a],
  ];
  return [0, 1, 2].flatMap((column) => rows.map((row) => row[column]));
}

// The font must be there before the words are drawn. If it fails, the next font is used.
export const loadFont = (text) => document.fonts.load(FONT(200), text).catch(() => {});

// Draws the rings on a canvas. Returns null when the browser cannot draw in 3D.
export function createRings(canvas, text, { onLost }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  const program = gl && !gl.isContextLost() && createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  const points = [];
  for (let i = 0; i <= STEPS; i++) points.push((i / STEPS) * TURN, -1, (i / STEPS) * TURN, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  if (sharp) {
    const most = gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, most));
  }
  const words = drawWords(text);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, words.width, words.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, words.data);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const uniform = Object.fromEntries(
    ['m', 't', 'r', 'k', 'side', 'ring'].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  let time = 0;
  let last;
  let frame = 0;
  let playing = false;

  const draw = () => {
    if (!canvas.clientWidth) return;
    const scale = Math.min(3, window.devicePixelRatio || 1, 2200 / canvas.clientWidth);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uniform.k, width / height);

    const sway = Math.sin(time * 0.35) * 0.05;
    const rings = [
      { lean: 0.38, roll: -0.5 - sway, radius: 0.99, shift: time * 0.07 + 0.02 },
      { lean: 0.32, roll: 0.4 + sway, radius: 1.03, shift: -time * 0.07 + 0.5 },
    ];
    // Backs first, then fronts.
    for (const side of [-1, 1]) {
      rings.forEach((ring, index) => {
        const turned = rotation(ring.lean + pointer.y * 0.35, pointer.x * 0.4, ring.roll);
        gl.uniformMatrix3fv(uniform.m, false, turned);
        gl.uniform1f(uniform.r, ring.radius);
        gl.uniform1f(uniform.t, ring.shift % 1);
        gl.uniform1f(uniform.side, side);
        gl.uniform1f(uniform.ring, index);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, points.length / 2);
      });
    }
  };

  const tick = (now) => {
    time += Math.min(0.05, (now - (last ?? now)) / 1000);
    last = now;
    pointer.x += (pointer.toX - pointer.x) * 0.05;
    pointer.y += (pointer.toY - pointer.y) * 0.05;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const setPlaying = (on) => {
    if (on === playing) return;
    playing = on;
    last = undefined;
    if (on) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
  };

  const lean = (event) => {
    pointer.toX = event.clientX / window.innerWidth - 0.5;
    pointer.toY = event.clientY / window.innerHeight - 0.5;
  };
  const lost = () => {
    setPlaying(false);
    onLost();
  };

  draw();
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  window.addEventListener('pointermove', lean);
  canvas.addEventListener('webglcontextlost', lost);

  return {
    setPlaying,
    stop() {
      setPlaying(false);
      observer.disconnect();
      window.removeEventListener('pointermove', lean);
      canvas.removeEventListener('webglcontextlost', lost);
    },
  };
}
