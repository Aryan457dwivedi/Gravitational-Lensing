(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/app/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BlackHole
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
const VS = `#version 300 es
precision highp float;
in vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_bh;
uniform vec2  u_bhRaw;
uniform float u_speed;
uniform vec2  u_vel;
uniform float u_energy;
uniform float u_accel;
uniform float u_breath;
uniform float u_mass;
uniform float u_idle;
#define PI  3.14159265358979
#define TAU 6.28318530718
#define PHI 1.61803398875
float h1(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
vec2  h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float h1f(float n){return fract(sin(n)*43758.5453);}
float vnoiseSm(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  float a=h1(i),b=h1(i+vec2(1,0)),c=h1(i+vec2(0,1)),d=h1(i+vec2(1,1));
  return a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y;
}
float fbm3(vec2 p){
  float v=0.,a=.5;
  mat2 r=mat2(.8,.6,-.6,.8);
  v+=a*vnoiseSm(p); p=r*p*2.02+vec2(1.7,9.2); a*=.5;
  v+=a*vnoiseSm(p); p=r*p*2.02+vec2(3.4,2.1); a*=.5;
  v+=a*vnoiseSm(p);
  return v*.875;
}
float fbm5(vec2 p){
  float v=0.,a=.5;
  mat2 r=mat2(.76,.64,-.64,.76);
  v+=a*vnoiseSm(p); p=r*p*2.1+vec2(5.3,1.9);  a*=.5;
  v+=a*vnoiseSm(p); p=r*p*2.1+vec2(1.2,7.4);  a*=.5;
  v+=a*vnoiseSm(p); p=r*p*2.1+vec2(9.1,3.6);  a*=.5;
  v+=a*vnoiseSm(p); p=r*p*2.1+vec2(2.7,8.3);  a*=.25;
  v+=a*vnoiseSm(p);
  return v*0.84;
}
float starLuminosity(float seed){
  float u = h1f(seed * 7.31 + 0.1);
  return pow(max(u, 0.001), -1.0/1.35) * 0.0185;
}
vec3 starSpectralColor(float s){
  if(s < 0.005) return vec3(0.64, 0.70, 1.00) * 3.55;
  if(s < 0.020) return vec3(0.78, 0.86, 1.00) * 2.35;
  if(s < 0.050) return vec3(0.94, 0.96, 1.00) * 1.55;
  if(s < 0.120) return vec3(1.00, 0.97, 0.90) * 1.22;
  if(s < 0.260) return vec3(1.00, 0.92, 0.72) * 1.00;
  if(s < 0.520) return vec3(1.00, 0.72, 0.42) * 0.78;
  return          vec3(1.00, 0.44, 0.22) * 0.62;
}
vec3 starCell(vec2 uv, float sc, float thr, float t, float seed){
  vec2 cell = floor(uv * sc);
  vec2 lc   = fract(uv * sc) - 0.5;
  float b   = h1(cell + seed);
  if(b < thr) return vec3(0.);
  vec2  d   = lc - (h2(cell + seed * 0.3) - 0.5) * 0.68;
  float dist = length(d);
  float lum  = starLuminosity(b * 5.3 + seed);
  float sz   = 0.0008 + pow(b, 5.0) * 0.010;
  vec3  col  = starSpectralColor(h1f((b + seed * 0.1) * 3.17));
  float coreSig = sz * sz * 0.18;
  float core    = exp(-dist * dist / coreSig * 32.0) * lum * 32.0;
  float bloomThresh = smoothstep(0.965, 1.0, b);
  float bloomSig    = sz * sz * (7.0 + h1f(seed * 2.83 + b * 1.7) * 5.0);
  float bloom       = exp(-dist * dist / bloomSig) * bloomThresh * lum * 0.85;
  vec3  bloomCol    = mix(col, vec3(1.0, 0.95, 0.88), 0.35);
  float spk = 0.0;
  if(b > 0.96){
    float spkAng = h1f(seed * 5.71 + b * 9.3) * TAU;
    float ca = cos(spkAng), sa = sin(spkAng);
    vec2 dr = vec2(ca*d.x + sa*d.y, -sa*d.x + ca*d.y);
    float sw = sz * (2.2 + h1f(seed * 7.13) * 1.2);
    float asym1 = 0.60 + h1f(seed * 3.41) * 0.40;
    float asym2 = 0.60 + h1f(seed * 4.27) * 0.40;
    spk += exp(-abs(dr.x) / sw) * exp(-abs(dr.y) * 240.0) * 0.30 * asym1;
    spk += exp(-abs(dr.y) / sw) * exp(-abs(dr.x) * 240.0) * 0.30 * asym2;
    spk *= lum * 18.0;
  }
  float ph = h1f(b * 11.3) * TAU;
  float tw = 0.88 + 0.07 * sin(t * 1.4 + ph) + 0.03 * sin(t * 3.17 + ph * 1.63)
           + 0.015 * sin(t * 6.81 + ph * 0.91);
  vec3 expVar = vec3(0.97 + h1f(seed*6.13)*0.06,
                     0.97 + h1f(seed*6.71)*0.06,
                     0.97 + h1f(seed*7.29)*0.06);
  return (col * core + bloomCol * bloom + col * spk) * tw * expVar;
}
vec3 starField(vec2 uv, float t, vec2 bhCenter){
  vec2 bhOff = bhCenter - vec2(0.5);
  vec3 c = vec3(0.);
  vec2 p0 = uv + bhOff * 0.016;
  vec2 p1 = uv + bhOff * 0.008;
  c += starCell(p0,  12., 0.988, t, 0.0    ) * 4.6;
  c += starCell(p0,  26., 0.974, t, 0.618  ) * 2.5;
  c += starCell(p1,  52., 0.960, t, PHI    ) * 1.45;
  c += starCell(p1, 110., 0.948, t, PHI*2. ) * 0.70;
  c += starCell(p1, 220., 0.940, t, PHI*3.7) * 0.30;
  float bandY   = uv.y - 0.46 - uv.x * 0.12;
  float bandEnv = exp(-pow(bandY * 11.0, 2.));
  float bandFbm = fbm3(uv * 2.6 + vec2(0.4, 0.2));
  c += vec3(0.0030, 0.0019, 0.0006) * bandEnv * bandFbm * bandFbm;
  return c;
}
vec2 lensDeflect(vec2 uv, vec2 bhPos, float asp, float eR){
  vec2  d=(uv-bhPos)*vec2(asp,1.);
  float r=length(d);
  vec2  n=r>.0001?d/r:vec2(1.,0.);
  float x=eR*.92/max(r,.00002);
  float def=(x*x+x*x*x*.78+x*x*x*x*.32)*eR*.78;
  return n*def/vec2(asp,1.);
}
float plasmaField(vec2 p, float t){
  vec2 w1 = vec2(
    fbm3(p * 0.41 + vec2(0.3, 1.7) + t * vec2(0.008, 0.011)),
    fbm3(p * 0.41 + vec2(5.1, 3.2) + t * vec2(0.013, 0.007))
  );
  vec2 p1 = p + w1 * 1.4;
  vec2 w2 = vec2(
    fbm3(p1 * 0.88 + vec2(2.9, 0.4) + t * vec2(0.019, 0.023)),
    fbm3(p1 * 0.88 + vec2(7.4, 5.8) + t * vec2(0.024, 0.016))
  );
  vec2 p2 = p1 + w2 * 0.72;
  vec2 w3 = vec2(
    fbm5(p2 * 2.1 + vec2(1.1, 8.3) + t * vec2(0.038, 0.029)),
    fbm5(p2 * 2.1 + vec2(6.2, 2.7) + t * vec2(0.027, 0.044))
  );
  vec2 p3 = p2 + w3 * 0.28;
  float coarse = fbm3(p1 * 0.34 + vec2(t*0.006, t*0.009));
  float mid    = fbm3(p2 * 1.1  + vec2(t*0.017, t*0.013));
  float fine   = fbm5(p3 * 3.4  + vec2(t*0.041, t*0.033));
  float base = coarse * 0.5 + mid * 0.32 + fine * 0.18;
  base = pow(max(base, 0.), 1.4);
  return base;
}
float plasmaBlob(vec2 p, float t){
  vec2 drift = vec2(t*0.007, t*0.005);
  vec2 w = vec2(
    fbm3(p * 0.22 + drift + vec2(9.1, 2.4)),
    fbm3(p * 0.22 + drift + vec2(3.8, 7.6))
  );
  return fbm3((p + w * 1.8) * 0.18 + drift * 0.4 + vec2(4.4, 1.1));
}
float hotspots(vec2 xy, float bhR, float t){
  float hs = 0.;
  for(int i = 0; i < 4; i++){
    float fi = float(i);
    float seed = fi * 2.718 + 1.414;
    vec2 ctr = vec2(
      h1f(seed * 1.31) * 2. - 1.,
      h1f(seed * 2.17) * 2. - 1.
    ) * bhR * 2.8;
    float driftSpeed = 0.003 + h1f(seed * 3.7) * 0.009;
    ctr += vec2(
      fbm3(vec2(fi, 0.) + t * driftSpeed + vec2(1.2, 4.5)) - 0.5,
      fbm3(vec2(0., fi) + t * driftSpeed + vec2(7.3, 2.1)) - 0.5
    ) * bhR * 3.5;
    float dist = length(xy - ctr);
    float sz = bhR * (0.6 + h1f(seed * 4.3) * 1.4);
    float flicker = 0.4 + 0.6 * abs(sin(t * (1.1 + fi * 0.83) + fi * 3.7));
    hs += exp(-dist*dist / (sz*sz)) * flicker * (0.5 + h1f(seed * 5.9) * 0.5);
  }
  return hs;
}
vec4 diskColor(float r, float ang, float bhR, float accR, float t, float spd, float energy, float breathe, float accel){
  if(r < bhR*0.82 || r > accR*1.06) return vec4(0.);
  float nR = clamp((r - bhR*0.82) / (accR*1.06 - bhR*0.82), 0., 1.);
  vec2 nd_local = vec2(cos(ang), sin(ang));
  vec2 xy = nd_local * r;
  float omega = 0.38 / pow(max(nR * accR / bhR, 1.), 1.5);
  vec2 tang = vec2(-nd_local.y, nd_local.x);
  float advectDist = omega * t * r * 0.55;
  advectDist = clamp(advectDist, -r * 2.2, r * 2.2);
  vec2 sampleXY = xy * 7.8 + tang * advectDist * 0.9;
  float shearStr = bhR / max(r, bhR * 0.5) * 0.6;
  vec2 shearOff = vec2(
    fbm3(xy * 1.4 + vec2(t*0.021, t*0.018)) - 0.5,
    fbm3(xy * 1.4 + vec2(t*0.016, t*0.024)) - 0.5
  ) * shearStr * r * 5.;
  sampleXY += shearOff;
  float pf  = plasmaField(sampleXY * 0.11, t);
  float pb  = plasmaBlob(xy * 0.9, t);
  float radEnv = exp(-pow(nR-0.09,2.)/0.022)*0.80
               + exp(-pow(nR-0.19,2.)/0.018)*0.40
               + exp(-pow(nR-0.35,2.)/0.070)*0.34
               + exp(-nR*3.8)*0.16;
  radEnv *= smoothstep(bhR, bhR*1.4, r) * smoothstep(accR*1.08, accR*0.35, r);
  float dens = radEnv * (pf * 0.68 + 0.32) * (pb * 0.45 + 0.55);
  vec2 obsDir = normalize(vec2(1., 0.) + vec2(
    fbm3(xy * 0.5 + vec2(t*0.004)) * 0.3 - 0.15,
    fbm3(xy * 0.5 + vec2(t*0.005, t*0.003)) * 0.3 - 0.15
  ));
  float beaming = dot(tang, obsDir) * spd * 0.35;
  float hsMod = hotspots(xy, bhR, t) * 0.4;
  beaming = beaming * (0.6 + pf * 0.5) + hsMod;
  dens *= clamp(beaming + 1., 0.06, 2.4);
  dens *= (1. + smoothstep(0., 1., energy) * 3.8) * (0.90 + breathe * 0.20);
  vec3 dcol = mix(
    mix(vec3(1., .94, .84)*4.6, vec3(1., .50, .10)*3.0, smoothstep(0., .20, nR)),
    mix(vec3(.55, .16, .04)*1.8, vec3(.12, .04, .01)*.9, smoothstep(.20, 1., nR)),
    smoothstep(.08, .36, nR)
  );
  dcol = mix(dcol, dcol*vec3(1.5, .68, .22), exp(-nR*4.2) * 0.58);
  dcol = mix(dcol, vec3(2.0, 1.7, 1.4), exp(-pow(nR-.04,2.)/.008) * 0.20);
  float hsB = hotspots(xy, bhR, t);
  vec3 hsCol = mix(vec3(2.8, 2.2, 1.8), vec3(1.8, 0.7, 0.15), nR);
  dcol += hsCol * hsB * (0.28 + pf * 0.38) * smoothstep(0.4, 0., nR);
  float reconn = pow(max(plasmaField(sampleXY * 0.18 + vec2(t*0.051, t*0.037), t), 0.), 3.5);
  dcol += vec3(3.5, 1.8, 0.4) * reconn * 0.22 * exp(-nR*5.) * (0.5 + 0.5*breathe);
  dcol *= 1. + accel * 0.30;
  return vec4(dcol * dens, dens);
}
vec3 hable(vec3 x){
  const float A=0.22,B=0.30,C=0.10,D=0.20,E=0.01,F=0.30;
  return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F;
}
vec3 tonemapFilm(vec3 c){ return hable(c*1.55)/hable(vec3(11.2)); }
vec2 tidalShear(vec2 uv, vec2 bhPos, float asp, float bhR, float eR, float t){
  vec2 d=(uv-bhPos)*vec2(asp,1.);
  float r=length(d);
  if(r<0.0001) return vec2(0.);
  vec2 n=d/r;
  vec2 perp=vec2(-n.y,n.x);
  float zone=smoothstep(eR*3.5,eR*1.1,r)*smoothstep(bhR*0.9,eR*1.5,r);
  float radStr=bhR*bhR/max(r*r-bhR*bhR*0.95,bhR*bhR*0.05);
  radStr=min(radStr,3.8);
  float timeMod=sin(t*0.31+r*12.)*0.06+1.;
  vec2 shear=n*radStr*0.0022*zone*timeMod - perp*(1.0/(1.+radStr*0.4)-1.)*0.0008*zone;
  return shear/vec2(asp,1.);
}
float opticalExtinction(float r, float bhR, float eR, vec2 nd, float t, float ang){
  float rNorm=clamp((r-bhR)/(eR-bhR),0.,1.);
  float regime1=1.0-exp(-rNorm*rNorm*5.4)*0.46;
  float regime2=smoothstep(-0.05,0.40,rNorm-0.22);
  float edgePerturb=
    sin(ang*3.7+t*0.19)*0.008+sin(ang*7.3+t*0.13)*0.005+
    cos(ang*11.9+t*0.28)*0.003+sin(ang*19.3-t*0.09)*0.0015;
  float micro=(vnoiseSm(nd*31.+vec2(t*.07,t*.05))-0.5)*0.012
             +(vnoiseSm(nd*67.-vec2(t*.11,-t*.08))-0.5)*0.006;
  float trueHorizon=bhR*(1.+edgePerturb+micro);
  float void3=step(r,trueHorizon*1.02);
  float transmission=regime1*regime2*(1.-void3);
  float rToHorizon=max(r-trueHorizon,0.)/bhR;
  float depthPileup=smoothstep(0.0, 0.18, rToHorizon);
  return clamp(transmission*depthPileup,0.,1.);
}
void main(){
  vec2  uv=gl_FragCoord.xy/u_res;
  float asp=u_res.x/u_res.y;
  float t=u_time;
  float energy=u_energy, breathe=u_breath, mass=u_mass, spd=u_speed;
  float bhR=(.044+breathe*.010)*(.68+mass*.44);
  float eR=bhR*1.76+breathe*bhR*.10;
  float accR=bhR*4.2;
  vec2  dA=(uv-u_bh)*vec2(asp,1.);
  float r=length(dA);
  vec2  nd=r>.0004?dA/r:vec2(1.,0.);
  float ang=atan(nd.y,nd.x);
  vec2 tidal=tidalShear(uv,u_bh,asp,bhR,eR,t);
  vec2 bhLens=mix(u_bh,u_bhRaw,clamp(energy*1.6,0.,1.));
  vec2 lens0=lensDeflect(uv,bhLens,asp,eR);
  vec2 lens=lens0*(1.+smoothstep(0.,1.,energy)*1.2+u_accel*.6);
  vec2 lensR=lensDeflect(uv,bhLens,asp,eR*0.994);
  vec2 lensB=lensDeflect(uv,bhLens,asp,eR*1.007);
  vec2 velN=spd>.0008?normalize(u_vel):vec2(0.);
  vec2 aber=-velN*spd*.012/(r*5.+1.);
  vec2 bg=uv-.5;
  float bgA=atan(bg.y,bg.x)+t*.0014/(dot(bg,bg)*6.+.30);
  vec2 drag=vec2(cos(bgA),sin(bgA))*length(bg)+.5;
  vec2 toBH = u_bh - drag;
  float distFall = 1.0/(1.0 + dot(toBH,toBH)*4.0);
  drag += toBH * u_idle * 0.018 * distFall;
  vec2 cam=vec2(sin(t*.017)*.0020+cos(t*.031)*.0012+sin(t*.053)*.0006,
                cos(t*.019)*.0018+sin(t*.041)*.0010+cos(t*.067)*.0005)
          *(1.-smoothstep(0.,.5,energy)*.65);
  float idleLens = 1.0 + u_idle * 0.10;
  vec2 sUV  =drag+lens *idleLens+cam+aber+tidal;
  vec2 sUV_R=drag+lensR*idleLens+cam+aber+tidal;
  vec2 sUV_B=drag+lensB*idleLens+cam+aber+tidal;
  vec3 stars=vec3(
    starField(sUV_R,t,u_bh).r,
    starField(sUV,  t,u_bh).g,
    starField(sUV_B,t,u_bh).b
  );
  float rDist=abs(r-eR);
  vec2  stabP    = vec2(cos(ang), sin(ang)) * 1.35;
  float ringStab = fbm3(stabP) * 0.54
                 + fbm3(stabP*2.31 + vec2(4.1,2.7)) * 0.22
                 + fbm3(stabP*4.73 + vec2(7.3,1.1)) * 0.14;
  ringStab = smoothstep(0.16, 0.82, ringStab);
  float ringSurv = 0.46 + ringStab * 0.78;
  float radJitter = (fbm3(stabP*3.7 + vec2(1.9,5.4)) - 0.5) * eR * 0.022;
  float rDistJ = abs(r - eR + radJitter);
  float lensAmp=min(eR*.16/(rDistJ+eR*.018),9.0)
               *smoothstep(bhR,eR*.86,r)*smoothstep(accR*1.4,eR*1.02,r);
  stars*=1.+lensAmp*1.05*ringSurv;
  float collapseZone=smoothstep(eR*2.0,bhR*1.05,r);
  float collapseDepth=collapseZone*collapseZone*collapseZone;
  float starLum=dot(stars,vec3(0.2126,0.7152,0.0722));
  stars=mix(stars,vec3(starLum),collapseDepth*0.30);
  float starMean=dot(stars,vec3(0.333));
  stars=mix(stars,vec3(starMean)*0.38,collapseDepth*0.40);
  vec3 col=stars;
  vec2 perp = vec2(-nd.y, nd.x) / vec2(asp, 1.);
  if(rDist < eR*0.42 && r > bhR*1.04){
    float bl = exp(-rDistJ/(eR*0.034)) * 0.95 * ringSurv;
    bl = min(bl, 1.05);
    float stretch = 2.4 + bl*5.6 + smoothstep(0.,1.,energy)*5.2 + u_accel*2.4;
    vec3 arcR=vec3(0.),arcG=vec3(0.),arcB=vec3(0.); float wt=0.;
    for(int i=1;i<=5;i++){
      float fi = float(i);
      float s  = fi * 0.0086 * stretch;
      float wi = exp(-fi * 0.22);
      float arcBend = s * 0.24;
      float cb=cos(arcBend), sb=sin(arcBend);
      vec2 pP=vec2(cb*perp.x-sb*nd.x, cb*perp.y-sb*nd.y);
      vec2 pN=vec2(cb*perp.x+sb*nd.x, cb*perp.y+sb*nd.y);
      arcR.r+=(starField(sUV_R+pP*s*1.004,t,u_bh).r+starField(sUV_R-pN*s*1.004,t,u_bh).r)*0.5*wi;
      arcG.g+=(starField(sUV  +pP*s,      t,u_bh).g+starField(sUV  -pN*s,      t,u_bh).g)*0.5*wi;
      arcB.b+=(starField(sUV_B+pP*s*0.996,t,u_bh).b+starField(sUV_B-pN*s*0.996,t,u_bh).b)*0.5*wi;
      wt += wi;
    }
    vec3 arc = (arcR+arcG+arcB)/wt;
    col = col*(1.-bl*0.92) + arc*bl*1.10;
    float seam = exp(-rDistJ/(eR*0.018)) * bl;
    float lumA = dot(col, vec3(0.2126,0.7152,0.0722));
    col = mix(col, col * (0.62 + lumA * 1.55), seam * 0.42);
  }
  vec2 ringTang = vec2(-nd.y, nd.x);
  float beaming = dot(ringTang, normalize(u_vel + vec2(0.001, 0.))) * spd;
  float beamZone = exp(-rDist/(eR*0.10)) * smoothstep(bhR*1.1, eR*0.8, r);
  col *= 1. + beaming * 0.22 * beamZone;
  col += diskColor(r,ang,bhR,accR,t,spd,energy,breathe,u_accel).rgb * smoothstep(bhR*.88,bhR*1.50,r) * 1.20;
  float rS=r/max(bhR,.0001);
  float coronaGlow = exp(-pow(rS-3.,2.)/2.8)*0.55 + exp(-pow(rS-5.8,2.)/4.5)*0.30;
  vec2 coronaUV = nd * r * 18. + vec2(t*0.014, t*0.011);
  float coronaTurb = fbm3(coronaUV * 0.6 + vec2(2.1, 5.3)) * 0.28 + 0.72;
  float coronaContain = smoothstep(bhR*3.5, bhR*1.2, r);
  col += vec3(.06,.07,.26) * coronaGlow * (sin(t*.022)*.07+1.)
       * smoothstep(bhR,bhR*2.2,r) * smoothstep(accR*1.6,accR*.7,r) * energy * 0.10 * coronaTurb * coronaContain;
  float crn = exp(-r/(bhR*2.4)) * bhR / (r + bhR*.24) * .22 * smoothstep(bhR*.82, bhR*1.8, r);
  float crnTurb = fbm3(nd * r * 22. + vec2(t*0.019, t*0.016)) * 0.3 + 0.7;
  col += vec3(.09,.05,.32) * crn * (breathe*.42+.58) * (1.+smoothstep(0.,1.,energy)*2.0) * crnTurb * coronaContain;
  col += vec3(.05,.03,.20) * exp(-r/(bhR*2.6)) * bhR/(r+bhR*.5) * .06 * coronaContain;
  float isco = exp(-pow((r-bhR*1.12)/(bhR*.24),2.)) * smoothstep(bhR*.84, bhR*1.26, r);
  vec2 iscoXY = nd * r;
  float iscoNoise = fbm3(iscoXY * 9. + vec2(t*0.018, t*0.014)) * 0.35 + 0.65;
  col += vec3(.52,.24,.06) * isco * .65 * (breathe*.30+.70) * iscoNoise;
  col += vec3(.92,.40,.08) * isco * .20 * (1.+smoothstep(0.,1.,energy)*1.5) * iscoNoise;
  col += vec3(1.,.60,.20) * exp(-pow((r-bhR*1.04)/(bhR*.06),2.)) * smoothstep(bhR*.88,bhR*1.1,r) * .13 * (breathe*.20+.80) * iscoNoise;
  vec2 jetUV = vec2(nd.x * r * 12., nd.y * r * 12.) + vec2(t*0.008, t*0.012);
  float jetNoise1 = fbm3(jetUV * 0.35 + vec2(5.2, 1.7));
  float jetNoise2 = fbm3(jetUV * 0.62 + vec2(1.8, 6.4));
  float jetAxis = abs(nd.y) - abs(nd.x) * (0.22 + jetNoise1 * 0.18);
  float jf = smoothstep(accR*2.2, accR*.52, r) * smoothstep(bhR, bhR*1.3, r);
  float jetProfile = smoothstep(-0.05, 0.35, jetAxis) * (1. - smoothstep(0.35, 0.85, jetAxis));
  float jetFlicker = 0.75 + 0.17 * sin(t*3.6 + r*40. + jetNoise2*6.);
  col += vec3(.28,.40,1.) * jetProfile * smoothstep(bhR*1.8, bhR*.5, r) * jf * jetFlicker * .26 * (breathe*.24+.76);
  col += vec3(.12,.18,.58) * jetProfile * jf * .07 * jetNoise2;
  col += vec3(.07,.05,.22) * exp(-r*r/(bhR*bhR*5.)) * bhR*.05/(r+bhR*.4);
  float transmission=opticalExtinction(r,bhR,eR,nd,t,ang);
  col*=transmission;
  float ep2=sin(ang*3.7+t*0.19)*0.008+sin(ang*7.3+t*0.13)*0.005
           +cos(ang*11.9+t*0.28)*0.003+sin(ang*19.3-t*0.09)*0.0015;
  float mp2=(vnoiseSm(nd*31.+vec2(t*.07,t*.05))-0.5)*0.012
           +(vnoiseSm(nd*67.-vec2(t*.11,-t*.08))-0.5)*0.006;
  float trueH=bhR*(1.+ep2+mp2);
  float voidMask = smoothstep(trueH*1.020, trueH*1.075, r);
  col *= voidMask;
  float deathZone = smoothstep(eR*0.55, trueH*1.07, r);
  deathZone = pow(deathZone, 2.4);
  col *= deathZone;
  float voidPull = exp(-(r - trueH*1.06)/(bhR*0.16)) * voidMask;
  col *= 1. - voidPull * (0.52 + (1.0 - ringStab) * 0.22 + u_idle * 0.10);
  float fringeBand=exp(-abs(r-trueH*1.18)/(bhR*.040))*voidMask;
  col*=1.-fringeBand*vnoiseSm(nd*42.+vec2(t*.16,t*.12))*0.30;
  col*=1.-exp(-r*r/(accR*accR*8.))*0.10;
  col*=1.-(1.-exp(-r*r/(accR*accR*8.)))*smoothstep(accR*3.,accR*.5,r)*0.22;
  float vr=length((uv-.5)*vec2(asp,1.));
  col*=1.-.72*smoothstep(.13,.98,vr);
  float anamX=smoothstep(.42,1.,abs(uv.x-.5)*2.)*(.38-smoothstep(.42,1.,abs(uv.y-.5)*2.)*.38);
  float anamGate = smoothstep(0.15, 0.55, dot(col, vec3(0.2126,0.7152,0.0722)));
  col.b += anamX * 0.012 * voidMask * anamGate;
  col *= 1. - anamX * .22;
  col += vec3(.04,.03,.12) * exp(-r*r/(bhR*bhR*6.)) * .015 * voidMask;
  float g1=h1(uv*vec2(1481.3,917.7)+vec2(t*131.,t*97.));
  float g2=h1(uv*vec2(891.7,1361.3)+vec2(t*79.,t*113.));
  col+=((g1+g2)*.5-.5)*0.005*voidMask;
  col=tonemapFilm(clamp(col,0.,60.));
  col = col * voidMask;
  col=pow(clamp(col,0.,1.),vec3(1./2.2));
  float lum=dot(col,vec3(.2126,.7152,.0722));
  float litGate = smoothstep(0.04, 0.30, lum);
  vec3 warm = mix(vec3(1.0), vec3(1.04,.99,.92), smoothstep(.05,.85,lum));
  col = mix(col, col*warm, litGate);
  col.b += pow(col.b,1.7) * .020 * litGate;
  col.g -= pow(col.g,2.6) * .012 * litGate;
  col += vec3(.008,.004,.001) * pow(smoothstep(.72,1.,lum),2.);
  col*=voidMask;
  fragColor=vec4(col,1.);
}`;
function criticalSpring(pos, vel, target, omega, dt) {
    const d = pos - target;
    const e = Math.exp(-omega * dt);
    return {
        p: target + (d + (vel + omega * d) * dt) * e,
        v: (vel - (vel + omega * d) * omega * dt) * e
    };
}
function ema(cur, tgt, alpha, dt) {
    return cur + (tgt - cur) * (1 - Math.pow(1 - alpha, dt * 60));
}
function BlackHole() {
    _s();
    var _s1 = __turbopack_context__.k.signature();
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(_s1({
        "BlackHole.useEffect": ()=>{
            _s1();
            const canvas = canvasRef.current;
            if (!canvas) return;
            const gl = canvas.getContext("webgl2", {
                antialias: false,
                alpha: false,
                powerPreference: "high-performance",
                preserveDrawingBuffer: false
            });
            if (!gl) {
                console.warn("WebGL2 not supported");
                return;
            }
            let W = 0, H = 0, animId = 0;
            function resize() {
                W = window.innerWidth;
                H = window.innerHeight;
                const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
                canvas.width = Math.round(W * dpr);
                canvas.height = Math.round(H * dpr);
                gl.viewport(0, 0, canvas.width, canvas.height);
            }
            resize();
            window.addEventListener("resize", resize);
            const rawTarget = {
                x: 0.5,
                y: 0.5
            };
            const spring = {
                x: 0.5,
                vx: 0,
                y: 0.5,
                vy: 0
            };
            const fastFollow = {
                x: 0.5,
                vx: 0,
                y: 0.5,
                vy: 0
            };
            const POS_OMEGA = 7.4, FAST_OMEGA = 12.5;
            let frameVx = 0, frameVy = 0, smoothVx = 0, smoothVy = 0;
            let energyEnv = 0, accelImpulse = 0, prevSpeed = 0, idleAmt = 0;
            let prevX = 0.5, prevY = 0.5, lastMoveTime = 0;
            function onPointer(cx, cy) {
                const nx = cx / W, ny = 1 - cy / H;
                frameVx = nx - prevX;
                frameVy = ny - prevY;
                prevX = nx;
                prevY = ny;
                rawTarget.x = nx;
                rawTarget.y = ny;
                lastMoveTime = performance.now();
            }
            const onMM = {
                "BlackHole.useEffect.onMM": (e)=>onPointer(e.clientX, e.clientY)
            }["BlackHole.useEffect.onMM"];
            const onTM = {
                "BlackHole.useEffect.onTM": (e)=>{
                    e.preventDefault();
                    onPointer(e.touches[0].clientX, e.touches[0].clientY);
                }
            }["BlackHole.useEffect.onTM"];
            const onTS = {
                "BlackHole.useEffect.onTS": (e)=>onPointer(e.touches[0].clientX, e.touches[0].clientY)
            }["BlackHole.useEffect.onTS"];
            document.addEventListener("mousemove", onMM);
            document.addEventListener("touchmove", onTM, {
                passive: false
            });
            document.addEventListener("touchstart", onTS);
            function mkShader(type, src) {
                const s = gl.createShader(type);
                gl.shaderSource(s, src);
                gl.compileShader(s);
                if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
                return s;
            }
            let prog;
            try {
                prog = gl.createProgram();
                gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VS));
                gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS));
                gl.linkProgram(prog);
                if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
            } catch (e) {
                console.error("Shader:", e);
                return;
            }
            gl.useProgram(prog);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
                -1,
                -1,
                1,
                -1,
                -1,
                1,
                1,
                1
            ]), gl.STATIC_DRAW);
            const ap = gl.getAttribLocation(prog, "a_pos");
            gl.enableVertexAttribArray(ap);
            gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
            const U = {};
            for (const n of [
                "res",
                "time",
                "bh",
                "bhRaw",
                "speed",
                "vel",
                "energy",
                "accel",
                "breath",
                "mass",
                "idle"
            ])U[n] = gl.getUniformLocation(prog, "u_" + n);
            const t0 = performance.now();
            let prevFrameTime = t0;
            function loop() {
                const now = performance.now();
                const rawDt = Math.min((now - prevFrameTime) / 1000, 0.033);
                prevFrameTime = now;
                const t = (now - t0) / 1000;
                const SUBSTEPS = 6;
                const sub = rawDt / SUBSTEPS;
                for(let i = 0; i < SUBSTEPS; i++){
                    const LOOK = 0.012;
                    const predX = rawTarget.x + smoothVx * LOOK * 60;
                    const predY = rawTarget.y + smoothVy * LOOK * 60;
                    let _s;
                    _s = criticalSpring(spring.x, spring.vx, predX, POS_OMEGA, sub);
                    spring.x = _s.p;
                    spring.vx = _s.v;
                    _s = criticalSpring(spring.y, spring.vy, predY, POS_OMEGA, sub);
                    spring.y = _s.p;
                    spring.vy = _s.v;
                    _s = criticalSpring(fastFollow.x, fastFollow.vx, rawTarget.x, FAST_OMEGA, sub);
                    fastFollow.x = _s.p;
                    fastFollow.vx = _s.v;
                    _s = criticalSpring(fastFollow.y, fastFollow.vy, rawTarget.y, FAST_OMEGA, sub);
                    fastFollow.y = _s.p;
                    fastFollow.vy = _s.v;
                }
                smoothVx = ema(smoothVx, frameVx, 0.30, rawDt);
                smoothVy = ema(smoothVy, frameVy, 0.30, rawDt);
                const curSpeed = Math.hypot(frameVx, frameVy);
                accelImpulse = ema(accelImpulse, Math.min(Math.max(curSpeed - prevSpeed, 0) * 36, 1), 0.52, rawDt);
                accelImpulse *= Math.pow(0.72, rawDt * 60);
                prevSpeed = curSpeed;
                energyEnv = ema(energyEnv, Math.min(curSpeed * 34, 1), curSpeed > 0.0002 ? 0.46 : 0.055, rawDt);
                energyEnv *= Math.pow(0.966, rawDt * 60);
                frameVx *= Math.pow(0.62, rawDt * 60);
                frameVy *= Math.pow(0.62, rawDt * 60);
                const idle = (now - lastMoveTime) / 1000;
                const massFactor = 0.2 + 0.8 / (1 + idle * 0.08);
                const breath = 0.5;
                const idleTarget = 1 - Math.exp(-Math.max(idle - 0.8, 0) * 0.045);
                const easeRate = idleTarget > idleAmt ? 0.012 : 0.06;
                idleAmt += (idleTarget - idleAmt) * (1 - Math.pow(1 - easeRate, rawDt * 60));
                gl.uniform2f(U.res, canvas.width, canvas.height);
                gl.uniform1f(U.time, t);
                gl.uniform2f(U.bh, spring.x, spring.y);
                gl.uniform2f(U.bhRaw, fastFollow.x, fastFollow.y);
                gl.uniform1f(U.speed, Math.min(energyEnv, 1));
                gl.uniform2f(U.vel, smoothVx, smoothVy);
                gl.uniform1f(U.energy, Math.min(energyEnv, 1));
                gl.uniform1f(U.accel, Math.min(accelImpulse, 1));
                gl.uniform1f(U.breath, breath);
                gl.uniform1f(U.mass, massFactor);
                gl.uniform1f(U.idle, idleAmt);
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                animId = requestAnimationFrame(loop);
            }
            loop();
            return ({
                "BlackHole.useEffect": ()=>{
                    cancelAnimationFrame(animId);
                    window.removeEventListener("resize", resize);
                    document.removeEventListener("mousemove", onMM);
                    document.removeEventListener("touchmove", onTM);
                    document.removeEventListener("touchstart", onTS);
                    gl.deleteProgram(prog);
                    gl.deleteBuffer(buf);
                }
            })["BlackHole.useEffect"];
        }
    }["BlackHole.useEffect"], "ZdQBZ3rq7bWAAMQq6hlVCmYF0jM=", true), []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        style: {
            margin: 0,
            padding: 0,
            width: "100vw",
            height: "100vh",
            background: "#000",
            overflow: "hidden",
            cursor: "none"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
                ref: canvasRef,
                style: {
                    display: "block",
                    width: "100%",
                    height: "100%"
                }
            }, void 0, false, {
                fileName: "[project]/app/page.tsx",
                lineNumber: 621,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    position: "fixed",
                    bottom: 28,
                    left: "50%",
                    transform: "translateX(-50%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    pointerEvents: "none",
                    userSelect: "none"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            width: 1,
                            height: 20,
                            background: "linear-gradient(to bottom,transparent,rgba(110,138,255,0.06))"
                        }
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 636,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontFamily: "'Courier New',monospace",
                            fontSize: 7,
                            letterSpacing: "0.58em",
                            color: "rgba(110,138,255,0.07)",
                            textTransform: "uppercase",
                            whiteSpace: "nowrap"
                        },
                        children: "Gravitational Lensing · M87* · 6.5 × 10⁹ M☉"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 643,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/page.tsx",
                lineNumber: 622,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    position: "fixed",
                    top: 24,
                    left: 28,
                    fontFamily: "'Courier New',monospace",
                    fontSize: 7,
                    letterSpacing: "0.28em",
                    color: "rgba(120,88,255,0.07)",
                    textTransform: "uppercase",
                    pointerEvents: "none",
                    lineHeight: 2.2
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: "Schwarzschild · Kerr Metric"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 670,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            color: "rgba(195,130,60,0.06)"
                        },
                        children: "Accretion · Keplerian"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 671,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: "Frame Dragging · On"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 672,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            color: "rgba(90,130,255,0.06)"
                        },
                        children: "Photon Sphere · 1.5 Rs"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 673,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            color: "rgba(160,100,60,0.06)"
                        },
                        children: "ISCO · 3 Rs"
                    }, void 0, false, {
                        fileName: "[project]/app/page.tsx",
                        lineNumber: 674,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/page.tsx",
                lineNumber: 656,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/page.tsx",
        lineNumber: 610,
        columnNumber: 5
    }, this);
}
_s(BlackHole, "UJgi7ynoup7eqypjnwyX/s32POg=");
_c = BlackHole;
var _c;
__turbopack_context__.k.register(_c, "BlackHole");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/node_modules/next/dist/compiled/react/cjs/react-jsx-dev-runtime.development.js [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * @license React
 * react-jsx-dev-runtime.development.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */ "use strict";
"production" !== ("TURBOPACK compile-time value", "development") && function() {
    function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch(type){
            case REACT_FRAGMENT_TYPE:
                return "Fragment";
            case REACT_PROFILER_TYPE:
                return "Profiler";
            case REACT_STRICT_MODE_TYPE:
                return "StrictMode";
            case REACT_SUSPENSE_TYPE:
                return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
                return "SuspenseList";
            case REACT_ACTIVITY_TYPE:
                return "Activity";
            case REACT_VIEW_TRANSITION_TYPE:
                return "ViewTransition";
        }
        if ("object" === typeof type) switch("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof){
            case REACT_PORTAL_TYPE:
                return "Portal";
            case REACT_CONTEXT_TYPE:
                return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
                return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
                var innerType = type.render;
                type = type.displayName;
                type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
                return type;
            case REACT_MEMO_TYPE:
                return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
                innerType = type._payload;
                type = type._init;
                try {
                    return getComponentNameFromType(type(innerType));
                } catch (x) {}
        }
        return null;
    }
    function testStringCoercion(value) {
        return "" + value;
    }
    function checkKeyStringCoercion(value) {
        try {
            testStringCoercion(value);
            var JSCompiler_inline_result = !1;
        } catch (e) {
            JSCompiler_inline_result = !0;
        }
        if (JSCompiler_inline_result) {
            JSCompiler_inline_result = console;
            var JSCompiler_temp_const = JSCompiler_inline_result.error;
            var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
            return testStringCoercion(value);
        }
    }
    function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
        try {
            var name = getComponentNameFromType(type);
            return name ? "<" + name + ">" : "<...>";
        } catch (x) {
            return "<...>";
        }
    }
    function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
    }
    function UnknownOwner() {
        return Error("react-stack-top-frame");
    }
    function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
            var getter = Object.getOwnPropertyDescriptor(config, "key").get;
            if (getter && getter.isReactWarning) return !1;
        }
        return void 0 !== config.key;
    }
    function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
            specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
        }
        warnAboutAccessingKey.isReactWarning = !0;
        Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: !0
        });
    }
    function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
    }
    function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
            $$typeof: REACT_ELEMENT_TYPE,
            type: type,
            key: key,
            props: props,
            _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
            enumerable: !1,
            get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", {
            enumerable: !1,
            value: null
        });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
            configurable: !1,
            enumerable: !1,
            writable: !0,
            value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
            configurable: !1,
            enumerable: !1,
            writable: !0,
            value: null
        });
        Object.defineProperty(type, "_debugStack", {
            configurable: !1,
            enumerable: !1,
            writable: !0,
            value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
            configurable: !1,
            enumerable: !1,
            writable: !0,
            value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
    }
    function jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStack, debugTask) {
        var children = config.children;
        if (void 0 !== children) if (isStaticChildren) if (isArrayImpl(children)) {
            for(isStaticChildren = 0; isStaticChildren < children.length; isStaticChildren++)validateChildKeys(children[isStaticChildren]);
            Object.freeze && Object.freeze(children);
        } else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
        else validateChildKeys(children);
        if (hasOwnProperty.call(config, "key")) {
            children = getComponentNameFromType(type);
            var keys = Object.keys(config).filter(function(k) {
                return "key" !== k;
            });
            isStaticChildren = 0 < keys.length ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
            didWarnAboutKeySpread[children + isStaticChildren] || (keys = 0 < keys.length ? "{" + keys.join(": ..., ") + ": ...}" : "{}", console.error('A props object containing a "key" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />', isStaticChildren, children, keys, children), didWarnAboutKeySpread[children + isStaticChildren] = !0);
        }
        children = null;
        void 0 !== maybeKey && (checkKeyStringCoercion(maybeKey), children = "" + maybeKey);
        hasValidKey(config) && (checkKeyStringCoercion(config.key), children = "" + config.key);
        if ("key" in config) {
            maybeKey = {};
            for(var propName in config)"key" !== propName && (maybeKey[propName] = config[propName]);
        } else maybeKey = config;
        children && defineKeyPropWarningGetter(maybeKey, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
        return ReactElement(type, children, maybeKey, getOwner(), debugStack, debugTask);
    }
    function validateChildKeys(node) {
        isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
    }
    function isValidElement(object) {
        return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    var React = __turbopack_context__.r("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, hasOwnProperty = Object.prototype.hasOwnProperty, isArrayImpl = Array.isArray, createTask = console.createTask ? console.createTask : function() {
        return null;
    };
    React = {
        react_stack_bottom_frame: function(callStackForError) {
            return callStackForError();
        }
    };
    var specialPropKeyWarningShown;
    var didWarnAboutElementRef = {};
    var unknownOwnerDebugStack = React.react_stack_bottom_frame.bind(React, UnknownOwner)();
    var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
    var didWarnAboutKeySpread = {};
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsxDEV = function(type, config, maybeKey, isStaticChildren) {
        var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
        if (trackActualOwner) {
            var previousStackTraceLimit = Error.stackTraceLimit;
            Error.stackTraceLimit = 10;
            var debugStackDEV = Error("react-stack-top-frame");
            Error.stackTraceLimit = previousStackTraceLimit;
        } else debugStackDEV = unknownOwnerDebugStack;
        return jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStackDEV, trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
    };
}();
}),
"[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
'use strict';
if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
;
else {
    module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/compiled/react/cjs/react-jsx-dev-runtime.development.js [app-client] (ecmascript)");
}
}),
]);

//# sourceMappingURL=_0rv5pxl._.js.map