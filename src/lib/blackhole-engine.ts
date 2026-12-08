// WebGL2 host for the black hole: owns the context, framebuffers, glyph atlas
// and the three-pass pipeline. Pure WebGL2 — no Three.js, no PixiJS.

import { cameraAt, envelopesAt, CELL_H, CELL_W, REF_WIDTH } from "./blackhole-scene";
import { BLUR_FS, BRIGHT_FS, COMPOSITE_FS, FULLSCREEN_VS, TRACE_FS } from "./blackhole-shaders";
import type { SimClock } from "./timeline";

const GLYPHS = "event horizon 0123456789";
const ENCODE = 1 / (255 * 1.35);
const DIGIT_SWAP = 0.12;
const N_LAYERS = 6;

export interface FrameInput {
  clock: SimClock;
  /** Flash, shockwaves and shake allowed (off for reduced motion / skip). */
  effects: boolean;
  /** 0 = full-screen intro framing, 1 = settled hero framing. */
  layout: number;
  parallax: { x: number; y: number };
  shake: { dx: number; dy: number; split: number };
  /** Wall-clock seconds, for the 0.12 s digit cycle. */
  wallTime: number;
}

interface Target {
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
  w: number;
  h: number;
}

type Uniforms = Record<string, WebGLUniformLocation | null>;

interface Program {
  prog: WebGLProgram;
  u: Uniforms;
}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;

export function isSoftwareRenderer(gl: WebGL2RenderingContext): boolean {
  let renderer = String(gl.getParameter(gl.RENDERER) ?? "");
  // Modern browsers expose the real renderer directly; only fall back to the
  // (deprecated in Firefox) debug extension when the string is masked.
  if (!renderer || /^webkit webgl$|^webgl/i.test(renderer)) {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) renderer += " " + String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "");
  }
  return SOFTWARE_RENDERER.test(renderer);
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[blackhole] shader compile failed:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function link(gl: WebGL2RenderingContext, fsSrc: string, names: string[]): Program | null {
  const vs = compile(gl, gl.VERTEX_SHADER, FULLSCREEN_VS);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[blackhole] program link failed:", gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  const u: Uniforms = {};
  for (const n of names) u[n] = gl.getUniformLocation(prog, n);
  return { prog, u };
}

/** Grid + per-cell pixel size for a viewport, keeping the script's 5:9 glyph aspect. */
export function gridFor(cssW: number, cssH: number, dpr: number) {
  const cols = cssW >= 900 ? 256 : Math.max(56, Math.min(256, Math.round(cssW / 4)));
  const cellCssW = cssW / cols;
  const rows = Math.max(24, Math.round(cssH / ((cellCssW * CELL_H) / CELL_W)));
  const cellW = Math.max(3, Math.round(cellCssW * dpr));
  const cellH = Math.max(5, Math.round((cellW * CELL_H) / CELL_W));
  return { cols, rows, cellW, cellH };
}

export class BlackHoleEngine {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private vao: WebGLVertexArrayObject;
  private trace: Program;
  private bright: Program;
  private blur: Program;
  private composite: Program;
  private floatTargets: boolean;
  private grid: Target | null = null;
  private brightT: Target | null = null;
  private tmp: Target | null = null;
  private g1: Target | null = null;
  private g2: Target | null = null;
  private atlas: WebGLTexture | null = null;
  private cols = 0;
  private rows = 0;
  private cellW = 0;
  private cellH = 0;
  private portrait = false;
  private fontFamily: string;
  lost = false;

