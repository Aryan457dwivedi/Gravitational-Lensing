"use client";

import { useEffect, useRef } from "react";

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
  float sz   = 0.0008 + pow(b, 6.0) * 0.014;
  float lum  = pow(max(h1f(b * 7.31 + 0.1), 0.001), -1.0/1.35) * 0.022;

  // Richer spectral palette — O/B blue-white, A white, F yellow-white,
  // G yellow, K orange, M red-orange
  vec3 tint;
  float s = h1f(b * 3.17 + seed * 0.1);
  if      (s < 0.06) tint = vec3(0.64, 0.70, 1.00);  // O — blue
  else if (s < 0.18) tint = vec3(0.78, 0.86, 1.00);  // B — blue-white
  else if (s < 0.35) tint = vec3(0.95, 0.97, 1.00);  // A — white
  else if (s < 0.55) tint = vec3(1.00, 0.97, 0.88);  // F — yellow-white
  else if (s < 0.72) tint = vec3(1.00, 0.92, 0.70);  // G — yellow
  else if (s < 0.88) tint = vec3(1.00, 0.74, 0.42);  // K — orange
  else               tint = vec3(1.00, 0.48, 0.24);  // M — red-orange

  float core  = exp(-dist*dist / (sz*sz*0.18) * 32.0) * lum * 34.0;
  float bloom = exp(-dist*dist / (sz*sz * 7.0)) * lum * 0.90;

  // Diffraction spikes on brightest stars only (b > 0.97)
  float spk = 0.0;
  if (b > 0.97) {
    float spkAng  = h1f(b * 5.71 + seed) * TAU;
    float ca = cos(spkAng), sa = sin(spkAng);
    vec2  dr = vec2(ca*d.x + sa*d.y, -sa*d.x + ca*d.y);
    float sw = sz * (2.0 + h1f(seed * 7.13) * 1.5);
    spk  = exp(-abs(dr.x) / sw) * exp(-abs(dr.y) * 280.0) * 0.28;
    spk += exp(-abs(dr.y) / sw) * exp(-abs(dr.x) * 280.0) * 0.28;
    spk *= lum * 16.0;
  }

  // Multi-frequency twinkle
  float tw = 0.88 + 0.07*sin(u_time*1.3  + h1f(b*11.3)*TAU)
                  + 0.03*sin(u_time*3.2  + h1f(b* 7.1)*TAU)
                  + 0.02*sin(u_time*7.8  + h1f(b* 4.3)*TAU);

  return tint * (core + bloom + spk) * tw;
}

vec3 starField(vec2 uv) {
  vec3 c = vec3(0.0);
  c += starCell(uv,  13.0, 0.978, 0.000) * 4.6;
  c += starCell(uv,  28.0, 0.960, 0.618) * 2.6;
  c += starCell(uv,  56.0, 0.942, 1.618) * 1.5;
  c += starCell(uv, 115.0, 0.928, 2.618) * 0.75;
  c += starCell(uv, 230.0, 0.918, 3.618) * 0.32;
  c += starCell(uv, 460.0, 0.910, 4.618) * 0.14;
  c += starCell(uv, 820.0, 0.905, 5.500) * 0.07;  // ultra-fine dust stars
  c += starCell(uv,  18.0, 0.990, 6.900) * 7.2;   // rare giant stars

  // Second sparse galactic cluster — upper left
  float gc2 = exp(-pow(length((uv - vec2(0.22, 0.28)) * vec2(1.4, 1.0)) / 0.14, 2.0));
  c += starCell(uv,  18.0, 0.930, 8.100) * gc2 * 4.2;
  c += starCell(uv,  40.0, 0.900, 9.200) * gc2 * 2.5;

  // Galactic centre — denser star cluster, no glow blob
  float gc = exp(-pow(length((uv - vec2(0.62, 0.44)) * vec2(1.6, 1.0)) / 0.18, 2.0));
  c += starCell(uv,  22.0, 0.920, 5.100) * gc * 5.5;
  c += starCell(uv,  48.0, 0.890, 6.200) * gc * 3.2;
  c += starCell(uv, 100.0, 0.860, 7.300) * gc * 1.8;

  // Interstellar dust
  float baseLum = dot(c - (starCell(uv,22.0,0.920,5.100)*gc*5.5 + starCell(uv,48.0,0.890,6.200)*gc*3.2 + starCell(uv,100.0,0.860,7.300)*gc*1.8), vec3(0.2126,0.7152,0.0722));
  float starMask = 1.0 - smoothstep(0.0, 0.04, max(baseLum, 0.0));
  float dust1 = vnoise(uv * 4.1 + vec2(2.3, 0.7));
  float dust2 = vnoise(uv * 7.8 + vec2(0.5, 4.1));
  float dust3 = vnoise(uv * 14.0 + vec2(6.2, 1.9));
  float dust  = dust1 * 0.40 + dust2 * 0.38 + dust3 * 0.22;
  dust = pow(dust, 4.5);
  // Three arm bands + new upper-left region near second cluster
  float arm = exp(-pow((uv.y - 0.52 - uv.x * 0.15) * 9.5,  2.0)) * 0.70
            + exp(-pow((uv.y - 0.35 + uv.x * 0.08) * 12.0,  2.0)) * 0.30
            + exp(-pow((uv.y - 0.88 + uv.x * 0.05) * 6.5,   2.0)) * 0.60
            + exp(-pow((uv.y - 0.28 + uv.x * 0.20) * 10.0,  2.0))
            * exp(-pow((uv.x - 0.22) * 5.5, 2.0)) * 0.80; // upper-left patch
  c += vec3(0.0148, 0.0084, 0.0020) * dust * arm * starMask;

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

  // Clean uniform deflection — naturally circular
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
  const bhCanvasRef = useRef<HTMLCanvasElement | null>(null);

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
