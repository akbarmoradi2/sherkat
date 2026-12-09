/**
 * flag.js — cinematic WebGL cloth simulation of the Lion and Sun flag.
 *
 * Design notes:
 *  - The wave field is a pure function of (x, y, time): seamless by
 *    construction, zero per-frame CPU physics, GPU-friendly.
 *  - Lighting is computed analytically from the wave's partial derivatives,
 *    giving real fabric shading (diffuse + silk sheen + depth cue).
 *  - The flag always covers the viewport (object-fit: cover), with mild
 *    perspective so the surface reads as depth rather than a flat texture.
 *  - Fallbacks: no WebGL / reduced motion / context loss keep the static
 *    poster image (`flag-poster`) fully visible.
 */

const VERT = `
precision highp float;

attribute vec2 aPos;   // flag-local, x in [0,1] (hoist -> fly), y in [0,1] (top -> bottom)
attribute vec2 aUv;

uniform float uTime;
uniform vec2  uHalf;      // NDC half-extents of the flag quad (cover fit)
uniform vec2  uRot;       // perspective rotation angles (y, x)
uniform float uZScale;

varying vec2  vUv;
varying vec3  vNormal;
varying float vDepth;

void main() {
  float x = aPos.x;
  float y = aPos.y;
  float t = uTime;

  // Amplitude grows from the hoist edge toward the free edge.
  float env = 0.16 + 0.84 * smoothstep(0.0, 1.0, x);
  float env2 = smoothstep(0.05, 0.9, x);

  float p1 = x * 6.6  - t * 2.10 + y * 1.15;
  float p2 = x * 12.2 - t * 3.15 - y * 1.60;
  float p3 = x * 3.4  - t * 1.05 + 0.6;

  float w  = env * (0.070 * sin(p1) + 0.032 * sin(p2) + 0.105 * sin(p3));
  float dy = env2 * (0.026 * sin(p1 * 0.9 + 1.35) + 0.012 * sin(p2 * 0.75 + 0.6));

  // Partial derivatives for the surface normal (hoist edge stays calm).
  float dwdx = env * (0.070 * cos(p1) * 6.6 + 0.032 * cos(p2) * 12.2 + 0.105 * cos(p3) * 3.4);
  float dwdy = env * (0.070 * cos(p1) * 1.15 + 0.032 * cos(p2) * (-1.60));
  vec3 normal = normalize(vec3(-dwdx * uZScale, -dwdy * uZScale, 1.0));

  // Map flag-local quad to NDC with cover-fit half-extents.
  vec2 ndc = vec2((aPos.x - 0.5) * 2.0 * uHalf.x,
                  (0.5 - aPos.y) * 2.0 * uHalf.y);
  ndc.y += dy * 2.0 * uHalf.y;
  vec3 p = vec3(ndc, w * uZScale);

  // Mild perspective rotation (scaled down on narrow viewports by uRot).
  float cy = cos(uRot.x), sy = sin(uRot.x);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cx = cos(uRot.y), sx = sin(uRot.y);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);

  // Rotate the normal the same way so lighting follows the surface.
  vec3 n = normal;
  n = vec3(cy * n.x + sy * n.z, n.y, -sy * n.x + cy * n.z);
  n = vec3(n.x, cx * n.y - sx * n.z, sx * n.y + cx * n.z);
  vNormal = n;

  float persp = 1.0 / (1.0 - p.z * 0.16);
  vDepth = p.z;
  vUv = aUv;
  gl_Position = vec4(p.xy * persp, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform sampler2D uTex;

varying vec2  vUv;
varying vec3  vNormal;
varying float vDepth;

void main() {
  vec3 tex = texture2D(uTex, vUv).rgb;
  vec3 N = normalize(vNormal);

  // Key light from the upper left, gentle fill from the front.
  vec3 L = normalize(vec3(-0.42, 0.5, 0.72));
  float diff = max(dot(N, L), 0.0);
  float shade = 0.52 + diff * 0.66;

  // Depth cue: crests catch light, troughs fall into soft shadow.
  shade *= 0.88 + 0.16 * smoothstep(-0.3, 0.3, vDepth);

  // Broad silk sheen.
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(N, H), 0.0), 34.0) * 0.16;

  // Shadows run slightly cooler for a filmic feel.
  float lit = clamp(shade - 0.5, 0.0, 1.0);
  vec3 shadowTint = vec3(0.93, 0.965, 1.05);
  vec3 col = tex * shade * mix(shadowTint, vec3(1.0), lit) + spec * vec3(1.0, 0.97, 0.9);

  gl_FragColor = vec4(col, 1.0);
}
`;