  static create(canvas: HTMLCanvasElement, opts: { allowSoftware?: boolean } = {}): BlackHoleEngine | null {
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: !opts.allowSoftware,
      });
    } catch {
      gl = null;
    }
    if (!gl) return null;
    if (!opts.allowSoftware && isSoftwareRenderer(gl)) return null;
    try {
      return new BlackHoleEngine(canvas, gl);
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    const trace = link(gl, TRACE_FS, [
      "uGridSize", "uOffset", "uFocal", "uRefScale", "uCamPos", "uFwd", "uRight", "uUp", "uT",
      "uMass", "uStarR", "uStarGlow", "uDiskFront", "uDiskK", "uJetK", "uFlash", "uShock1",
      "uShock2", "uFade", "uEncode",
    ]);
    const bright = link(gl, BRIGHT_FS, ["uGridTex", "uGridSize", "uShake", "uGlowScale"]);
    const blur = link(gl, BLUR_FS, ["uSrc", "uStep", "uSigma", "uRadius"]);
    const composite = link(gl, COMPOSITE_FS, [
      "uGridTex", "uAtlas", "uG1", "uG2", "uGridSize", "uCellPx", "uCanvasPx", "uShake", "uGlow", "uLayer",
    ]);
    const vao = gl.createVertexArray();
    if (!trace || !bright || !blur || !composite || !vao) throw new Error("blackhole: GL init failed");
    this.trace = trace;
    this.bright = bright;
    this.blur = blur;
    this.composite = composite;
    this.vao = vao;
    this.floatTargets = this.probeFloatTargets();
    this.fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "monospace";
  }

  /** RGBA16F render targets need EXT_color_buffer_float; otherwise fall back to RGBA8. */
  private probeFloatTargets(): boolean {
    const gl = this.gl;
    if (!gl.getExtension("EXT_color_buffer_float")) return false;
    const t = this.makeTarget(4, 4, true, gl.CLAMP_TO_EDGE);
    if (!t) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(t.fbo);
    gl.deleteTexture(t.tex);
    return ok;
  }

  get usesFloat(): boolean {
    return this.floatTargets;
  }

  private makeTarget(w: number, h: number, float: boolean, wrap: number): Target | null {
    const gl = this.gl;
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!tex || !fbo) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fbo, w, h };
  }

  private freeTarget(t: Target | null) {
    if (!t) return;
    this.gl.deleteFramebuffer(t.fbo);
    this.gl.deleteTexture(t.tex);
  }

  resize(cssW: number, cssH: number, dpr: number) {
    const g = gridFor(cssW, cssH, dpr);
    this.portrait = cssW / Math.max(cssH, 1) < 0.9;
    const gridChanged = g.cols !== this.cols || g.rows !== this.rows;
    const cellChanged = g.cellW !== this.cellW || g.cellH !== this.cellH;
    this.cols = g.cols;
    this.rows = g.rows;
    this.cellW = g.cellW;
    this.cellH = g.cellH;
    this.canvas.width = g.cols * g.cellW;
    this.canvas.height = g.rows * g.cellH;

    if (gridChanged || !this.grid) {
      const gl = this.gl;
      [this.grid, this.brightT, this.tmp, this.g1, this.g2].forEach((t) => this.freeTarget(t));
      const f = this.floatTargets;
      this.grid = this.makeTarget(g.cols, g.rows, f, gl.REPEAT);
      const bw = g.cols * 2;
      const bh = g.rows * 2;
      this.brightT = this.makeTarget(bw, bh, f, gl.CLAMP_TO_EDGE);
      this.tmp = this.makeTarget(bw, bh, f, gl.CLAMP_TO_EDGE);
      this.g1 = this.makeTarget(bw, bh, f, gl.CLAMP_TO_EDGE);
      this.g2 = this.makeTarget(bw, bh, f, gl.CLAMP_TO_EDGE);
    }
    if (cellChanged || !this.atlas) this.buildAtlas();
  }

  /** Re-bake glyphs once the web font has loaded. */
  refreshFont() {
    this.buildAtlas();
  }

  private buildAtlas() {
    const gl = this.gl;
    const w = this.cellW;
    const h = this.cellH;
    const c = document.createElement("canvas");
    c.width = w * GLYPHS.length;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const fontPx = Math.min(h * 0.98, w / 0.6);
    ctx.font = `500 ${fontPx}px ${this.fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "white";
    const baseline = Math.round(h * 0.74);
    for (let i = 0; i < GLYPHS.length; i++) {
      const ch = GLYPHS[i];
      const x0 = i * w;
      if (ch === " ") {
        // The script's centred micro-dot: 0.7 after the ×1.7 mask gain.
        const dw = Math.max(1, Math.round(w * 0.4));
        const dh = Math.max(1, Math.round(h / 9));
        ctx.globalAlpha = 0.7 / 1.7;
        ctx.fillRect(x0 + Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
        ctx.globalAlpha = 1;
        continue;
      }
      const adv = ctx.measureText(ch).width;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, w, h);
      ctx.clip();
      ctx.fillText(ch, x0 + (w - adv) / 2, baseline);
      ctx.restore();
    }
    if (!this.atlas) this.atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  private bindTarget(t: Target | null) {
    const gl = this.gl;
    if (t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, t.w, t.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  private draw() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  private blurPass(src: Target, dst: Target, sigma: number) {
    const gl = this.gl;
    const { prog, u } = this.blur;
    const radius = Math.ceil(sigma * 3);
    gl.useProgram(prog);
    gl.uniform1i(u.uSrc, 0);
    gl.uniform1f(u.uSigma, sigma);
    gl.uniform1i(u.uRadius, radius);
    gl.activeTexture(gl.TEXTURE0);

    this.bindTarget(this.tmp);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform2f(u.uStep, 1 / src.w, 0);
    this.draw();

    this.bindTarget(dst);
    gl.bindTexture(gl.TEXTURE_2D, this.tmp!.tex);
    gl.uniform2f(u.uStep, 0, 1 / src.h);
    this.draw();
  }

  render(f: FrameInput) {
    const gl = this.gl;
    if (this.lost || gl.isContextLost() || !this.grid || !this.brightT || !this.g1 || !this.g2 || !this.atlas) {
      return;
    }
    gl.bindVertexArray(this.vao);
    gl.disable(gl.BLEND);

    const env = envelopesAt(f.clock.tEnv, f.effects);
    const cam = cameraAt(f.clock, f.parallax);
    const gridWRef = this.cols * CELL_W;
    const gridHRef = this.rows * CELL_H;

    // Settled hero placement: upper-right on desktop, top-centre in portrait.
    const target = this.portrait ? { x: 0.5, y: 0.22, zoom: 0.78 } : { x: 0.7, y: 0.4, zoom: 0.62 };
    const k = f.layout;
    const offX = (target.x - 0.5) * gridWRef * k;
    const offY = (0.5 - target.y) * gridHRef * k;
    const zoom = 1 + (target.zoom - 1) * k;
    const focal = ((gridWRef / 2) / Math.tan(cam.fov / 2)) * zoom;

    // Pass 1 — geodesic raymarch into the cell grid.
    const t = this.trace;
    this.bindTarget(this.grid);
    gl.useProgram(t.prog);
    gl.uniform2f(t.u.uGridSize, this.cols, this.rows);
    gl.uniform2f(t.u.uOffset, offX, offY);
    gl.uniform1f(t.u.uFocal, focal);
    gl.uniform1f(t.u.uRefScale, (gridWRef / REF_WIDTH) * zoom);
    gl.uniform3fv(t.u.uCamPos, cam.pos);
    gl.uniform3fv(t.u.uFwd, cam.fwd);
    gl.uniform3fv(t.u.uRight, cam.right);
    gl.uniform3fv(t.u.uUp, cam.up);
    gl.uniform1f(t.u.uT, f.clock.tAnim);
    gl.uniform1f(t.u.uMass, env.mass);
    gl.uniform1f(t.u.uStarR, env.starR);
    gl.uniform1f(t.u.uStarGlow, env.starGlow);
    gl.uniform1f(t.u.uDiskFront, env.diskFront);
    gl.uniform1f(t.u.uDiskK, env.diskK);
    gl.uniform1f(t.u.uJetK, env.jetK);
    gl.uniform1f(t.u.uFlash, env.flash);
    gl.uniform3f(t.u.uShock1, env.shock1.radius, env.shock1.width, env.shock1.k);
    gl.uniform2f(t.u.uShock2, env.shock2.radius, env.shock2.k);
    gl.uniform1f(t.u.uFade, env.fade);
    gl.uniform1f(t.u.uEncode, ENCODE);
    this.draw();

    // Pass 2 — bloom source + separable tight/wide blurs.
    const b = this.bright;
    this.bindTarget(this.brightT);
    gl.useProgram(b.prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.grid.tex);
    gl.uniform1i(b.u.uGridTex, 0);
    gl.uniform2f(b.u.uGridSize, this.cols, this.rows);
    gl.uniform3f(b.u.uShake, f.shake.dx, f.shake.dy, f.shake.split);
    gl.uniform1f(b.u.uGlowScale, Math.min(1, 0.5 * env.glow));
    this.draw();
    this.blurPass(this.brightT, this.g1, 1.5);
    this.blurPass(this.brightT, this.g2, 9);

    // Pass 3 — ASCII telemetry composite + vignette.
    const c = this.composite;
    this.bindTarget(null);
    gl.useProgram(c.prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.grid.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.g1.tex);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.g2.tex);
    gl.uniform1i(c.u.uGridTex, 0);
    gl.uniform1i(c.u.uAtlas, 1);
    gl.uniform1i(c.u.uG1, 2);
    gl.uniform1i(c.u.uG2, 3);
    gl.uniform2i(c.u.uGridSize, this.cols, this.rows);
    gl.uniform2i(c.u.uCellPx, this.cellW, this.cellH);
    gl.uniform2f(c.u.uCanvasPx, this.canvas.width, this.canvas.height);
    gl.uniform3i(c.u.uShake, f.shake.dx, f.shake.dy, f.shake.split);
    gl.uniform1f(c.u.uGlow, env.glow);
    gl.uniform1ui(c.u.uLayer, Math.floor(f.wallTime / DIGIT_SWAP) % N_LAYERS);
    this.draw();
    gl.activeTexture(gl.TEXTURE0);
  }

  dispose() {
    const gl = this.gl;
    [this.grid, this.brightT, this.tmp, this.g1, this.g2].forEach((t) => this.freeTarget(t));
    if (this.atlas) gl.deleteTexture(this.atlas);
    gl.deleteProgram(this.trace.prog);
    gl.deleteProgram(this.bright.prog);
    gl.deleteProgram(this.blur.prog);
    gl.deleteProgram(this.composite.prog);
    gl.deleteVertexArray(this.vao);
  }
}
