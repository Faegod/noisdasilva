import { noise3D } from './noise'

export const planetVertex = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  void main() {
    vObj = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

export const planetFragment = /* glsl */ `
  uniform vec3 uC0;
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uAtmos;
  uniform float uAtmosStrength;
  uniform float uSurface;
  uniform float uSeed;
  uniform float uTime;
  uniform float uClouds;
  uniform float uFade;
  uniform float uHighlight;
  uniform vec3 uLightPos;
  varying vec3 vObj;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  ${noise3D}

  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0);
    return t < 0.5 ? mix(uC0, uC1, t * 2.0) : mix(uC1, uC2, (t - 0.5) * 2.0);
  }

  void main() {
    vec3 p = normalize(vObj);
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 sp = p * 2.0 + vec3(uSeed * 1.37, uSeed * 0.71, uSeed * 2.13);

    vec3 col;
    float emissive = 0.0;
    float spec = 0.0;

    if (uSurface < 0.5) {
      // Gigante gasoso: faixas turbulentas com tempestades.
      float warp = fbm(sp * 1.4 + vec3(0.0, 0.0, uTime * 0.006));
      float lat = p.y * 5.5 + warp * 0.75;
      float bands = 0.5 + 0.5 * sin(lat * 3.14159 + snoise(vec3(p.y * 9.0, uSeed, 0.0)) * 1.8);
      float fine = snoise(vec3(p.x * 1.5, p.y * 38.0, p.z * 1.5) + uSeed) * 0.5 + 0.5;
      float t = bands * 0.72 + fine * 0.28;
      vec3 stormC = normalize(vec3(0.7, -0.32, 0.6));
      float storm = (1.0 - smoothstep(0.0, 0.24, distance(p, stormC)));
      float swirl = snoise(vec3(p * 9.0) + uSeed + uTime * 0.02);
      t = mix(t, 0.92 + swirl * 0.08, storm * 0.85);
      col = ramp(t);
      col *= 0.9 + 0.1 * fbm3(sp * 6.0);
    } else if (uSurface < 1.5) {
      float h = fbm(sp * 2.0);
      col = ramp(smoothstep(-0.45, 0.6, h));
      spec = 0.05;
    } else if (uSurface < 2.5) {
      // Mundo de gelo: planícies claras, fendas profundas, calotas.
      float h = fbm(sp * 2.4);
      float cracks = 1.0 - smoothstep(0.0, 0.035, abs(fbm3(sp * 3.6 + 3.0)));
      col = ramp(0.58 + h * 0.45);
      col = mix(col, uC0 * 1.4, cracks * 0.7);
      float cap = smoothstep(0.72, 0.9, abs(p.y) + h * 0.08);
      col = mix(col, uC2 * 1.05, cap);
      spec = 0.45 * (1.0 - cracks);
    } else if (uSurface < 3.5) {
      float h = fbm(sp * 1.6);
      float land = smoothstep(0.02, 0.07, h);
      col = mix(uC0, mix(uC1, uC2, smoothstep(0.1, 0.5, h)), land);
      spec = (1.0 - land) * 0.9;
    } else {
      // Lava: rocha basáltica com veios incandescentes que respiram.
      float h = fbm(sp * 2.2);
      float veins = 1.0 - smoothstep(0.0, 0.045, abs(fbm(sp * 2.8 + 7.0)));
      float pools = smoothstep(0.45, 0.7, fbm3(sp * 1.4 + 2.0));
      col = mix(uC0, uC1, smoothstep(-0.4, 0.5, h));
      emissive = max(veins, pools) * (0.75 + 0.25 * sin(uTime * 0.7 + h * 12.0));
    }

    if (uClouds > 0.0) {
      float c = fbm(sp * 2.2 + vec3(uTime * 0.012, 0.0, uTime * 0.006));
      c = smoothstep(0.05, 0.6, c + 0.1) * uClouds;
      col = mix(col, vec3(0.92, 0.95, 1.0), c);
      spec *= 1.0 - c;
    }

    float ndl = dot(N, L);
    float diff = smoothstep(-0.12, 0.7, ndl);
    vec3 H = normalize(L + V);
    float specular = pow(max(dot(N, H), 0.0), 48.0) * spec * diff;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    vec3 lit = col * (diff * 1.25 + 0.012);
    lit += vec3(1.0, 0.94, 0.84) * specular;
    // Espalhamento atmosférico na borda iluminada.
    lit += uAtmos * fres * uAtmosStrength * (0.06 + smoothstep(-0.35, 0.6, ndl) * 0.9);
    // Emissão (lava) mais visível no lado noturno.
    lit += uC2 * emissive * (1.3 - diff * 0.6) * 1.6;
    lit += uAtmos * fres * uHighlight * 0.6;

    gl_FragColor = vec4(lit * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export const atmosphereVertex = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

export const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  uniform float uFade;
  uniform vec3 uLightPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);
    float rim = 1.0 - abs(dot(N, V));
    float glow = pow(smoothstep(0.0, 1.0, rim), 1.0) * (1.0 - smoothstep(0.82, 1.0, rim));
    glow = pow(glow, 2.2);
    float light = smoothstep(-0.45, 0.55, dot(N, L));
    float a = glow * uStrength * (0.08 + light) * uFade;
    gl_FragColor = vec4(uColor * a, a);
  }
`

export const ringVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vWorldPos;
  void main() {
    vLocal = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

export const ringFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uInner;
  uniform float uOuter;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uFade;
  uniform vec3 uLightPos;
  uniform vec3 uPlanetPos;
  uniform float uPlanetRadius;
  varying vec3 vLocal;
  varying vec3 vWorldPos;
  ${noise3D}
  void main() {
    float r = (length(vLocal.xy) - uInner) / (uOuter - uInner);
    if (r < 0.0 || r > 1.0) discard;
    float bands = snoise(vec3(r * 14.0, uSeed, 0.0)) * 0.5 + 0.5;
    bands = mix(bands, snoise(vec3(r * 60.0, uSeed + 4.0, 0.0)) * 0.5 + 0.5, 0.45);
    bands = mix(bands, snoise(vec3(r * 190.0, uSeed + 9.0, 0.0)) * 0.5 + 0.5, 0.3);
    bands = pow(clamp(bands, 0.0, 1.0), 1.6);
    float gap = smoothstep(0.012, 0.03, abs(r - 0.62)) * (0.55 + 0.45 * smoothstep(0.0, 0.02, abs(r - 0.3)));
    float edge = smoothstep(0.0, 0.06, r) * (1.0 - smoothstep(0.9, 1.0, r));
    float density = (0.35 + bands * 0.85) * gap * edge;

    // Sombra do planeta sobre os anéis.
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 oc = vWorldPos - uPlanetPos;
    float b = dot(oc, L);
    float c = dot(oc, oc) - uPlanetRadius * uPlanetRadius;
    float h = b * b - c;
    float shadow = (h > 0.0 && b < 0.0) ? 0.08 : 1.0;

    vec3 Nr = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
    float facing = abs(dot(Nr, L));
    vec3 col = uColor * (0.1 + 0.85 * shadow * (0.35 + 0.65 * facing)) * (0.7 + bands * 0.45);
    float a = density * uOpacity * uFade * 0.75;
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
