// GLSL ES 3.00 port of blackhole_clean.py.
//
// Pass 1  TRACE      Schwarzschild null geodesics → one fragment per ASCII cell.
// Pass 2  BRIGHT     shake-rolled grid → 2× bloom source (grid_to_image's `big`).
//         BLUR       separable Gaussian: σ1.5 tight glow (g1), σ9 atmosphere (g2).
// Pass 3  COMPOSITE  "event horizon " glyph mask × grid + CELL_FILL + bloom, × vignette.
//
// Colours are carried in the script's 0–255 units and stored as
// value / (255 · BRIGHTNESS) so RGBA16F and the RGBA8 fallback share one encoding.
// Every fragment shader is highp: mobile mediump (fp16) overflows inside the
// raymarch, which is also why the geodesic term is inverse-radius factored.

export const FULLSCREEN_VS = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const TRACE_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uGridSize;   // cols, rows
uniform vec2 uOffset;     // hero placement offset, reference px
uniform float uFocal;     // (gridW_ref / 2) / tan(fov / 2) · zoom
uniform float uRefScale;  // gridW_ref / 1280 for screen-space rings
uniform vec3 uCamPos;
uniform vec3 uFwd;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uT;
uniform float uMass;
uniform float uStarR;
uniform float uStarGlow;
uniform float uDiskFront;
uniform float uDiskK;
uniform float uJetK;
uniform float uFlash;
uniform vec3 uShock1;     // radius, width, k
uniform vec2 uShock2;     // radius, k
uniform float uFade;
uniform float uEncode;

out vec4 outColor;

const float R_IN = 2.6;
const float R_OUT = 10.5;
const int MAX_STEPS = 140;

float smooth01(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * (3.0 - 2.0 * x);
}

vec3 heatColor(float x) {
  x = clamp(x, 0.0, 1.6);
  if (x < 0.25) return mix(vec3(40.0, 5.0, 0.0), vec3(150.0, 30.0, 5.0), x / 0.25);
  if (x < 0.5) return mix(vec3(150.0, 30.0, 5.0), vec3(255.0, 110.0, 20.0), (x - 0.25) / 0.25);
  if (x < 0.8) return mix(vec3(255.0, 110.0, 20.0), vec3(255.0, 190.0, 90.0), (x - 0.5) / 0.3);
  if (x < 1.2) return mix(vec3(255.0, 190.0, 90.0), vec3(255.0, 240.0, 200.0), (x - 0.8) / 0.4);
  return mix(vec3(255.0, 240.0, 200.0), vec3(255.0), (x - 1.2) / 0.4);
}

vec3 sky(vec3 d, float t) {
  float theta = atan(d.z, d.x);
  float phi = asin(clamp(d.y, -1.0, 1.0));
  vec3 bandAxis = normalize(vec3(0.25, 1.0, 0.35));
  float bd = dot(d, bandAxis) / 0.17;
  float band = exp(-bd * bd);
  float wisps = 0.55 + 0.45 * sin(theta * 7.0 + sin(phi * 9.0) * 2.0) * sin(phi * 13.0 + theta * 3.0);
  // Palette note: the script's violet band (70,60,95) and magenta nebula
  // (35,10,55) are re-tinted to slate / polar-jet blue (DESIGN.md: no purple).
  // Same structure and luminance, cooler hue.
  vec3 col = vec3(56.0, 64.0, 86.0) * (band * wisps) + vec3(120.0, 88.0, 56.0) * (band * band * band * wisps);
  float neb = (0.5 + 0.5 * sin(d.x * 4.0 + d.y * 2.5)) * (0.5 + 0.5 * sin(d.z * 3.5 - d.y * 4.0));
  col += vec3(10.0, 22.0, 50.0) * (neb * neb * neb);
  float gi = floor(theta * 70.0);
  float gj = floor(phi * 70.0);
  float h = fract(sin(gi * 127.1 + gj * 311.7) * 43758.5453);
  float h2 = fract(sin(gi * 269.5 + gj * 183.3) * 43758.5453);
  float star = (h > 0.93 ? 1.0 : 0.0) * (h2 * h2 * h2) * (0.7 + 0.3 * sin(t * 3.0 + h * 50.0));
  vec3 tint = h2 > 0.6 ? vec3(200.0, 220.0, 255.0) : vec3(255.0, 230.0, 200.0);
  return col + tint * (star * (1.2 + 2.0 * band));
}

