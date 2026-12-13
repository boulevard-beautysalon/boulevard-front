"use client";

import { useEffect, useRef } from "react";

/**
 * The WEBBOND planet as a real round globe turning on its vertical axis.
 * Its surface is a texture made from Christina's planet artwork
 * (/images/footer/webbond-planet-texture.webp, equirectangular), mapped onto a
 * sphere pixel by pixel on a small canvas, with the light and red rim of the logo.
 */
const TEXTURE = "/images/footer/webbond-planet-texture.webp";
const SECONDS_PER_TURN = 14;

export default function WebbondPlanet({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = Math.round((canvas.clientWidth || 44) * Math.min(window.devicePixelRatio || 1, 3));
    canvas.width = size;
    canvas.height = size;

    let raf = 0;
    let visible = true;
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const img = new Image();
    img.src = TEXTURE;
    img.onload = () => {
      if (cancelled) return;
      const tw = img.naturalWidth;
      const th = img.naturalHeight;
      const tc = document.createElement("canvas");
      tc.width = tw;
      tc.height = th;
      const tctx = tc.getContext("2d");
      if (!tctx) return;
      tctx.drawImage(img, 0, 0);
      const tex = tctx.getImageData(0, 0, tw, th).data;

      // Precompute, per output pixel: texture row, longitude offset (in texture px), light and alpha.
      const n = size * size;
      const row = new Int32Array(n);
      const lonPx = new Float32Array(n);
      const light = new Float32Array(n);
      const alpha = new Uint8ClampedArray(n);
      const rim = new Float32Array(n);
      const R = size / 2;
      // light from the upper right, slightly in front (as in the logo)
      const L = [0.55, -0.45, 0.7];
      const ll = Math.hypot(L[0], L[1], L[2]);
      for (let py = 0; py < size; py++) {
        for (let px = 0; px < size; px++) {
          const i = py * size + px;
          const x = (px + 0.5 - R) / R;
          const y = (py + 0.5 - R) / R;
          const d2 = x * x + y * y;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const lat = Math.asin(-y);
          const lon = Math.atan2(x, z);
          row[i] = Math.min(th - 1, Math.max(0, Math.floor(((Math.PI / 2 - lat) / Math.PI) * th)));
          lonPx[i] = ((lon + Math.PI) / (2 * Math.PI)) * tw;
          const ndl = (x * L[0] + y * L[1] + z * L[2]) / ll;
          light[i] = 0.35 + 0.85 * Math.max(0, ndl);
          rim[i] = Math.pow(1 - z, 3);
          // soft anti-aliased edge
          const edge = (1 - Math.sqrt(d2)) * R;
          alpha[i] = Math.max(0, Math.min(255, edge * 255));
        }
      }

      const out = ctx.createImageData(size, size);
      const o = out.data;
      const start = performance.now();

      const draw = (now: number) => {
        const shift = reduced ? 0 : (((now - start) / 1000 / SECONDS_PER_TURN) % 1) * tw;
        for (let i = 0; i < n; i++) {
          const a = alpha[i];
          const k = i * 4;
          if (!a) {
            o[k + 3] = 0;
            continue;
          }
          let u = Math.floor(lonPx[i] + shift) % tw;
          if (u < 0) u += tw;
          const t = (row[i] * tw + u) * 4;
          const l = light[i];
          const rr = rim[i];
          o[k] = tex[t] * l + 255 * rr * 0.9;
          o[k + 1] = tex[t + 1] * l + 40 * rr;
          o[k + 2] = tex[t + 2] * l + 30 * rr;
          o[k + 3] = a;
        }
        ctx.putImageData(out, 0, 0);
        if (!reduced && visible && !cancelled) raf = requestAnimationFrame(draw);
      };

      const io = new IntersectionObserver(([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was && !reduced) raf = requestAnimationFrame(draw);
      });
      io.observe(canvas);
      raf = requestAnimationFrame(draw);
      cleanupIo = () => io.disconnect();
    };

    let cleanupIo = () => {};
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cleanupIo();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
