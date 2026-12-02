"use client";

import { useEffect, useRef } from "react";

/**
 * Animated silk background: a small WebGL fragment shader in the style of
 * React Bits' Silk (https://reactbits.dev/backgrounds/silk), written
 * directly against WebGL so no three.js or react-three-fiber is shipped.
 * It sits on top of the static artwork, which stays as the fallback
 * (no WebGL, reduced motion, before the first frame). Pauses off screen.
 */
const VERT = `attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
varying vec2 vUv;
uniform float uTime,uAspect,uGlow,uNoise,uLight;
uniform vec3 uColor;
uniform vec2 uMouse;
float noise(vec2 t){float G=2.71828;vec2 r=G*sin(G*t);return fract(r.x*r.y*(1.+t.x));}
void main(){
  float rnd=noise(gl_FragCoord.xy);
  vec2 uv=vec2(vUv.x*uAspect,vUv.y)*0.9;
  float t=uTime;
  vec2 d=vUv-uMouse; float m=exp(-dot(d,d)*18.)*.12;
  vec2 tex=uv; tex.y+=0.03*sin(8.*tex.x-t)+m;
  float pat=.6+.4*sin(5.*(tex.x+tex.y+cos(3.*tex.x+5.*tex.y)+.02*t)+sin(20.*(tex.x+tex.y-.1*t)));
  float sheen=pow(max(pat,0.),6.)*.5;
  vec3 c=uColor*pow(pat,2.2)+vec3(.55,.75,1.)*sheen*.3+uColor*uGlow*.3;
  if(uLight>.5){
    // Light theme: the same folds, shaded from deep blue (shadow) through
    // bright blue to white (highlight), so the satin keeps its detail.
    float t=smoothstep(.2,1.,pat);
    vec3 deep=vec3(.08,.38,.92),mid=vec3(.42,.72,1.),hi=vec3(.97,.985,1.);
    c=mix(deep,mid,smoothstep(0.,.5,t));
    c=mix(c,hi,smoothstep(.45,.98,t));
    c+=vec3(.5,.7,1.)*sheen*.12;
    c-=rnd/15.*uNoise*.55;
  } else {
    c-=rnd/15.*uNoise;
  }
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function Silk({ className, color = "#2a8dff", glow = 0.35, speed = 0.9, dark = false }: { className?: string; color?: string; glow?: number; speed?: number; dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(U("uColor"), hex(color));
    gl.uniform1f(U("uGlow"), glow);
    gl.uniform1f(U("uNoise"), 3.4);
    // Follows the page theme (a dark-only surface passes `dark`).
    const root = document.documentElement;
    const setLight = () => gl.uniform1f(U("uLight"), !dark && root.dataset.lpTheme === "light" ? 1 : 0);
    setLight();
    const mo = new MutationObserver(setLight);
    mo.observe(root, { attributes: true, attributeFilter: ["data-lp-theme"] });
    const mouse = { x: -1, y: -1 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr * 0.6));
      const h = Math.max(1, Math.round(cv.clientHeight * dpr * 0.6));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform1f(U("uAspect"), cv.clientWidth / Math.max(1, cv.clientHeight));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    let raf = 0;
    let shown = false;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      gl.uniform1f(U("uTime"), ((now - t0) / 1000) * speed * 1.6);
      gl.uniform2f(U("uMouse"), mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!shown) {
        shown = true;
        cv.style.opacity = "1";
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [color, glow, speed, dark]);

  return <canvas ref={ref} className={className} aria-hidden="true" style={{ opacity: 0, transition: "opacity 1.2s ease" }} />;
}
