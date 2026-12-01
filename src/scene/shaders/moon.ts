import { noise3D } from './noise'

// Lua: crateras procedurais (campo celular 3D) + regolito em fbm.
export const moonFragment = /* glsl */ `
  uniform float uFade;
  uniform float uHighlight;
  uniform float uDetail;
  uniform vec3 uLightPos;
  varying vec3 vObj;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  ${noise3D}

  // Hash sem seno (estável em GPUs móveis).
  vec3 hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  // Retorna altura de cratera (borda elevada, fundo afundado).
  float craters(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float h = 0.0;
    for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++)
    for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z));
      vec3 o = hash3(i + g);
      vec3 d = g + o - f;
      float r = 0.25 + o.x * 0.3;
      float dist = length(d) / r;
      if (o.y > 0.55 && dist < 1.4) {
        // Perfil de cratera em unidades do raio da cratera: fundo raso, borda suave.
        float bowl = (smoothstep(0.0, 1.0, dist) - 1.0) * 0.45 * r;
        float k = (dist - 1.0) * 4.0;
        float rim = exp(-k * k) * 0.12 * r;
        h += mix(bowl + rim, 0.0, smoothstep(1.0, 1.4, dist));
      }
    }
    return h;
  }

  void main() {
    vec3 p = normalize(vObj);
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float maria = smoothstep(-0.05, 0.35, fbm(p * 1.6 + 4.0));
    // Tamanho aproximado do pixel na superfície (suave, por pixel — evita blocos 2x2).
    float fp = distance(cameraPosition, vWorldPos) / length(vObj) * 0.0016;
    float lod1 = 1.0 - smoothstep(0.02, 0.08, fp);
    float lod2 = 1.0 - smoothstep(0.006, 0.025, fp);
    float c1 = lod1 > 0.0 ? craters(p * 4.0) * lod1 : 0.0;
    float c2 = (uDetail > 0.5 && lod2 > 0.0) ? craters(p * 11.0 + 7.0) * lod2 : 0.0;
    float lod3 = 1.0 - smoothstep(0.002, 0.008, fp);
    float c3 = (uDetail > 0.5 && lod3 > 0.0) ? craters(p * 34.0 + 3.0) * lod3 : 0.0;
    float reg = mix(0.5, fbm(p * 14.0) * 0.5 + 0.5, lod2);
    float grit = lod3 > 0.0 ? fbm3(p * 90.0) * lod3 : 0.0;
    float hills = lod1 > 0.0 ? fbm(p * 9.0) * lod1 : 0.0;
    // Altura em unidades de mundo (proporcional ao raio da Lua), para relevo crível.
    float R = length(vObj);
    float h = R * (c1 / 4.0 + c2 / 11.0 + c3 / 34.0) * 0.8 + R * hills * 0.006;

    // Bump mapping em espaço de tela (barato: sem reavaliar crateras).
    vec3 sx = dFdx(vWorldPos);
    vec3 sy = dFdy(vWorldPos);
    // Atenua o relevo em ângulos rasantes (perto do horizonte), onde ele serrilharia.
    float graze = smoothstep(0.04, 0.3, dot(N, V));
    vec2 dh = vec2(dFdx(h), dFdy(h)) * graze;
    vec3 r1 = cross(sy, N);
    vec3 r2 = cross(N, sx);
    float det = dot(sx, r1);
    vec3 bump = sign(det) * (dh.x * r1 + dh.y * r2);
    vec3 n = normalize(abs(det) * N - bump);
    if (abs(det) < 1e-12) n = N;

    vec3 base = mix(vec3(0.62, 0.61, 0.6), vec3(0.32, 0.33, 0.36), maria);
    base *= 0.82 + reg * 0.3 + grit * 0.05 * graze;
    base *= 1.0 + clamp(c2 + c3, -0.3, 0.2) * 0.25;

    float diff = max(dot(n, L), 0.0);
    // Reflexão retro (opposition surge) suave típica do regolito.
    float back = pow(max(dot(V, L), 0.0), 6.0) * 0.15;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 lit = base * (diff * 1.35 + back + 0.018);
    lit += vec3(0.75, 0.82, 1.0) * fres * 0.12 * smoothstep(-0.3, 0.4, dot(N, L));
    lit += vec3(0.85, 0.9, 1.0) * fres * uHighlight * 0.5;
    gl_FragColor = vec4(lit * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
