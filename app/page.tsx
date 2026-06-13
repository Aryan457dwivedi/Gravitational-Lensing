"use client";

import { useEffect, useRef } from "react";

// ── Dot Matrix Background ─────────────────────────────────────────────────────
function useDotMatrix(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, dots: any[] = [];
    let mx = -9999, my = -9999, pmx = -9999, pmy = -9999;
    let offscreen: HTMLCanvasElement, offCtx: CanvasRenderingContext2D;
    let animId = 0;

    const SPACING = 18, DOT_R = 1.0, BASE_OPA = 0.12, ACTIVE_OPA = 0.95;
    const REPEL_DIST = 160, REPEL_FORCE = 70, COLOR_DIST = 200;
    const MOVE_SPD = 0.016, RETURN_SPD = 0.013;

    const BLOBS = [
      { fx: 0.08, fy: 0.92, r: 0.48, rgb: [130, 90, 255] },
      { fx: 0.32, fy: 1.05, r: 0.52, rgb: [80, 110, 255] },
      { fx: 0.55, fy: 1.05, r: 0.52, rgb: [60, 140, 245] },
      { fx: 0.78, fy: 0.90, r: 0.48, rgb: [40, 190, 200] },
      { fx: 0.95, fy: 0.72, r: 0.38, rgb: [30, 210, 180] },
      { fx: 0.15, fy: 0.72, r: 0.36, rgb: [160, 70, 255] },
    ];

    function buildAurora() {
      offscreen = document.createElement("canvas");
      offscreen.width = W; offscreen.height = H;
      offCtx = offscreen.getContext("2d")!;
      offCtx.fillStyle = "#000";
      offCtx.fillRect(0, 0, W, H);
      for (const bl of BLOBS) {
        const cx = bl.fx * W, cy = bl.fy * H;
        const rad = bl.r * Math.max(W, H);
        const gr = offCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const [r, g, b] = bl.rgb;
        gr.addColorStop(0,   `rgba(${r},${g},${b},0.85)`);
        gr.addColorStop(0.5, `rgba(${r},${g},${b},0.35)`);
        gr.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        offCtx.fillStyle = gr;
        offCtx.globalCompositeOperation = "lighter";
        offCtx.fillRect(0, 0, W, H);
      }
      offCtx.globalCompositeOperation = "source-over";
    }

    function buildGrid() {
      dots = [];
      const cols = Math.ceil(W / SPACING) + 1;
      const rows = Math.ceil(H / SPACING) + 1;
      const ox = (W % SPACING) / 2;
      const oy = (H % SPACING) / 2;
      const imgData = offCtx.getImageData(0, 0, W, H);
      const pw = imgData.width;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = ox + i * SPACING;
          const y = oy + j * SPACING;
          const px = Math.min(Math.floor(x), W - 1);
          const py = Math.min(Math.floor(y), H - 1);
          const id = (py * pw + px) * 4;
          dots.push({
            ox: x, oy: y, cx: x, cy: y, tx: x, ty: y,
            r: imgData.data[id],
            g: imgData.data[id + 1],
            b: imgData.data[id + 2],
          });
        }
      }
    }

    function setup() {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = W * dpr;
      canvas!.height = H * dpr;
      ctx!.scale(dpr, dpr);
      buildAurora();
      buildGrid();
    }

    function smoothStep(t: number) { return t * t * (3 - 2 * t); }

    function draw() {
      ctx!.fillStyle = "#000";
      ctx!.fillRect(0, 0, W, H);

      const vx = mx - pmx, vy = my - pmy;
      const vlen = Math.sqrt(vx * vx + vy * vy);
      const ndx = vlen > 0.5 ? vx / vlen : 0;
      const ndy = vlen > 0.5 ? vy / vlen : 0;
      const moving = vlen > 0.5;

      for (const d of dots) {
        const dox = d.ox - mx, doy = d.oy - my;
        const distO = Math.sqrt(dox * dox + doy * doy);

        if (distO < REPEL_DIST && distO > 0.01) {
          const proximity = smoothStep(1 - distO / REPEL_DIST);
          let pushX, pushY;
          if (moving) {
            const dotToCursorX = -dox / distO, dotToCursorY = -doy / distO;
            const alignment = dotToCursorX * ndx + dotToCursorY * ndy;
            const ahead = Math.max(0, alignment);
            const blendX = (dox / distO) * (1 - ahead * 0.6) + (-ndx) * (ahead * 0.6);
            const blendY = (doy / distO) * (1 - ahead * 0.6) + (-ndy) * (ahead * 0.6);
            pushX = blendX * REPEL_FORCE * proximity;
            pushY = blendY * REPEL_FORCE * proximity;
          } else {
            pushX = (dox / distO) * REPEL_FORCE * proximity * 0.3;
            pushY = (doy / distO) * REPEL_FORCE * proximity * 0.3;
          }
          d.tx = d.ox + pushX;
          d.ty = d.oy + pushY;
        } else {
          d.tx = d.ox;
          d.ty = d.oy;
        }

        const toOrigin = Math.abs(d.tx - d.ox) < 0.1 && Math.abs(d.ty - d.oy) < 0.1;
        const spd = toOrigin ? RETURN_SPD : MOVE_SPD;
        d.cx += (d.tx - d.cx) * spd;
        d.cy += (d.ty - d.cy) * spd;

        const dcx = mx - d.cx, dcy = my - d.cy;
        const distC = Math.sqrt(dcx * dcx + dcy * dcy);
        const t = Math.max(0, 1 - distC / COLOR_DIST);
        const factor = smoothStep(t);
        const opacity = BASE_OPA + factor * (ACTIVE_OPA - BASE_OPA);

        let fr, fg, fb;
        if (factor > 0.001 && (d.r > 8 || d.g > 8 || d.b > 8)) {
          const blend = Math.pow(factor, 0.6);
          fr = Math.round(255 * (1 - blend) + d.r * blend);
          fg = Math.round(255 * (1 - blend) + d.g * blend);
          fb = Math.round(255 * (1 - blend) + d.b * blend);
        } else {
          fr = fg = fb = 255;
        }

        ctx!.beginPath();
        ctx!.arc(d.cx, d.cy, DOT_R, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${fr},${fg},${fb},${opacity})`;
        ctx!.fill();
      }

      pmx = mx; pmy = my;
      animId = requestAnimationFrame(draw);
    }

    const onMM = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
    const onML = () => { mx = -9999; my = -9999; };
    const onTM = (e: TouchEvent) => {
      e.preventDefault();
      mx = e.touches[0].clientX;
      my = e.touches[0].clientY;
    };
    const onTE = () => { mx = -9999; my = -9999; };

    window.addEventListener("mousemove", onMM);
    window.addEventListener("mouseleave", onML);
    window.addEventListener("touchmove", onTM, { passive: false });
    window.addEventListener("touchend", onTE);
    window.addEventListener("resize", setup);

    setup();
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMM);
      window.removeEventListener("mouseleave", onML);
      window.removeEventListener("touchmove", onTM);
      window.removeEventListener("touchend", onTE);
      window.removeEventListener("resize", setup);
    };
  }, []);
}

// ── Black Hole Shaders ────────────────────────────────────────────────────────
const VS = `#version 300 es
precision highp float;
in vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0., 1.); }`;

// Ghostty-style: ambient Lissajous drift, tilted edge-on disk,
// weak-field lensing (α = θE²/r), Keplerian streaks, doppler beaming.
// No mouse uniforms — the hole lives and breathes on its own.
const FS = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2  u_res;
uniform float u_time;

#define PI  3.14159265358979
#define TAU 6.28318530718

// ── tunables (ghostty-blackhole parity) ──────────────────────────────────────
const float HOLE_RADIUS  = 0.072;   // event horizon, fraction of canvas height
const float LENS_STRENGTH = 0.220;  // Einstein radius
const float DISK_GAIN    = 1.10;    // accretion disk brightness multiplier
const float DISK_TILT    = 0.48;    // disk tilt, radians (edge-on feel)
const float DRIFT_SPEED  = 1.0;     // Lissajous rate multiplier

// ── helpers ──────────────────────────────────────────────────────────────────
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i),              hash21(i + vec2(1,0)), f.x),
    mix(hash21(i + vec2(0,1)), hash21(i + vec2(1,1)), f.x),
    f.y);
}

// rotate 2-D vector by angle a
vec2 rot2(vec2 v, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c*v.x - s*v.y, s*v.x + c*v.y);
}

// mirror-repeat UV so lensed samples never run off-edge
vec2 mirrorUV(vec2 u) { return 1.0 - abs(1.0 - mod(u, 2.0)); }

// doppler beaming: q.x < 0 → approaching → bright-blue
// returns 0.0 (receding) … 1.0 (approaching)
float doppler(vec2 q, float r) {
  return smoothstep(1.0, -1.0, q.x / max(r, 1e-5));
}

// blackbody disk palette matching ghostty-blackhole exactly:
//   approaching side → blue-white, receding/outer → orange-red
vec3 diskPalette(float heat) {
  vec3 cool = vec3(1.00, 0.38, 0.08);
  vec3 mid  = vec3(1.00, 0.80, 0.45);
  vec3 hot  = vec3(0.85, 0.90, 1.00);
  return heat < 0.5
    ? mix(cool, mid, heat * 2.0)
    : mix(mid,  hot, heat * 2.0 - 1.0);
}

// ── star field sampled by the lensed UV ──────────────────────────────────────
// We use the dot-matrix canvas as background "sky."
// Since we're in a WebGL canvas (not a terminal), we synthesise a sparse
// star field instead — same role as iChannel0 in ghostty-blackhole.
float h1f(float n){ return fract(sin(n)*43758.5453); }

vec3 starCell(vec2 uv, float sc, float thr, float seed) {
  vec2 cell = floor(uv * sc);
  vec2 lc   = fract(uv * sc) - 0.5;
  float b   = hash21(cell + seed);
  if (b < thr) return vec3(0.0);
  vec2 d    = lc - (vec2(hash21(cell + seed*0.31), hash21(cell + seed*0.57)) - 0.5)*0.7;
  float dist = length(d);
  float sz   = 0.001 + pow(b, 5.0) * 0.012;
  float lum  = pow(max(h1f(b*7.31+0.1), 0.001), -1.0/1.35) * 0.018;
  // spectral tint: brighter → bluer
  vec3 tint  = b > 0.97 ? vec3(0.80,0.88,1.00)
             : b > 0.94 ? vec3(0.96,0.97,1.00)
             :             vec3(1.00,0.95,0.85);
  float core  = exp(-dist*dist / (sz*sz*0.18) * 32.0) * lum * 28.0;
  float bloom = exp(-dist*dist / (sz*sz*6.0)) * lum * 0.7;
  float tw    = 0.90 + 0.07*sin(u_time*1.3 + h1f(b*11.3)*TAU)
                     + 0.03*sin(u_time*3.2 + h1f(b*7.1)*TAU);
  return tint * (core + bloom) * tw;
}

vec3 starField(vec2 uv) {
  vec3 c = vec3(0.0);
  c += starCell(uv,  13.0, 0.988, 0.000) * 4.2;
  c += starCell(uv,  28.0, 0.974, 0.618) * 2.3;
  c += starCell(uv,  56.0, 0.960, 1.618) * 1.3;
  c += starCell(uv, 115.0, 0.948, 2.618) * 0.6;
  // faint milky nebula band
  float band = exp(-pow((uv.y - 0.45 - uv.x*0.10)*10.0, 2.0));
  float nb   = vnoise(uv*2.8 + vec2(0.3,0.1));
  c += vec3(0.003, 0.002, 0.001) * band * nb * nb;
  return c;
}

// ── main ─────────────────────────────────────────────────────────────────────
void main() {
  vec2  res  = u_res;
  vec2  uv   = gl_FragCoord.xy / res;
  float asp  = res.x / res.y;
  float t    = u_time * DRIFT_SPEED;

  // ── Lissajous drift (self-contained, ghostty-blackhole style) ────────────
  // Hole stays in the upper-centre region of the canvas, drifts slowly
  // on incommensurate frequencies so it never repeats.
  vec2 center = vec2(
    0.50 + (0.20 * sin(t * 0.21) + 0.04 * sin(t * 0.083)),
    0.52 + (0.16 * sin(t * 0.157 + 2.0) + 0.04 * sin(t * 0.117))
  );
  // restlessness wobble
  center += vec2(
    0.022 * sin(t * 0.83) + 0.011 * sin(t * 1.31),
    0.016 * sin(t * 1.03 + 1.0)
  );

  float rh     = HOLE_RADIUS;          // event horizon radius (screen-height units)
  float thetaE = LENS_STRENGTH;        // Einstein radius

  // aspect-corrected offset from hole centre
  vec2  p = (uv - center) * vec2(asp, 1.0);
  float r = length(p);
  vec2  dir = r > 1e-4 ? p / r : vec2(1.0, 0.0);

  // ── gravitational lensing — weak-field α = θE²/r ─────────────────────────
  // Gaussian window: far field stays readable, near field flips for
  // the mirrored secondary image a real Schwarzschild lens produces.
  float defl = (thetaE * thetaE / max(r, 1e-4)) * exp(-r * r * 4.0);

  // 3-channel chromatic aberration: blue bends slightly more than red
  vec3 sky;
  for (int i = 0; i < 3; i++) {
    float k   = 1.0 + (float(i) - 1.0) * 0.035;
    vec2  sp  = p - dir * defl * k;
    vec2  suv = mirrorUV(center + sp / vec2(asp, 1.0));
    sky[i]    = starField(suv)[i];
  }

  // ── event horizon: hard shadow ────────────────────────────────────────────
  float shadow = smoothstep(rh, rh * 1.03, r);
  sky *= shadow * smoothstep(rh, rh * 1.55, r);

  vec3 col = sky;

  // ── accretion disk — tilted, near edge-on ────────────────────────────────
  vec2 pd = rot2(p, DISK_TILT);
  // squash y → disk seen near edge-on (ghostty: pd.y / 0.30)
  vec2  q  = vec2(pd.x, pd.y / 0.28);
  float rd = length(q);

  float rin  = rh * 1.42;
  float rout = rh * 4.40;
  float band = smoothstep(rin, rin * 1.28, rd)
             * (1.0 - smoothstep(rout * 0.52, rout, rd));

  if (band > 0.001) {
    float ang = atan(q.y, q.x);
    // Keplerian: inner orbits faster
    float kep = pow(rin / rd, 1.5);
    // gravitational time dilation: inner orbits appear to slow/freeze
    float redshift = sqrt(clamp(1.0 - rh / rd, 0.05, 1.0));
    float swirlA = ang + rd * 22.0 - t * kep * 2.5 * redshift;

    float streaks = vnoise(vec2(rd * 68.0, swirlA * 3.1)) * 0.65
                  + vnoise(vec2(rd * 23.0, swirlA * 1.6 + 7.0)) * 0.35;
    streaks = 0.35 + 0.9 * streaks * streaks;

    float dop  = doppler(q, rd);              // 0 = receding, 1 = approaching
    float emit = pow(rin / rd, 2.2);          // hotter at inner edge
    float heat = clamp(0.85*dop + 0.45*(rin/rd) - 0.15, 0.0, 1.0);
    float gain = mix(0.18, 2.4, dop * dop);   // relativistic beaming factor

    // occlusion: half nearer the viewer passes in front of the shadow disc
    float front = smoothstep(-0.004, 0.004, pd.y);
    float occl  = mix(shadow, 1.0, front);

    col += diskPalette(heat) * (DISK_GAIN * band * streaks * emit * gain * occl);
  }

  // ── lensed image of disk's far side — faint circular halo ────────────────
  float halo = exp(-pow((r - rh * 1.78) / (rh * 0.52), 2.0));
  float hdop = doppler(rot2(p, DISK_TILT), r);
  col += diskPalette(0.45 + 0.4*hdop) * halo * mix(0.05, 0.50, hdop) * shadow;

  // ── photon ring: tight gaussian, warm white ───────────────────────────────
  float ring = exp(-pow((r - rh * 1.15) / (rh * 0.09), 2.0));
  col += vec3(1.0, 0.88, 0.70) * ring * 1.5 * shadow;

  // ── ambient warm glow so the hole reads as mass, not a hole ──────────────
  col += vec3(1.0, 0.55, 0.25) * 0.028 * exp(-pow(r / (rh * 3.4), 2.0)) * shadow;

  // ── vignette ─────────────────────────────────────────────────────────────
  float vr = length((uv - 0.5) * vec2(asp, 1.0));
  col *= 1.0 - 0.55 * smoothstep(0.20, 1.0, vr);

  // gamma
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0/2.2));

  fragColor = vec4(col, 1.0);
}`;

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function BlackHole() {
  const dotCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bhCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useDotMatrix(dotCanvasRef);

  useEffect(() => {
    const canvas = bhCanvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!gl) { console.warn("WebGL2 not supported"); return; }

    let animId = 0;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      canvas!.width  = Math.round(rect.width  * dpr);
      canvas!.height = Math.round(rect.height * dpr);
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
    }
    resize();
    window.addEventListener("resize", resize);

    function mkShader(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS))
        throw new Error(gl!.getShaderInfoLog(s) || "shader compile error");
      return s;
    }

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(prog) || "link error");
    } catch (e) { console.error("Shader error:", e); return; }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER,
      new Float32Array([-1,-1, 1,-1, -1,1, 1,1]),
      gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(ap);
    gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);

    const uRes  = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const t0 = performance.now();
    let prevFrame = t0;

    function loop() {
      const now = performance.now();
      prevFrame = now;
      const t = (now - t0) / 1000;

      gl!.uniform2f(uRes,  canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, t);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);

      animId = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <>
      {/* Dot matrix fills the full page background */}
      <canvas
        ref={dotCanvasRef}
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          zIndex: 0,
        }}
      />

      {/* Black hole window centered on top */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1,
          pointerEvents: "none",
        }}
      >
        <main
          style={{
            width: 720,
            height: 500,
            position: "relative",
            background: "#000",
            overflow: "hidden",
            pointerEvents: "auto",
          }}
        >
          <canvas
            ref={bhCanvasRef}
            style={{ display: "block", width: "100%", height: "100%" }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 28,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            <div style={{ width: 1, height: 20, background: "linear-gradient(to bottom,transparent,rgba(110,138,255,0.06))" }} />
            <div style={{ fontFamily: "'Courier New',monospace", fontSize: 7, letterSpacing: "0.58em", color: "rgba(110,138,255,0.07)", textTransform: "uppercase", whiteSpace: "nowrap" }}>
              Gravitational Lensing · M87* · 6.5 × 10⁹ M☉
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: 24,
              left: 28,
              fontFamily: "'Courier New',monospace",
              fontSize: 7,
              letterSpacing: "0.28em",
              color: "rgba(120,88,255,0.07)",
              textTransform: "uppercase",
              pointerEvents: "none",
              lineHeight: 2.2,
            }}
          >
            <div>Schwarzschild · Kerr Metric</div>
            <div style={{ color: "rgba(195,130,60,0.06)" }}>Accretion · Keplerian</div>
            <div>Frame Dragging · On</div>
            <div style={{ color: "rgba(90,130,255,0.06)" }}>Photon Sphere · 1.5 Rs</div>
            <div style={{ color: "rgba(160,100,60,0.06)" }}>ISCO · 3 Rs</div>
          </div>
        </main>
      </div>
    </>
  );
}