const FLAG_ASPECT = 1050 / 600;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('Flag shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Flag program:', gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

function buildMesh(segX, segY) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let j = 0; j <= segY; j++) {
    for (let i = 0; i <= segX; i++) {
      const x = i / segX;
      const y = j / segY;
      positions.push(x, y);
      // Texture is uploaded with UNPACK_FLIP_Y (t=0 is the image bottom),
      // while y=0 is the top of the flag → invert v.
      uvs.push(x, 1 - y);
    }
  }
  const row = segX + 1;
  for (let j = 0; j < segY; j++) {
    for (let i = 0; i < segX; i++) {
      const a = j * row + i;
      indices.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  return {
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLImageElement} poster shown until the first WebGL frame is ready
 * @returns {{state: string, stop: () => void}}
 */
export function initFlag(canvas, poster) {
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    canvas.dataset.flagState = 'reduced';
    return { state: 'reduced', stop() {} };
  }

  let gl;
  try {
    gl =
      canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) ||
      canvas.getContext('experimental-webgl', { alpha: true, antialias: true });
  } catch (e) {
    gl = null;
  }

  if (!gl) {
    canvas.dataset.flagState = 'fallback';
    return { state: 'fallback', stop() {} };
  }

  const program = createProgram(gl);
  if (!program) {
    canvas.dataset.flagState = 'fallback';
    return { state: 'fallback', stop() {} };
  }

  const mobile = window.innerWidth < 800;
  const mesh = buildMesh(mobile ? 46 : 78, mobile ? 30 : 46);

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

  const uvBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  const aUv = gl.getAttribLocation(program, 'aUv');
  const uTime = gl.getUniformLocation(program, 'uTime');
  const uHalf = gl.getUniformLocation(program, 'uHalf');
  const uRot = gl.getUniformLocation(program, 'uRot');
  const uZScale = gl.getUniformLocation(program, 'uZScale');
  const uTex = gl.getUniformLocation(program, 'uTex');

  /* --- texture (same-origin flag poster) --------------------------------- */
  let textureReady = false;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    textureReady = true;
    canvas.classList.add('is-ready');
    if (poster) poster.classList.add('is-hidden');
  };
  img.src = poster && poster.currentSrc ? poster.currentSrc : 'assets/img/flag-poster-1760.webp';

  /* --- sizing ------------------------------------------------------------- */
  let halfW = 2;
  let halfH = 2;
  let rotY = -0.075;
  let rotX = 0.035;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.5 : 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
      gl.viewport(0, 0, pw, ph);
    }

    const canvasAspect = w / h;
    // Cover-fit: quad must exceed [-1,1] on both axes.
    halfH = Math.max(1, canvasAspect / FLAG_ASPECT);
    halfW = halfH * FLAG_ASPECT / canvasAspect;
    if (halfW < 1) {
      halfW = 1;
      halfH = canvasAspect / FLAG_ASPECT;
    }

    // Perspective must never expose the quad edges: overscan by the max
    // lateral push of the rotation, scaled for the visible crop.
    const narrow = Math.min(1, 2 / (halfW * 2)); // portrait screens rotate less
    rotY = -0.075 * (0.35 + 0.65 * narrow);
    rotX = 0.035;
    const overscanX = 1 + Math.abs(Math.sin(rotY)) * halfW * 0.9 + 0.06;
    const overscanY = 1 + Math.abs(Math.sin(rotX)) * halfH * 0.9 + 0.06;
    halfW *= overscanX;
    halfH *= overscanY;
  }

  resize();

  /* --- render loop -------------------------------------------------------- */
  let rafId = 0;
  let running = false;
  let visible = true;
  let start = performance.now();

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;

    const t = (now - start) / 1000;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    gl.useProgram(program);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uHalf, halfW, halfH);
    gl.uniform2f(uRot, rotY, rotX);
    gl.uniform1f(uZScale, 1.15);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(uTex, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);

    // One successful frame with the texture is enough to hand over.
    if (textureReady && !canvas.classList.contains('is-ready')) {
      canvas.classList.add('is-ready');
      if (poster) poster.classList.add('is-hidden');
    }
  }

  function startLoop() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  const onResize = () => resize();
  window.addEventListener('resize', onResize, { passive: true });

  let io;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) start = performance.now() - 1000; // avoid a jump
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stopLoop();
    canvas.dataset.flagState = 'context-lost';
    if (poster) poster.classList.remove('is-hidden');
  });

  startLoop();
  canvas.dataset.flagState = 'running';

  return {
    state: 'running',
    stop() {
      stopLoop();
      window.removeEventListener('resize', onResize);
      if (io) io.disconnect();
    },
  };
}
