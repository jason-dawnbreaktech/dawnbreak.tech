/**
 * A spiral galaxy drawn as points with plain WebGL. The disc turns slowly, leans
 * toward the pointer, and tips over as the page scrolls.
 * Returns undefined when WebGL is unavailable, so the caller can keep its fallback.
 */
const VERTEX = `
attribute vec3 a_position;
attribute vec4 a_look;   // red, green, blue, brightness
attribute vec3 a_star;   // size, twinkle phase, 1 = disc / 0 = background
uniform vec2 u_size, u_center, u_lean;
uniform float u_scale, u_ratio, u_dot, u_turn, u_time, u_tip;
varying vec4 v_color;

mat2 spin(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }

void main() {
  float disc = a_star.z;
  vec3 p = a_position;
  p.xz = spin(u_turn * mix(0.12, 1.0, disc)) * p.xz;
  p.yz = spin(mix(0.0, 0.38, disc) + u_tip * mix(0.3, 1.0, disc) + u_lean.y * 0.16) * p.yz;
  p.xy = spin(-0.3 * disc + u_lean.x * 0.07) * p.xy;
  float depth = 2.6 / (2.6 + p.z);
  vec2 px = mix(u_size * 0.5, u_center, disc) + p.xy * u_scale * depth;
  px += u_lean * vec2(-26.0, 26.0) * depth;
  gl_Position = vec4(px / u_size * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = max(a_star.x * depth * u_ratio * u_dot, 1.0);
  float twinkle = 0.82 + 0.18 * sin(u_time * 1.3 + a_star.y);
  v_color = vec4(a_look.rgb, a_look.a * twinkle);
}`;

const FRAGMENT = `
precision mediump float;
varying vec4 v_color;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float glow = pow(max(1.0 - d, 0.0), 1.6) * v_color.a;
  gl_FragColor = vec4(v_color.rgb * glow, glow);
}`;

const STRIDE = 10;
const TURN_SPEED = 0.03; // radians per second

function makeStars(discStars: number, clouds: number, background: number) {
  let seed = 20241112;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bell = () => (random() + random() + random() + random() - 2) / 2;
  const data: number[] = [];
  const add = (p: number[], color: number[], light: number, size: number, disc: number) =>
    data.push(...p, ...color, light, size, random() * 6.283, disc);

  const core = [1, 0.8, 0.54];
  const arm = [0.68, 0.79, 1];
  const ember = [1, 0.5, 0.3];
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

  /** A place in the disc: a dense centre, then two main arms and two faint ones. */
  const place = (spread: number) => {
    if (random() < 0.14) {
      const r = Math.abs(bell()) * 0.34;
      const a = random() * 6.283;
      return { r, p: [Math.cos(a) * r, bell() * 0.13 * (1 - r), Math.sin(a) * r] };
    }
    const r = 0.1 + random() ** 0.75 * 1.05;
    if (random() < 0.24) {
      const a = random() * 6.283;
      return { r, p: [Math.cos(a) * r, bell() * 0.05, Math.sin(a) * r] };
    }
    const branch = random() < 0.74 ? Math.floor(random() * 2) * Math.PI : (Math.floor(random() * 2) + 0.5) * Math.PI;
    const a = branch + Math.log(r / 0.1) * 2.5 + (bell() * spread) / (0.45 + r * 0.6);
    return { r, p: [Math.cos(a) * r, bell() * 0.035, Math.sin(a) * r] };
  };

  for (let i = 0; i < clouds; i++) {
    const { r, p } = place(0.6);
    add(p, mix(core, arm, Math.min(1, r * 1.7)), 0.05 * (1.2 - r * 0.75), 70 + random() * 120, 1);
  }
  for (let i = 0; i < discStars; i++) {
    const { r, p } = place(1.05);
    const bright = random() ** 22;
    const color = random() < 0.035 && r > 0.25 ? ember : mix(core, arm, Math.min(1, r * 1.5 + bell() * 0.3));
    add(p, color, (0.16 + random() ** 2 * 0.5 + bright) * (1.1 - r * 0.45) * Math.min(1, 0.4 + r * 3), 1.5 + random() * 1.1 + bright * 6, 1);
  }
  for (let i = 0; i < background; i++) {
    const bright = random() ** 12;
    add([(random() - 0.5) * 5, (random() - 0.5) * 4, random() * 1.6 - 0.6], mix(arm, [1, 0.95, 0.88], random()), 0.25 + random() * 0.45 + bright, 1.5 + random() + bright * 4, 0);
  }
  return new Float32Array(data);
}

export function createGalaxy(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const small = Math.min(innerWidth, innerHeight) < 600;
  const stars = small ? makeStars(22000, 320, 500) : makeStars(60000, 520, 1100);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, count] of [['a_position', 3], ['a_look', 4], ['a_star', 3]] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, count, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += count;
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    size: uniform('u_size'), center: uniform('u_center'), lean: uniform('u_lean'), scale: uniform('u_scale'),
    ratio: uniform('u_ratio'), dot: uniform('u_dot'), turn: uniform('u_turn'), time: uniform('u_time'), tip: uniform('u_tip'),
  };

  /** Targets are set from outside; draw() eases toward them. */
  const target = { x: 0, y: 0, scroll: 0 };
  const now = { x: 0, y: 0, scroll: 0 };
  let time = 0;

  const draw = (seconds: number) => {
    time += seconds;
    const ease = 1 - Math.exp(-seconds * 3);
    for (const key of ['x', 'y', 'scroll'] as const) now[key] += (target[key] - now[key]) * ease;
    // It arrives spinning, then settles to a slow turn.
    const turn = time * TURN_SPEED + 1.1 * (1 - Math.exp(-time * 1.1));
    gl.uniform2f(u.lean, now.x, now.y);
    gl.uniform1f(u.turn, turn + now.scroll * 0.9);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.tip, now.scroll * 0.75);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, stars.length / STRIDE);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const tall = w / h < 0.8;
    gl.uniform2f(u.size, w, h);
    // WebGL's y axis points up.
    gl.uniform2f(u.center, w * (tall ? 0.56 : 0.6), h * (tall ? 0.79 : 0.735));
    gl.uniform1f(u.scale, tall ? w * 0.85 : Math.max(w * 0.43, h * 0.56));
    gl.uniform1f(u.ratio, ratio);
    gl.uniform1f(u.dot, Math.min(1.15, Math.max(0.68, w / 1500)));
  };

  return { draw, resize, target };
}
