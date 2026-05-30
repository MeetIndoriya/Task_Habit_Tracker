import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'motion/react';


// ─── Vertex Shader ───────────────────────────────────────────────────────────
const VERT_SRC = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// ─── Fragment Shader (Pearlescent Velvet Satin & Smoked Steel) ────────────────
// A brand-new custom fluid shader that models slow-draped silk fabric:
//   - Dark Mode: deep velvet obsidian, royal indigo, and smoked steel ribbons
//   - Luxury Light Mode: Carrara alabaster pearl, warm satin gold, and rose champagne satin
const FRAG_SRC = `
  precision mediump float;

  uniform float u_time;
  uniform vec2  u_resolution;
  uniform float u_theme; // 0.0 = dark mode, 1.0 = luxury light mode
  uniform vec3  u_accent;

  // ── helpers ──────────────────────────────────────────────────────────────
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;

    float t = u_time * 0.38; // Accelerated, highly visible silk ribbon motion

    // Multi-frequency wave equations to form highly elegant silk ribbons
    float wave1 = sin(p.x * 1.6 + t) * cos(p.y * 1.2 - t * 0.6) * 0.45;
    float wave2 = cos(p.x * 2.2 - t * 0.9) * sin(p.y * 1.6 + t * 0.8) * 0.35;
    float wave3 = sin((p.x + p.y) * 2.8 + t * 1.2) * 0.12;

    // Domain warp coordinate space based on wave interactions
    p.x += wave1 + wave3 * 0.4;
    p.y += wave2 - wave1 * 0.2;

    // Calculate light mapping for satin curtains
    float f = sin(p.x * 2.4 + t * 0.4) * cos(p.y * 1.8 - t * 0.3);
    f = 0.5 + 0.5 * f;

    vec3 col;

    if (u_theme > 0.5) {
      // LIGHT MODE: Mint Green & Canvas Alabaster Silk
      vec3 baseWhite = vec3(1.0, 1.0, 1.0); // Pure White
      vec3 softMint  = vec3(0.765, 0.941, 0.824); // Brand Green Soft (#c3f0d2)
      vec3 softPlat  = vec3(0.957, 0.969, 0.965); // Surface Soft (#f4f7f6)

      // Blend color states based on wave frequencies
      col = mix(baseWhite, softPlat, f);
      col = mix(col, softMint, wave1 * 0.45 + 0.25);

      // Inverted vignette: transition beautifully into soft White borders
      float edge = uv.x * (1.0 - uv.x) * uv.y * (1.0 - uv.y);
      edge = pow(edge * 16.0, 0.42);
      col = mix(vec3(1.0, 1.0, 1.0), col, edge);

      // Soft Emerald Shimmering Effect
      float sparkle = hash(uv * (u_time + 7.0) * 15.0);
      if (sparkle > 0.995) {
        col += vec3(0.02, 0.055, 0.035) * (1.0 - uv.y);
      }
    } else {
      // DARK MODE: MongoDB Brand Teal Deep & Dynamic Accent color ribbons
      vec3 baseTeal    = vec3(0.0, 0.08, 0.12); // Deep velvet base (#00141e)
      vec3 brandTeal   = vec3(0.0, 0.16, 0.22); // Smoked teal
      vec3 accentColor = u_accent;              // Dynamic glow accent

      col = mix(baseTeal, brandTeal, f * 0.75);
      col = mix(col, accentColor, wave1 * 0.48 + 0.25);

      // Dark vignette: fade edges to deep teal
      float edge = uv.x * (1.0 - uv.x) * uv.y * (1.0 - uv.y);
      edge = pow(edge * 16.0, 0.38);
      col *= edge;
      col *= 0.85; // Keep it rich and atmospheric
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl: WebGLRenderingContext, vert: string, frag: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vert);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function LiteShaderBackground() {
  const { theme, accentColor } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const accentRef = useRef(accentColor);

  // Keep refs updated so the animation loop can read them with zero overhead or context resets
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Try WebGL; fall back silently (ElegantBackground remains visible underneath)
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;

    const prog = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!prog) return;

    // Full-screen quad
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(prog, 'a_position');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const resLoc  = gl.getUniformLocation(prog, 'u_resolution');
    const themeLoc = gl.getUniformLocation(prog, 'u_theme');
    const accentLoc = gl.getUniformLocation(prog, 'u_accent');

    gl.useProgram(prog);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    let animId: number;
    const startTime = performance.now();

    const resize = () => {
      // Render at half resolution for performance (it's blurry by nature anyway)
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas.width  = Math.floor(window.innerWidth  * dpr * 0.5);
      canvas.height = Math.floor(window.innerHeight * dpr * 0.5);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    const hexToRgb = (hex: string) => {
      const cleanHex = hex.replace('#', '');
      const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
      const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
      const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
      return [r, g, b];
    };

    const render = () => {
      const t = (performance.now() - startTime) / 1000;
      gl.uniform1f(timeLoc, t);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(themeLoc, themeRef.current === 'luxury-light' ? 1.0 : 0.0);

      const [ar, ag, ab] = hexToRgb(accentRef.current || '#00ed64');
      gl.uniform3f(accentLoc, ar, ag, ab);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none"
        style={{
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          opacity: 0.85,
          // Upscale the half-resolution canvas smoothly
          imageRendering: 'auto',
        }}
      />
      {/* Dynamic Blurred Glow Blobs that drift & show beautiful background motion */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          className="absolute rounded-full"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, ${accentColor || '#00ed64'} 8%, transparent) 0%, transparent 70%)`,
            top: "20%",
            left: "15%",
            width: "550px",
            height: "550px",
            filter: "blur(90px)",
          }}
          animate={{
            x: [0, 45, -25, 0],
            y: [0, -55, 35, 0],
            scale: [1, 1.16, 0.92, 1],
          }}
          transition={{
            duration: 22,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute rounded-full"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, ${accentColor || '#00ed64'} 6%, transparent) 0%, transparent 70%)`,
            bottom: "15%",
            right: "10%",
            width: "480px",
            height: "480px",
            filter: "blur(80px)",
          }}
          animate={{
            x: [0, -50, 30, 0],
            y: [0, 45, -45, 0],
            scale: [1, 0.9, 1.12, 1],
          }}
          transition={{
            duration: 26,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 1.5,
          }}
        />
      </div>
    </>
  );
}
