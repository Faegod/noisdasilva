export const starVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float s = length(modelMatrix[0].xyz);
    mv.xy += position.xy * s;
    gl_Position = projectionMatrix * mv;
  }
`

export const starFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  uniform float uSeed;
  uniform float uSpikes;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv - 0.5;
    float d = length(uv);
    float twinkle = 0.88 + 0.12 * sin(uTime * (1.1 + uSeed) + uSeed * 20.0);
    float core = exp(-d * d * 260.0) * 1.6;
    float halo = exp(-d * 11.0) * 0.45;
    float spikeH = exp(-abs(uv.y) * 140.0) * exp(-abs(uv.x) * 7.0);
    float spikeV = exp(-abs(uv.x) * 140.0) * exp(-abs(uv.y) * 7.0);
    float ring = (1.0 - smoothstep(0.0, 0.012, abs(d - 0.36))) * 0.0;
    float a = (core + halo + (spikeH + spikeV) * uSpikes + ring) * uIntensity * twinkle;
    a *= (1.0 - smoothstep(0.35, 0.5, d));
    vec3 col = mix(uColor, vec3(1.0), clamp(core * 0.6, 0.0, 1.0));
    gl_FragColor = vec4(col * a, a);
  }
`