// Shakura–Sunyaev-style disk with relativistic Doppler beaming (g^3).
vec4 diskShade(vec3 hit, float rh, vec3 v) {
  float phi = atan(hit.z, hit.x);
  float omega = 2.2 * pow(rh, -1.5);
  float ang = phi - omega * uT;
  float lr = log(rh);
  float pat = 0.55 + 0.25 * sin(ang * 3.0 + lr * 9.0)
            + 0.15 * sin(ang * 7.0 - lr * 14.0 + 1.3)
            + 0.1 * sin(ang * 17.0 + lr * 31.0);
  float rings = 0.75 + 0.25 * sin(rh * 6.5);
  float temp = pow(R_IN / rh, 0.75) * (1.0 - 0.85 * sqrt(R_IN / rh)) * 2.6;
  vec3 tang = vec3(-sin(phi), 0.0, cos(phi));
  float speed = 0.55 * sqrt(R_IN / rh);
  float cosT = dot(tang, -normalize(v));
  float g = 1.0 / (sqrt(1.0 - speed * speed) * (1.0 - speed * cosT));
  float inten = temp * pat * rings * g * g * g * uDiskK;
  vec3 col = heatColor(inten * 0.95);
  float blue = clamp(g - 1.0, 0.0, 1.0);
  float red = clamp(1.0 - g, 0.0, 1.0);
  col = col * (1.0 - 0.5 * blue) + vec3(170.0, 200.0, 255.0) * (blue * clamp(inten, 0.0, 1.3) * 0.8);
  col *= 1.0 - 0.45 * red;
  float edge = smooth01((rh - R_IN) / 0.5) * smooth01((R_OUT - rh) / 3.0);
  float alpha = clamp((0.35 + 0.6 * pat) * edge * uDiskK, 0.0, 0.95);
  return vec4(col * 1.25, alpha);
}

float ring(float r, float radius, float width) {
  float x = (r - radius) / width;
  return exp(-x * x);
}

void main() {
  // Cell centre in reference pixels (5×9 cells), origin at grid centre, +y up.
  vec2 pix = vec2((gl_FragCoord.x - uGridSize.x * 0.5) * 5.0,
                  (gl_FragCoord.y - uGridSize.y * 0.5) * 9.0);
  vec2 q = pix - uOffset;
  vec3 vel = normalize(uFwd * uFocal + uRight * q.x + uUp * q.y);
  vec3 pos = uCamPos;
  vec3 lc = cross(pos, vel);
  float h2 = dot(lc, lc);

  vec3 color = vec3(0.0);
  float trans = 1.0;

  for (int i = 0; i < MAX_STEPS; i++) {
    float r = length(pos);
    float dt = clamp(0.11 * r, 0.025, 1.6);
    if (uMass > 0.0) {
      // -1.5 M h² p / r⁵, factored so no intermediate exceeds fp16 range.
      float invR = 1.0 / max(r, 1e-4);
      float invR2 = invR * invR;
      vec3 acc = -1.5 * uMass * h2 * (pos * invR) * invR2 * invR2;
      vel += acc * dt;
    }
    vec3 np = pos + vel * dt;

    if (uJetK > 0.0) {
      float rxz = length(np.xz);
      float ay = abs(np.y);
      float width = 0.18 + 0.07 * ay;
      float pulse = 0.75 + 0.25 * sin(ay * 1.3 - uT * 9.0);
      float rw = rxz / width;
      float em = exp(-rw * rw) * exp(-ay / 11.0) * smooth01((ay - 1.2) / 1.5) * pulse;
      float rc = rxz / (width * 0.4);
      vec3 jc = mix(vec3(90.0, 140.0, 255.0), vec3(220.0, 235.0, 255.0), exp(-rc * rc));
      color += jc * (em * dt * 0.9 * uJetK * trans);
    }

    if (uDiskK > 0.0 && pos.y * np.y < 0.0) {
      float fr = pos.y / (pos.y - np.y);
      vec3 hit = pos + (np - pos) * fr;
      float rh = length(hit.xz);
      if (rh > R_IN && rh < R_OUT && rh > uDiskFront) {
        vec4 ds = diskShade(hit, rh, vel);
        color += ds.rgb * (trans * ds.a);
        trans *= 1.0 - ds.a;
      }
    }

    pos = np;
    float rn = length(np);
    bool done = false;

    if (uStarR > 0.01 && rn < uStarR) {
      vec3 nrm = normalize(np);
      float gran = 0.75 + 0.25 * sin(nrm.x * 23.0 + uT * 2.0) * sin(nrm.y * 19.0 - uT * 1.5) * sin(nrm.z * 21.0);
      float limb = sqrt(clamp(-dot(nrm, normalize(vel)), 0.0, 1.0));
      vec3 c = heatColor(0.9 + 0.5 * limb * gran) * uStarGlow * (0.6 + 0.6 * limb);
      color += c * trans;
      trans = 0.0;
      done = true;
    }
    if (uMass > 0.0 && rn < uMass) done = true;
    if (rn > 45.0 && dot(np, vel) > 0.0) {
      color += sky(normalize(vel), uT) * trans;
      done = true;
    }
    if (done || trans <= 0.02) break;
  }

  // Collapse flash + dual shockwaves, screen space around the hole.
  float pr = length(q);
  color += vec3(62.0, 58.0, 80.0) * uFlash;
  if (uShock1.z > 0.0) {
    color += vec3(255.0, 235.0, 205.0) * (ring(pr, uShock1.x * uRefScale, uShock1.y * uRefScale) * 1.6 * uShock1.z);
  }
  if (uShock2.y > 0.0) {
    color += vec3(110.0, 165.0, 255.0) * (ring(pr, uShock2.x * uRefScale, 11.0 * uRefScale) * 1.4 * uShock2.y);
  }
  color *= uFade;

  outColor = vec4(max(color, vec3(0.0)) * uEncode, 1.0);
}
`;

// Shake-rolled, brightness-scaled bloom source at 2× cell resolution.
export const BRIGHT_FS = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uGridTex;
uniform vec2 uGridSize;
uniform vec3 uShake;      // dx, dy, split (cells)
uniform float uGlowScale; // min(1, 0.5 · glow)

in vec2 vUv;
out vec4 outColor;

void main() {
  vec2 o = vec2(-uShake.x, uShake.y) / uGridSize;
  vec2 sp = vec2(uShake.z, 0.0) / uGridSize;
  vec3 s = vec3(texture(uGridTex, vUv + o - sp).r,
                texture(uGridTex, vUv + o).g,
                texture(uGridTex, vUv + o + sp).b);
  outColor = vec4(clamp(s * 1.35, 0.0, 1.0) * uGlowScale, 1.0);
}
`;

