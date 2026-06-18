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
        gr.addColorStop(0, `rgba(${r},${g},${b},0.85)`);
        gr.addColorStop(0.5, `rgba(${r},${g},${b},0.35)`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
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
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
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
  }, [canvasRef]);
}

// ── Black Hole Shaders ────────────────────────────────────────────────────────
const VS = `#version 300 es
precision highp float;
in vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;
#define TAU 6.28318530718

const float HOLE_RADIUS   = 0.085;
const float LENS_STRENGTH = 0.520;
const float DRIFT_SPEED   = 1.0;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float h1f(float n) { return fract(sin(n) * 43758.5453); }

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
             mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
}

vec2 mirrorUV(vec2 u) { return 1.0 - abs(1.0 - mod(u, 2.0)); }

vec3 starCell(vec2 uv, float sc, float thr, float seed) {
  vec2 cell = floor(uv * sc);
  vec2 lc   = fract(uv * sc) - 0.5;
  float b   = hash21(cell + seed);
  if (b < thr) return vec3(0.0);
  vec2  d    = lc - (vec2(hash21(cell + seed*0.31), hash21(cell + seed*0.57)) - 0.5) * 0.7;
  float dist = length(d);
  float sz   = 0.001 + pow(b, 5.0) * 0.012;
  float lum  = pow(max(h1f(b * 7.31 + 0.1), 0.001), -1.0/1.35) * 0.022;
  vec3  tint = b > 0.97 ? vec3(0.78, 0.88, 1.00)
             : b > 0.94 ? vec3(0.96, 0.97, 1.00)
             :             vec3(1.00, 0.95, 0.85);
  float core  = exp(-dist*dist / (sz*sz*0.18) * 32.0) * lum * 32.0;
  float bloom = exp(-dist*dist / (sz*sz * 6.0)) * lum * 0.85;
  float tw = 0.90 + 0.07*sin(u_time*1.3 + h1f(b*11.3)*TAU)
                  + 0.03*sin(u_time*3.2 + h1f(b* 7.1)*TAU);
  return tint * (core + bloom) * tw;
}

vec3 starField(vec2 uv) {
  vec3 c = vec3(0.0);
  c += starCell(uv,  13.0, 0.978, 0.000) * 4.6;
  c += starCell(uv,  28.0, 0.960, 0.618) * 2.6;
  c += starCell(uv,  56.0, 0.942, 1.618) * 1.5;
  c += starCell(uv, 115.0, 0.928, 2.618) * 0.75;
  c += starCell(uv, 230.0, 0.918, 3.618) * 0.32;
  c += starCell(uv, 460.0, 0.910, 4.618) * 0.14;

  // Galactic centre — denser star cluster, no glow blob
  float gc = exp(-pow(length((uv - vec2(0.62, 0.44)) * vec2(1.6, 1.0)) / 0.18, 2.0));
  c += starCell(uv,  22.0, 0.920, 5.100) * gc * 5.5;
  c += starCell(uv,  48.0, 0.890, 6.200) * gc * 3.2;
  c += starCell(uv, 100.0, 0.860, 7.300) * gc * 1.8;

  // Interstellar dust — higher frequencies only to avoid gradient look
  // starMask computed before gc stars to avoid blue circle patch
  float baseLum = dot(c - (starCell(uv,22.0,0.920,5.100)*gc*5.5 + starCell(uv,48.0,0.890,6.200)*gc*3.2 + starCell(uv,100.0,0.860,7.300)*gc*1.8), vec3(0.2126,0.7152,0.0722));
  float starMask = 1.0 - smoothstep(0.0, 0.04, max(baseLum, 0.0));
  float dust1 = vnoise(uv * 4.1 + vec2(2.3, 0.7));
  float dust2 = vnoise(uv * 7.8 + vec2(0.5, 4.1));
  float dust3 = vnoise(uv * 14.0 + vec2(6.2, 1.9));
  float dust  = dust1 * 0.40 + dust2 * 0.38 + dust3 * 0.22;
  dust = pow(dust, 3.2);
  float arm = exp(-pow((uv.y - 0.52 - uv.x * 0.15) * 6.5, 2.0)) * 0.7
            + exp(-pow((uv.y - 0.35 + uv.x * 0.08) * 9.0, 2.0)) * 0.3;
  c += vec3(0.0042, 0.0024, 0.0006) * dust * arm * starMask;

  return c;
}

void main() {
  vec2  res = u_res;
  vec2  uv  = gl_FragCoord.xy / res;
  float asp = res.x / res.y;
  float t   = u_time * DRIFT_SPEED;

  // Hole follows mouse with idle drift fallback
  // u_mouse.z encodes idle amount (passed from JS)
  vec2 center = vec2(u_mouse.x, 1.0 - u_mouse.y);

  float rh     = HOLE_RADIUS;
  float thetaE = LENS_STRENGTH;

  vec2  p   = (uv - center) * vec2(asp, 1.0);
  float r   = length(p);
  vec2  dir = r > 1e-4 ? p / r : vec2(1.0, 0.0);

  // High gaussian exponent keeps deflection tight near hole only
  float defl = (thetaE * thetaE / max(r, 1e-4)) * exp(-r * r * 80.0);

  vec3 sky;
  for (int i = 0; i < 3; i++) {
    float k   = 1.0 + (float(i) - 1.0) * 0.045;
    vec2  sp  = p - dir * defl * k;
    vec2  suv = mirrorUV(center + sp / vec2(asp, 1.0));
    sky[i]    = starField(suv)[i];
  }

  // AA shadow
  float fw     = fwidth(r);
  float shadow = smoothstep(rh - fw, rh + fw, r);
  // Dark absorption zone just outside horizon — kills any lensed star
  // brightness that creates the white ring artifact
  float absorb = smoothstep(rh, rh * 1.08, r);
  sky *= shadow * absorb;

  vec3 col = sky;

  float vr = length((uv - 0.5) * vec2(asp, 1.0));


  col *= 1.0 - 0.50 * smoothstep(0.18, 1.0, vr);

  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}`;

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
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      canvas!.width  = Math.round(window.innerWidth  * dpr);
      canvas!.height = Math.round(window.innerHeight * dpr);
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

    const uRes   = gl.getUniformLocation(prog, "u_res");
    const uTime  = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const t0 = performance.now();

    // Mouse position in 0..1 UV, starts centred
    let mouseX = 0.5, mouseY = 0.5;
    let smX = 0.5, smY = 0.5;
    let lastMoveTime = performance.now();

    const onMouse = (e: MouseEvent) => {
      mouseX = e.clientX / window.innerWidth;
      mouseY = e.clientY / window.innerHeight;
      lastMoveTime = performance.now();
    };
    const onTouch = (e: TouchEvent) => {
      mouseX = e.touches[0].clientX / window.innerWidth;
      mouseY = e.touches[0].clientY / window.innerHeight;
      lastMoveTime = performance.now();
    };
    document.addEventListener("mousemove", onMouse);
    document.addEventListener("touchmove", onTouch, { passive: true });

    function loop() {
      const now = performance.now();
      const t = (now - t0) / 1000;
      const idleSecs = (now - lastMoveTime) / 1000;

      // After 2s idle, blend toward a slow Lissajous drift
      let targetX = mouseX, targetY = mouseY;
      if (idleSecs > 2.0) {
        const blend = Math.min((idleSecs - 2.0) / 3.0, 1.0); // 3s fade-in
        const driftX = 0.50 + 0.22 * Math.sin(t * 0.21) + 0.04 * Math.sin(t * 0.083);
        const driftY = 0.50 + 0.16 * Math.sin(t * 0.157 + 2.0) + 0.03 * Math.sin(t * 0.117);
        targetX = mouseX + (driftX - mouseX) * blend;
        targetY = mouseY + (driftY - mouseY) * blend;
      }

      // Smooth follow
      const alpha = 1 - Math.pow(0.04, 1 / 60);
      smX += (targetX - smX) * alpha;
      smY += (targetY - smY) * alpha;

      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, t);
      gl!.uniform2f(uMouse, smX, smY);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      animId = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("mousemove", onMouse);
      document.removeEventListener("touchmove", onTouch);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <>
      <canvas
        ref={dotCanvasRef}
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", display: "block", zIndex: 0 }}
      />
      <canvas
        ref={bhCanvasRef}
        style={{
          position: "fixed", inset: 0,
          width: "100%", height: "100%",
          display: "block", zIndex: 1,
          cursor: "none",
        }}
      />
    </>
  );
}