// Separable Gaussian; taps outside the grid read as black (the script's zero PAD).
export const BLUR_FS = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uSrc;
uniform vec2 uStep;   // one texel along the blur axis, in uv
uniform float uSigma;
uniform int uRadius;

in vec2 vUv;
out vec4 outColor;

vec3 tap(vec2 uv) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec3(0.0);
  return texture(uSrc, uv).rgb;
}

void main() {
  vec3 acc = tap(vUv);
  float wsum = 1.0;
  float k = -0.5 / (uSigma * uSigma);
  for (int i = 1; i <= 64; i++) {
    if (i > uRadius) break;
    float fi = float(i);
    float w = exp(k * fi * fi);
    acc += w * (tap(vUv + uStep * fi) + tap(vUv - uStep * fi));
    wsum += 2.0 * w;
  }
  outColor = vec4(acc / wsum, 1.0);
}
`;

export const COMPOSITE_FS = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uGridTex;
uniform sampler2D uAtlas;   // 24 glyph slots: "event horizon 0123456789"
uniform sampler2D uG1;
uniform sampler2D uG2;
uniform ivec2 uGridSize;
uniform ivec2 uCellPx;
uniform vec2 uCanvasPx;
uniform ivec3 uShake;       // dx, dy, split (cells)
uniform float uGlow;
uniform uint uLayer;        // floor(time / 0.12) mod 6

out vec4 outColor;

const int TEXT_LEN = 14;    // "event horizon "
const float CELL_FILL = 0.45;
const float BRIGHTNESS = 1.35;
const float DIGIT_SHARE = 0.14;

uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}

float rand01(uvec3 v) {
  return float(pcg3d(v).x & 0xffffffu) / 16777216.0;
}

vec4 cellAt(ivec2 c) {
  ivec2 w = ((c % uGridSize) + uGridSize) % uGridSize;
  return texelFetch(uGridTex, w, 0);
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  ivec2 cell = px / uCellPx;
  ivec2 inCell = px - cell * uCellPx;

  ivec2 o = ivec2(-uShake.x, uShake.y);
  ivec2 sp = ivec2(uShake.z, 0);
  vec3 s = vec3(cellAt(cell + o - sp).r, cellAt(cell + o).g, cellAt(cell + o + sp).b);
  vec3 g = clamp(s * BRIGHTNESS * BRIGHTNESS, 0.0, 1.0);

  int rTop = uGridSize.y - 1 - cell.y;
  int slot = (rTop * uGridSize.x + cell.x) % TEXT_LEN;
  uvec2 uc = uvec2(cell.x, rTop);
  if (rand01(uvec3(uc, 0u)) < DIGIT_SHARE) {
    slot = TEXT_LEN + int(rand01(uvec3(uc, uLayer + 1u)) * 10.0);
  }
  ivec2 glyphPx = ivec2(slot * uCellPx.x + inCell.x, uCellPx.y - 1 - inCell.y);
  float mask = clamp(texelFetch(uAtlas, glyphPx, 0).a * 1.7, 0.0, 1.0);

  vec3 col = g * mask;
  col = min(col + g * CELL_FILL, vec3(1.0));

  vec2 uv = gl_FragCoord.xy / uCanvasPx;
  vec3 g1 = texture(uG1, uv).rgb;
  vec3 g2 = min(texture(uG2, uv).rgb * 1.7, vec3(1.0));
  col = min(col + g1 * 0.32, vec3(1.0));
  col = min(col + g2 * (0.45 * uGlow), vec3(1.0));

  vec2 d2 = (uv - 0.5) * 2.0;
  float vig = clamp(1.15 - 0.4 * dot(d2, d2), 0.35, 1.0);
  // Lift true black to the page's void (#06070B) so the canvas melts into it.
  outColor = vec4(max(col * vig, vec3(6.0, 7.0, 11.0) / 255.0), 1.0);
}
`;
