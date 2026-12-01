import{r as v,j as c}from"./react-BuvZlSO-.js";import{v as Re,c as y,k as We,w as te,x as W,m as C,y as A,t as z,D as le,z as _e,E as ve,S as Ie,M as Le,G as Ve,O as De,H as Oe,J as Ee,K as ce,F as Ne,X as Be,Y as Ge,N as Ue}from"./three-CeUaDhDC.js";import{u as E,a as _,C as He,b as $e,L as qe,c as Ke,P as Ye}from"./r3f-Clx7lCcg.js";import{u as M,I as Qe,a as Xe,b as se,s as ne,p as we,c as ie,r as k,m as U,d as Je,l as Ze,i as et}from"./index-DeyZPmkj.js";Re.enabled=!1;const g={uTime:{value:0},uStarReveal:{value:0},uFormation:{value:0},uDim:{value:1},uBodies:{value:0},uPixelRatio:{value:1}},H={clock:0,scale:1},Se=new y(0,0,0),L=120;function pe(e,a,t){const i=Math.min(1,Math.max(0,(t-e)/(a-e)));return i*i*(3-2*i)}function F(e,a,t,i){return e+(a-e)*(1-Math.exp(-t*i))}function ue(e,a,t){const i=e.phase+a*e.speed,n=(e.inclination??0)*Math.PI/180,o=Math.cos(i)*e.radius,s=Math.sin(i)*e.radius;return t.set(o,s*Math.sin(n),s*Math.cos(n))}function oe(e){let a=e>>>0;return()=>{a=a+1831565813>>>0;let t=a;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function q(e){let a=0,t=0;for(;a===0;)a=e();for(;t===0;)t=e();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*t)}const tt={overview:1,constellation:.85,memory:.5,planet:.72,moon:.22,secret:.6};function ot(){const e=E(a=>a.gl);return _((a,t)=>{const i=Math.min(t,.05),n=M.getState();g.uTime.value+=i,g.uPixelRatio.value=e.getPixelRatio();const o=n.reducedMotion?Qe:Xe;if(n.phase==="intro"&&!n.introSkipped){const l=n.introStartedAt===null?0:(performance.now()-n.introStartedAt)/1e3;g.uStarReveal.value=pe(o.stars[0],o.stars[1],l),g.uFormation.value=pe(o.galaxy[0],o.galaxy[1],l)}else g.uStarReveal.value=F(g.uStarReveal.value,1,2.5,i),g.uFormation.value=F(g.uFormation.value,1,1.6,i);let s=0;n.phase==="travel"&&(s=1),n.phase==="explore"&&(s=n.focus.kind==="moon"?0:1),g.uBodies.value=F(g.uBodies.value,s,n.phase==="travel"?.9:1.6,i);const r=n.phase==="explore"?tt[n.focus.kind]??1:1;g.uDim.value=F(g.uDim.value,r,n.focus.kind==="moon"?.7:2,i);const d=n.focus.kind==="planet"||n.focus.kind==="moon";H.scale=d?0:F(H.scale,1,.8,i),H.clock+=i*H.scale},-10),null}const V=He.ACTION,K=new y,X=new y,O=new y(0,1,0);function I(e){return e<.9}function Me(e){const a=I(e)?1.25+(1-e)*.55:e<1.3?1.12:1;return{pos:new y(0,112,205).multiplyScalar(a),target:new y(0,2,0),min:40,max:560,panel:!1}}function J(e,a){const t=k.get(e);return t?t.getWorldPosition(a):null}function at(e,a){switch(e.kind){case"overview":return Me(a);case"constellation":{const t=ie.find(s=>s.id===e.id);if(!t)return null;const i=new y(...t.position),n=i.clone().sub(new y(0,t.position[1]*.4,0)).normalize(),o=t.scale*(I(a)?4.4:3.1);return{pos:i.clone().addScaledVector(n,-o).addScaledVector(O,t.scale*.2),target:i,min:t.scale*.8,max:t.scale*7,panel:!1}}case"memory":{const t=ie.find(r=>r.id===e.constellationId),i=J(`star:${e.memoryId}`,new y);if(!t||!i)return null;const o=new y(...t.position).clone().sub(new y(0,t.position[1]*.4,0)).normalize(),s=t.scale*1.25;return{pos:i.clone().addScaledVector(o,-s).addScaledVector(O,t.scale*.12),target:i,min:t.scale*.35,max:t.scale*4,panel:!0}}case"planet":{const t=we.find(d=>d.id===e.id),i=J(`planet:${e.id}`,new y);if(!t||!i)return null;const n=i.clone().negate().normalize(),o=K.crossVectors(n,O).normalize(),s=new y().addScaledVector(n,.62).addScaledVector(o,.72).addScaledVector(O,.28).normalize(),r=t.radius*(t.look.rings?6.2:4.6)*(I(a)?1.35:1);return{pos:i.clone().addScaledVector(s,r),target:i,min:t.radius*1.6,max:t.radius*16,panel:!0}}case"moon":{const t=J("moon",new y);if(!t)return null;const i=U.radius,n=t.clone().negate().normalize(),o=new y().crossVectors(n,O).normalize(),r=new y().crossVectors(o,n).normalize().clone().addScaledVector(n,.35).normalize(),d=n.clone().multiplyScalar(.8).addScaledVector(o,.42).normalize();d.addScaledVector(r,-d.dot(r)).normalize();const l=t.clone().addScaledVector(r,i*1.03),m=l.clone().addScaledVector(d,i*3).addScaledVector(r,I(a)?-i*.5:-i*.34);return{pos:l,target:m,min:i*.5,max:i*8,panel:!1,locked:!0}}case"secret":{const t=ne.find(o=>o.id===e.id);if(!t||t.kind==="comet")return null;const i=J(`secret:${t.id}`,new y);if(!i)return null;const n=i.clone().normalize();return{pos:i.clone().addScaledVector(n,-18).addScaledVector(O,4),target:i,min:4,max:80,panel:!0}}}}function rt(e,a,t,i){const n=t?1:1-Math.pow(1-Math.min(1,e/22),3),o=-.5+n*.75+e*.005,s=I(i)?1.25:1,r=(780-n*520)*s,d=(30+n*140)*s;a.pos.set(Math.sin(o)*r,d,Math.cos(o)*r),a.target.set(0,(I(i)?96:84)*(.3+.7*n),0)}const he=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;function st(){const e=v.useRef(null),a=E(r=>r.camera),t=E(r=>r.size),i=v.useRef({active:!1,t:0,duration:3,from:new y,fromT:new y,to:new y,toT:new y,ctrl:new y,shot:null,travel:!1}),n=v.useRef(0),o=v.useRef({pos:new y,target:new y}),s=v.useRef(45);return v.useEffect(()=>{const r=t.width/t.height;s.current=I(r)?60:45,a.fov=s.current,a.updateProjectionMatrix()},[t,a]),v.useEffect(()=>{Je.current=a},[a]),v.useEffect(()=>{const r=e.current;if(!r)return;r.smoothTime=.35,r.draggingSmoothTime=.18,r.azimuthRotateSpeed=.45,r.polarRotateSpeed=.45,r.dollySpeed=.5,r.truckSpeed=1.2,r.minPolarAngle=.12,r.maxPolarAngle=Math.PI-.12,r.dollyToCursor=!1,r.mouseButtons.left=V.ROTATE,r.mouseButtons.right=V.TRUCK,r.mouseButtons.middle=V.DOLLY,r.mouseButtons.wheel=V.DOLLY,r.touches.one=V.TOUCH_ROTATE,r.touches.two=V.TOUCH_DOLLY_TRUCK,r.touches.three=V.TOUCH_TRUCK,r.setBoundary(new We(new y(-260,-160,-260),new y(260,200,260))),r.boundaryFriction=.2,r.enabled=!1;const d=()=>{n.current=0;const l=M.getState();!l.guideSeen&&l.phase==="explore"&&l.markGuideSeen()};return r.addEventListener("controlstart",d),()=>r.removeEventListener("controlstart",d)},[]),v.useEffect(()=>{const r=()=>{const l=e.current;if(!l)return;const m=M.getState(),h=t.width/t.height,u=m.phase==="travel",f=u?Me(h):at(m.focus,h),p=i.current;if(!f){p.active=!1,p.shot=null,m.setFlying(!1),l.enabled=!0;return}l.getPosition(p.from,!1),l.getTarget(p.fromT,!1),p.to.copy(f.pos),p.toT.copy(f.target),p.shot=f,p.travel=u;const b=p.from.distanceTo(p.to);p.ctrl.addVectors(p.from,p.to).multiplyScalar(.5),p.ctrl.addScaledVector(O,Math.min(b*.22,90)),u&&p.ctrl.set(90,70,260);let x=Math.min(5.2,Math.max(2.4,2+b/160));u&&(x=m.introSkipped?3.2:6),m.focus.kind==="moon"&&!u&&(x=6.5),m.reducedMotion&&(x=.9),p.duration=x,p.t=0,p.active=!0,l.enabled=!1,m.setFlying(!0),b>20&&se.sfx("travel");const S=I(h),P=f.pos.distanceTo(f.target),w=Math.tan(s.current*Math.PI/180/2)*P;f.panel&&h>1.1?l.setFocalOffset(w*h*.38,0,0,!0):f.panel&&S?l.setFocalOffset(0,w*.45,0,!0):l.setFocalOffset(0,0,0,!0)};return M.subscribe((l,m)=>{l.flightId!==m.flightId&&r()})},[t]),_((r,d)=>{const l=e.current;if(!l)return;const m=Math.min(d,1/20),h=M.getState(),u=i.current;if(h.phase==="intro"){const f=h.introStartedAt===null?0:(performance.now()-h.introStartedAt)/1e3;rt(f,o.current,h.reducedMotion,t.width/t.height),l.setLookAt(o.current.pos.x,o.current.pos.y,o.current.pos.z,o.current.target.x,o.current.target.y,o.current.target.z,!1),l.update(m);return}if(u.active){u.t=Math.min(1,u.t+m/u.duration);const f=he(u.t),p=1-f;K.set(0,0,0).addScaledVector(u.from,p*p).addScaledVector(u.ctrl,2*p*f).addScaledVector(u.to,f*f);const b=he(Math.min(1,u.t*1.18));if(X.lerpVectors(u.fromT,u.toT,b),l.setLookAt(K.x,K.y,K.z,X.x,X.y,X.z,!1),l.update(m),u.travel&&(a.fov=s.current+Math.sin(u.t*Math.PI)*9,a.updateProjectionMatrix()),u.t>=1){u.active=!1,h.setFlying(!1),u.travel&&(a.fov=s.current,a.updateProjectionMatrix(),h.arrive());const x=u.shot;x&&(l.minDistance=x.min,l.maxDistance=x.max,l.enabled=!x.locked),n.current=0}return}if(h.focus.kind==="moon"&&u.shot?.locked){const f=g.uTime.value,p=u.to,b=u.toT;l.setLookAt(p.x,p.y+Math.sin(f*.25)*.02,p.z,b.x+Math.sin(f*.11)*.15,b.y+Math.sin(f*.17)*.06,b.z,!0),l.enabled||l.update(m);return}if(n.current+=m,h.focus.kind==="overview"&&n.current>9&&!h.mapOpen){const f=Math.min(1,(n.current-9)/4);l.rotate(m*.018*f*(h.reducedMotion?0:1),0,!1)}}),c.jsx($e,{ref:e,makeDefault:!0})}const nt={high:14e3,medium:9e3,low:5e3},ge=["#9db4ff","#b8c9ff","#dfe6ff","#fff4e8","#ffe2b8","#ffc58f"].map(e=>new z(e)),xe=[.08,.16,.34,.24,.12,.06];function it(e){let a=0;for(let t=0;t<xe.length;t++)if(a+=xe[t],e<=a)return ge[t];return ge[2]}const lt=`
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uStarReveal;
  uniform float uDim;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.78 + 0.22 * sin(uTime * (0.6 + aSeed * 2.2) + aSeed * 40.0);
    // Surgimento escalonado: estrelas brilhantes surgem primeiro.
    float reveal = smoothstep(aSeed * 0.85, aSeed * 0.85 + 0.15, uStarReveal);
    float size = aSize * uPixelRatio;
    gl_PointSize = clamp(size, 1.0, 64.0);
    vColor = aColor;
    vAlpha = reveal * twinkle * mix(0.25, 1.0, uDim);
    vSpike = smoothstep(4.5, 9.0, aSize);
  }
`,ct=`
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = exp(-d * d * 90.0);
    float halo = exp(-d * 9.0) * 0.35;
    float spikes = (exp(-abs(uv.x) * 70.0) * exp(-abs(uv.y) * 7.0) + exp(-abs(uv.y) * 70.0) * exp(-abs(uv.x) * 7.0)) * vSpike * 0.55;
    float a = (core + halo + spikes) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`;function ut({quality:e}){const{geometry:a,material:t}=v.useMemo(()=>{const i=nt[e],n=oe(7),o=new Float32Array(i*3),s=new Float32Array(i*3),r=new Float32Array(i),d=new Float32Array(i);for(let h=0;h<i;h++){const u=n()<.14,f=u?260+n()*340:900+n()*1300,p=n()*2-1,b=n()*Math.PI*2;let x=p;!u&&n()<.35&&(x=(n()-.5)*.22);const S=Math.sqrt(1-x*x),P=S*Math.cos(b),w=S*Math.sin(b),B=x*.9+P*.42,R=P*.9-x*.42;o.set([R*f,B*f,w*f],h*3);const T=it(n());s.set([T.r,T.g,T.b],h*3);const j=Math.pow(n(),5.5);r[h]=(u?1.6:1.1)+j*(u?10:8),d[h]=1-j*.9-n()*.1}const l=new te;l.setAttribute("position",new W(o,3)),l.setAttribute("aColor",new W(s,3)),l.setAttribute("aSize",new W(r,1)),l.setAttribute("aSeed",new W(d,1));const m=new C({vertexShader:lt,fragmentShader:ct,uniforms:{uTime:g.uTime,uPixelRatio:g.uPixelRatio,uStarReveal:g.uStarReveal,uDim:g.uDim},transparent:!0,depthWrite:!1,blending:A});return{geometry:l,material:m}},[e]);return c.jsx("points",{geometry:a,material:t,frustumCulled:!1,renderOrder:-8})}const Y=`
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
float fbm(vec3 p){
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 5; i++){ s += a * snoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
  return s;
}
float fbm3(vec3 p){
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 3; i++){ s += a * snoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
  return s;
}
`,dt={high:9e4,medium:52e3,low:26e3},Z=2,Pe=2.6,ft=`
  uniform float uTime;
  uniform float uFormation;
  uniform float uDim;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aHeight;
  attribute float aSeed;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float f = clamp(uFormation * 1.45 - aSeed * 0.45, 0.0, 1.0);
    f = f * f * (3.0 - 2.0 * f);
    float r = mix(aRadius * 2.2 + 60.0 * aSeed, aRadius, f);
    // Rotação diferencial: o centro gira mais rápido.
    float ang = aAngle + uTime * 0.9 / (8.0 + aRadius) + (1.0 - f) * 4.2;
    float h = mix(aHeight * 7.0, aHeight, f);
    vec3 p = vec3(cos(ang) * r, h, sin(ang) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float pointSize = aSize * uPixelRatio * (360.0 / -mv.z);
    gl_PointSize = clamp(pointSize, 0.0, 9.0 * uPixelRatio);
    // Pontos muito pequenos ficam mais fracos em vez de sumir; muito próximos esmaecem.
    float sub = clamp(pointSize, 0.0, 1.0) * (1.0 - (1.0 - smoothstep(4.0, 30.0, -mv.z)) * 0.9);
    vColor = aColor;
    vAlpha = f * sub * mix(0.12, 1.0, uDim) * smoothstep(0.0, 0.25, uFormation) * 0.8;
  }
`,mt=`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.5, d));
    a *= a * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`,vt=`
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,pt=`
  uniform float uTime;
  uniform float uFormation;
  uniform float uDim;
  uniform float uRadius;
  uniform vec3 uCore;
  uniform vec3 uArm;
  uniform vec3 uOuter;
  varying vec2 vPos;
  ${Y}
  void main() {
    float r = length(vPos) / uRadius;
    if (r > 1.25) discard;
    float th = atan(vPos.y, vPos.x) - uTime * 0.012;
    float spiral = 0.5 + 0.5 * cos(${Z}.0 * (th - log(r * 6.0 + 0.2) * ${Pe.toFixed(2)}));
    spiral = pow(spiral, 3.0);
    float n = fbm3(vec3(vPos / uRadius * 4.0, uTime * 0.01));
    float dust = smoothstep(-0.3, 0.6, n);
    float falloff = exp(-r * 3.2);
    float core = exp(-r * r * 120.0) * 1.6 + exp(-r * 10.0) * 0.55;
    vec3 col = mix(uArm, uOuter, smoothstep(0.2, 0.9, r));
    float lanes = smoothstep(0.15, 0.75, fbm3(vec3(vPos / uRadius * 9.0, 3.0)) + 0.5);
    vec3 c = col * spiral * falloff * dust * lanes * 1.1 + uCore * core;
    c += uOuter * falloff * 0.08;
    float edge = (1.0 - smoothstep(0.6, 1.25, r));
    c *= edge * uFormation * mix(0.15, 1.0, uDim);
    gl_FragColor = vec4(c, 1.0);
  }
`,ht=`
  uniform float uFormation;
  uniform float uDim;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = exp(-d * d * 30.0) * 1.1 + exp(-d * 5.5) * 0.3;
    float flare = exp(-abs(vUv.y - 0.5) * 220.0) * exp(-abs(vUv.x - 0.5) * 5.0) * 0.12;
    float a = (glow + flare) * uFormation * mix(0.25, 1.0, uDim);
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`,gt=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec2 scale = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    mv.xy += position.xy * scale;
    gl_Position = projectionMatrix * mv;
  }
`;function xt({quality:e}){const a=v.useMemo(()=>{const n=dt[e],o=oe(2023),s=new Float32Array(n),r=new Float32Array(n),d=new Float32Array(n),l=new Float32Array(n),m=new Float32Array(n),h=new Float32Array(n*3),u=new Float32Array(n*3),f=new z("#ffe7c2"),p=new z("#ffd49a"),b=new z("#a9bfff"),x=new z("#a58bff"),S=new z("#ff9ec4"),P=new z;for(let R=0;R<n;R++){const T=o()<.2;let j,G,Q;if(T)j=Math.abs(q(o))*9+o()*2,G=o()*Math.PI*2,Q=q(o)*(4.5-Math.min(j,12)*.25);else{j=6+Math.pow(o(),1.35)*L;const Te=Math.floor(o()*Z)/Z*Math.PI*2+Math.log(j/6+.2)*Pe,Ae=q(o)*(.16+j/L*.22);G=Te+Ae,o()<.16&&(G+=Math.PI/Z+q(o)*.6),Q=q(o)*(.6+(1-j/L)*2.2)}const $=Math.min(1,j/L);$<.12?P.copy(f).lerp(p,$/.12):$<.5?P.copy(p).lerp(b,($-.12)/.38):P.copy(b).lerp(x,($-.5)/.5),!T&&o()<.025&&P.copy(S);const ae=.55+o()*.6;h.set([P.r*ae,P.g*ae,P.b*ae],R*3),s[R]=j,r[R]=G,d[R]=Q,l[R]=o(),m[R]=(T?1.3:1)*(.6+Math.pow(o(),3)*2.6),u.set([Math.cos(G)*j,Q,Math.sin(G)*j],R*3)}const w=new te;w.setAttribute("position",new W(u,3)),w.setAttribute("aRadius",new W(s,1)),w.setAttribute("aAngle",new W(r,1)),w.setAttribute("aHeight",new W(d,1)),w.setAttribute("aSeed",new W(l,1)),w.setAttribute("aSize",new W(m,1)),w.setAttribute("aColor",new W(h,3));const B=new C({vertexShader:ft,fragmentShader:mt,uniforms:{uTime:g.uTime,uFormation:g.uFormation,uDim:g.uDim,uPixelRatio:g.uPixelRatio},transparent:!0,depthWrite:!1,blending:A});return{g:w,m:B}},[e]),t=v.useMemo(()=>new C({vertexShader:vt,fragmentShader:pt,uniforms:{uTime:g.uTime,uFormation:g.uFormation,uDim:g.uDim,uRadius:{value:L},uCore:{value:new z("#ffdcae")},uArm:{value:new z("#5d6fd6")},uOuter:{value:new z("#5a3aa8")}},transparent:!0,depthWrite:!1,blending:A,side:le}),[]),i=v.useMemo(()=>new C({vertexShader:gt,fragmentShader:ht,uniforms:{uFormation:g.uFormation,uDim:g.uDim,uColor:{value:new z("#ffe9c9")}},transparent:!0,depthWrite:!1,blending:A}),[]);return c.jsxs("group",{children:[c.jsx("mesh",{"rotation-x":-Math.PI/2,material:t,renderOrder:-5,children:c.jsx("planeGeometry",{args:[L*2.6,L*2.6,1,1]})}),c.jsx("points",{geometry:a.g,material:a.m,frustumCulled:!1,renderOrder:-4}),c.jsx("mesh",{material:i,scale:[44,44,1],renderOrder:-3,frustumCulled:!1,children:c.jsx("planeGeometry",{args:[1,1]})})]})}const yt=`
  uniform float uSeed;
  varying vec2 vUv;
  ${Y}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    vec3 q = vec3(p * 1.6, uSeed);
    vec3 w = vec3(fbm(q + vec3(0.0, 0.0, 1.3)), fbm(q + vec3(5.2, 1.3, 2.1)), 0.0);
    float n = fbm(q + w * 1.6);
    float filaments = 1.0 - abs(fbm(q * 2.2 + w * 2.4));
    filaments = pow(filaments, 6.0);
    float mask = (1.0 - smoothstep(0.15, 1.0, r));
    float density = clamp(n * 0.9 + 0.35, 0.0, 1.0);
    density = pow(density, 1.8) * mask;
    float v = density * 0.9 + filaments * mask * 0.5;
    v *= 0.75 + 0.25 * clamp(w.x * 0.5 + 0.5, 0.0, 1.0);
    gl_FragColor = vec4(vec3(v), 1.0);
  }
`,bt=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,wt=[{dir:[-.8,.25,-.55],distance:1300,size:1500,color:"#3c2a86",accent:"#7f6cff",opacity:.55,rotation:.4,tex:0},{dir:[.9,.35,-.3],distance:1250,size:1200,color:"#173a7a",accent:"#5ea2ff",opacity:.5,rotation:2.1,tex:1},{dir:[.2,-.5,.85],distance:1350,size:1400,color:"#4b1f5e",accent:"#d27bd8",opacity:.35,rotation:1.2,tex:2},{dir:[-.3,.75,.6],distance:1200,size:1e3,color:"#4a3417",accent:"#e8b56a",opacity:.28,rotation:3,tex:1},{dir:[.55,-.1,.8],distance:1300,size:900,color:"#1b2d6b",accent:"#9fb8ff",opacity:.4,rotation:.9,tex:0},{dir:[-.95,-.25,.2],distance:1250,size:1100,color:"#2a1a5c",accent:"#b49cff",opacity:.42,rotation:4.4,tex:2},{dir:[.3,.2,-.9],distance:420,size:420,color:"#241a52",accent:"#8a7dff",opacity:.16,rotation:.3,tex:2},{dir:[-.7,.1,.7],distance:380,size:360,color:"#152a5a",accent:"#6fa0ff",opacity:.14,rotation:5.1,tex:0}],St=`
  uniform float uDim;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float bd = d.y * 0.9 + d.x * 0.42;
    float band = exp(-bd * bd * 9.0);
    vec3 base = vec3(0.006, 0.008, 0.02);
    vec3 col = base + vec3(0.018, 0.016, 0.045) * band;
    col += vec3(0.02, 0.01, 0.035) * smoothstep(0.2, 1.0, dot(d, normalize(vec3(-0.8, 0.25, -0.55))));
    col *= mix(0.35, 1.0, uDim);
    // Dither para evitar faixas de gradiente.
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`,Mt=`
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;function Pt(){const e=E(o=>o.gl),a=v.useMemo(()=>[0,1,2].map(()=>new _e(512,512,{minFilter:ve,magFilter:ve,depthBuffer:!1})),[]),t=v.useMemo(()=>{const o=new C({vertexShader:bt,fragmentShader:yt,uniforms:{uSeed:{value:0}},depthTest:!1,depthWrite:!1}),s=new Ie,r=new Le(new Ve(2,2),o);return s.add(r),{scene:s,material:o,camera:new De(-1,1,1,-1,0,1),quad:r}},[]);v.useEffect(()=>{const o=()=>{const r=e.getRenderTarget();a.forEach((d,l)=>{t.material.uniforms.uSeed.value=3.7+l*11.3,e.setRenderTarget(d),e.clear(),e.render(t.scene,t.camera)}),e.setRenderTarget(r)};o();const s=e.domElement;return s.addEventListener("webglcontextrestored",o),()=>{s.removeEventListener("webglcontextrestored",o)}},[e,a,t]),v.useEffect(()=>()=>{a.forEach(o=>o.dispose()),t.material.dispose(),t.quad.geometry.dispose()},[a,t]);const i=v.useMemo(()=>{const o=oe(99);return wt.flatMap(s=>{const r=new y(...s.dir).normalize();return[{s,color:s.color,scale:s.size,offset:new y,op:s.opacity,rot:s.rotation},{s,color:s.accent,scale:s.size*.62,offset:new y(o()-.5,o()-.5,o()-.5).multiplyScalar(s.size*.18),op:s.opacity*.45,rot:s.rotation+1.7}].map(d=>{const l=new Oe({map:a[d.s.tex].texture,color:new z(d.color),transparent:!0,opacity:d.op,depthWrite:!1,blending:A,rotation:d.rot,fog:!1}),m=new Ee(l);return m.position.copy(r).multiplyScalar(s.distance).add(d.offset),m.scale.set(d.scale,d.scale,1),m.renderOrder=-9,m.frustumCulled=!1,{sprite:m,base:d.op,drift:(o()-.5)*.004}})})},[a]);v.useEffect(()=>()=>{i.forEach(({sprite:o})=>o.material.dispose())},[i]);const n=v.useMemo(()=>new C({vertexShader:Mt,fragmentShader:St,uniforms:{uDim:g.uDim},side:ce,depthWrite:!1}),[]);return _((o,s)=>{const r=g.uStarReveal.value,d=.25+.75*g.uDim.value;for(const{sprite:l,base:m,drift:h}of i)l.material.opacity=m*r*d,l.material.rotation+=h*s}),c.jsxs("group",{children:[c.jsx("mesh",{material:n,renderOrder:-10,frustumCulled:!1,children:c.jsx("sphereGeometry",{args:[3e3,32,16]})}),i.map(({sprite:o},s)=>c.jsx("primitive",{object:o},s))]})}const ze=`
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
`,zt=`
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
  ${Y}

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
`,ke=`
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,je=`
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
`,kt=`
  varying vec3 vLocal;
  varying vec3 vWorldPos;
  void main() {
    vLocal = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`,jt=`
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
  ${Y}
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
`;function Ct(e){for(;e;e=e.parent)if(!e.visible)return!1;return!0}function ye(e){return M.getState().phase==="explore"&&Ct(e.eventObject)&&g.uBodies.value>.5}function N(e,a){return{onPointerOver:t=>{ye(t)&&(t.stopPropagation(),M.getState().setHovered(e),t.pointerType==="mouse"&&se.sfx("hover"),document.body.style.cursor="pointer")},onPointerOut:()=>{M.getState().hovered===e&&M.getState().setHovered(null),document.body.style.cursor=""},onClick:t=>{ye(t)&&(t.delta>8||(t.stopPropagation(),se.sfx("select"),a()))}}}const Ft={gas:0,rocky:1,ice:2,ocean:3,lava:4},Tt=new y;function Ce({o:e,color:a="#9fb0ff",hoverKey:t}){const{geometry:i,material:n}=v.useMemo(()=>{const o=[],s=new y,r=256;for(let m=0;m<=r;m++){const h=m/r*Math.PI*2;ue({...e,phase:h,speed:0},0,s),o.push(s.x,s.y,s.z)}const d=new te;d.setAttribute("position",new Ne(o,3));const l=new Be({color:new z(a),transparent:!0,opacity:0,depthWrite:!1,blending:A});return{geometry:d,material:l}},[e,a]);return _((o,s)=>{const r=M.getState(),d=r.hovered===t,m=(r.focus.kind==="overview"||r.focus.kind==="constellation"?d?.22:.07:.03)*g.uBodies.value;n.opacity=F(n.opacity,m,4,s)}),v.useEffect(()=>()=>{i.dispose(),n.dispose()},[i,n]),c.jsx("lineLoop",{geometry:i,material:n,renderOrder:-2})}function At({data:e,segments:a}){const t=v.useRef(null),i=v.useRef(null),n=`planet:${e.id}`,{look:o}=e,s=v.useMemo(()=>{const[h,u,f]=o.palette.map(p=>new z(p));return{uC0:{value:h},uC1:{value:u},uC2:{value:f},uAtmos:{value:new z(o.atmosphere)},uAtmosStrength:{value:o.atmosphereStrength??1},uSurface:{value:Ft[o.surface]},uSeed:{value:o.seed??1},uClouds:{value:o.clouds??0},uFade:{value:1},uHighlight:{value:0},uTime:g.uTime,uLightPos:{value:Se}}},[o]),r=v.useMemo(()=>{const h=new C({vertexShader:ze,fragmentShader:zt,uniforms:s}),u=new C({vertexShader:ke,fragmentShader:je,uniforms:{uColor:s.uAtmos,uStrength:{value:(o.atmosphereStrength??1)*1.6},uFade:s.uFade,uLightPos:s.uLightPos},transparent:!0,depthWrite:!1,side:ce,blending:A}),f=o.rings?new C({vertexShader:kt,fragmentShader:jt,uniforms:{uColor:{value:new z(o.rings.color)},uInner:{value:o.rings.inner*e.radius},uOuter:{value:o.rings.outer*e.radius},uOpacity:{value:o.rings.opacity??.6},uSeed:{value:o.seed??1},uFade:s.uFade,uLightPos:s.uLightPos,uPlanetPos:{value:new y},uPlanetRadius:{value:e.radius}},transparent:!0,depthWrite:!1,side:le}):null;return{surface:h,atmosphere:u,ring:f}},[s,o,e.radius]);v.useEffect(()=>()=>{r.surface.dispose(),r.atmosphere.dispose(),r.ring?.dispose()},[r]),v.useEffect(()=>(k.set(n,t.current),()=>k.set(n,null)),[n]),_((h,u)=>{const f=t.current;if(!f)return;ue(e.orbit,H.clock,f.position),i.current&&(i.current.rotation.y+=u*(o.spin??.05)*.5);const b=M.getState().hovered===n?1:0;s.uHighlight.value=F(s.uHighlight.value,b,6,u),s.uFade.value=g.uBodies.value,f.visible=g.uBodies.value>.01,r.ring&&r.ring.uniforms.uPlanetPos.value.copy(f.getWorldPosition(Tt))});const d=(o.axialTilt??0)*Math.PI/180,l=(o.rings?.tilt??0)*Math.PI/180,m=N(n,()=>M.getState().setFocus({kind:"planet",id:e.id}));return c.jsxs(c.Fragment,{children:[c.jsx(Ce,{o:e.orbit,color:o.atmosphere,hoverKey:n}),c.jsxs("group",{ref:t,children:[c.jsxs("group",{"rotation-z":d,children:[c.jsx("mesh",{ref:i,material:r.surface,children:c.jsx("sphereGeometry",{args:[e.radius,a,Math.round(a*.66)]})}),c.jsx("mesh",{material:r.atmosphere,scale:1.14,children:c.jsx("sphereGeometry",{args:[e.radius,48,32]})}),r.ring&&o.rings&&c.jsx("mesh",{material:r.ring,"rotation-x":-Math.PI/2+l,children:c.jsx("ringGeometry",{args:[o.rings.inner*e.radius,o.rings.outer*e.radius,160,1]})})]}),c.jsxs("mesh",{...m,children:[c.jsx("sphereGeometry",{args:[e.radius*2.1,16,12]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})]})}const Rt=`
  uniform float uFade;
  uniform float uHighlight;
  uniform float uDetail;
  uniform vec3 uLightPos;
  varying vec3 vObj;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  ${Y}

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
`;function Wt({quality:e}){const a=v.useRef(null),t="moon",{surface:i,halo:n,uniforms:o}=v.useMemo(()=>{const d={uFade:{value:1},uHighlight:{value:0},uDetail:{value:e==="low"?0:1},uLightPos:{value:Se}},l=new C({vertexShader:ze,fragmentShader:Rt,uniforms:d}),m=new C({vertexShader:ke,fragmentShader:je,uniforms:{uColor:{value:new z("#cfe0ff")},uStrength:{value:.55},uFade:d.uFade,uLightPos:d.uLightPos},transparent:!0,depthWrite:!1,side:ce,blending:A});return{surface:l,halo:m,uniforms:d}},[e]);v.useEffect(()=>()=>{i.dispose(),n.dispose()},[i,n]),v.useEffect(()=>(k.set(t,a.current),()=>k.set(t,null)),[]),_((d,l)=>{const m=a.current;if(!m)return;ue(U.orbit,H.clock,m.position),m.rotation.y+=l*.004;const h=M.getState();o.uHighlight.value=F(o.uHighlight.value,h.hovered===t?1:0,6,l);const u=h.focus.kind==="moon"&&h.phase==="explore"?1:g.uBodies.value;o.uFade.value=F(o.uFade.value,u,3,l),m.visible=o.uFade.value>.01});const s=N(t,()=>M.getState().setFocus({kind:"moon"})),r=e==="high"?224:e==="medium"?192:96;return c.jsxs(c.Fragment,{children:[c.jsx(Ce,{o:U.orbit,color:"#cfd8ff",hoverKey:t}),c.jsxs("group",{ref:a,children:[c.jsx("mesh",{material:i,children:c.jsx("sphereGeometry",{args:[U.radius,r,Math.round(r*.66)]})}),c.jsx("mesh",{material:n,scale:1.1,children:c.jsx("sphereGeometry",{args:[U.radius,32,24]})}),c.jsxs("mesh",{...s,children:[c.jsx("sphereGeometry",{args:[U.radius*2.8,16,12]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})]})}const de=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float s = length(modelMatrix[0].xyz);
    mv.xy += position.xy * s;
    gl_Position = projectionMatrix * mv;
  }
`,fe=`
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
`,_t=new y(0,1,0);function Fe(e,a){return v.useMemo(()=>new C({vertexShader:de,fragmentShader:fe,uniforms:{uColor:{value:new z(e)},uIntensity:{value:0},uTime:g.uTime,uSeed:{value:a},uSpikes:{value:.6}},transparent:!0,depthWrite:!1,blending:A}),[e,a])}function It({c:e,index:a,local:t,magnitude:i,memoryId:n,interactive:o}){const s=v.useRef(null),r=`star:${n}`,d=Fe(e.tint,a*1.7+e.position[0]*.01);v.useEffect(()=>(k.set(r,s.current),()=>k.set(r,null)),[r]),v.useEffect(()=>()=>d.dispose(),[d]),_((h,u)=>{const f=M.getState(),p=f.focus,b=p.kind==="constellation"&&p.id===e.id||p.kind==="memory"&&p.constellationId===e.id,x=p.kind==="memory"&&p.memoryId===n,S=f.hovered===r;let P=.75*i;b&&(P=1.25*i),p.kind==="memory"&&p.constellationId===e.id&&!x&&(P=.7*i),x&&(P=1.9),S&&(P*=1.35),(p.kind==="planet"||p.kind==="moon"||p.kind==="secret")&&(P*=.5);const w=d.uniforms;w.uIntensity.value=F(w.uIntensity.value,P*g.uBodies.value,5,u),w.uSpikes.value=F(w.uSpikes.value,x?.9:.55,4,u)});const l=N(r,()=>M.getState().setFocus({kind:"memory",constellationId:e.id,memoryId:n})),m=e.scale*.42*(.75+i*.35);return c.jsxs("group",{position:t,children:[c.jsx("mesh",{ref:s,material:d,scale:m,renderOrder:2,children:c.jsx("planeGeometry",{args:[1,1]})}),o&&c.jsxs("mesh",{...l,children:[c.jsx("sphereGeometry",{args:[e.scale*.16,12,8]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})}function Lt({c:e,local:a,seed:t}){const i=Fe("#dfe6ff",t);return v.useEffect(()=>()=>i.dispose(),[i]),_((n,o)=>{const s=M.getState().focus,r=s.kind==="constellation"&&s.id===e.id||s.kind==="memory"&&s.constellationId===e.id;i.uniforms.uSpikes.value=.15,i.uniforms.uIntensity.value=F(i.uniforms.uIntensity.value,(r?.55:.38)*g.uBodies.value,4,o)}),c.jsx("mesh",{position:a,material:i,scale:e.scale*.26,renderOrder:1,children:c.jsx("planeGeometry",{args:[1,1]})})}function Vt({c:e}){const a=v.useRef(null),t=v.useRef(null),i=`constellation:${e.id}`,n=M(u=>u.focus),o=n.kind==="constellation"&&n.id===e.id||n.kind==="memory"&&n.constellationId===e.id,s=v.useMemo(()=>[...e.stars.map(f=>f.at),...e.decor??[]].map(([f,p])=>new y(f*e.scale,p*e.scale,0)),[e]),r=v.useMemo(()=>e.lines.flatMap(([u,f])=>[s[u],s[f]]).filter(Boolean),[e,s]),d=v.useMemo(()=>{let u=0;for(let f=0;f<r.length;f+=2)u+=r[f].distanceTo(r[f+1]);return u},[r]);v.useEffect(()=>{const u=a.current;if(u){if(u.position.set(...e.position),u.up.copy(_t),u.lookAt(0,e.position[1]*.4,0),e.rotation){const[f,p,b]=e.rotation.map(x=>x*Math.PI/180);u.rotateX(f),u.rotateY(p),u.rotateZ(b)}return u.updateMatrixWorld(),k.set(i,u),()=>k.set(i,null)}},[e,i]);const l=v.useRef({progress:1,opacity:0}),m=v.useRef(!1);_((u,f)=>{const p=t.current;if(!p)return;const b=p.material,x=M.getState(),S=l.current;o&&!m.current&&x.focus.kind==="constellation"&&(S.progress=0),m.current=o,S.progress=Math.min(1,S.progress+f/(x.reducedMotion?.2:2.4));const P=x.hovered===i;let w=.2;P&&(w=.45),o&&(w=.75),x.focus.kind==="memory"&&o&&(w=.35),(x.focus.kind==="planet"||x.focus.kind==="moon")&&(w=.08),S.opacity=F(S.opacity,w*g.uBodies.value,3,f),b.opacity=S.opacity,b.dashOffset=d*(1-S.progress*S.progress*(3-2*S.progress)),p.visible=S.opacity>.005});const h=N(i,()=>M.getState().setFocus({kind:"constellation",id:e.id}));return c.jsxs("group",{ref:a,children:[r.length>0&&c.jsx(qe,{ref:t,points:r,segments:!0,color:e.tint,lineWidth:1.1,transparent:!0,opacity:0,dashed:!0,dashSize:d,gapSize:d,depthWrite:!1,blending:A,renderOrder:0}),e.stars.map((u,f)=>c.jsx(It,{c:e,index:f,local:s[f],magnitude:u.magnitude??1,memoryId:u.memoryId,interactive:o},u.memoryId)),(e.decor??[]).map((u,f)=>c.jsx(Lt,{c:e,local:s[e.stars.length+f],seed:f*3.1+.4},f)),!o&&c.jsxs("mesh",{...h,children:[c.jsx("sphereGeometry",{args:[e.scale*1.15,16,12]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})}function me(e){const a=M.getState();a.discover(e.id),a.setFocus({kind:"secret",id:e.id})}function Dt({s:e}){const a=v.useRef(null),t=`secret:${e.id}`,i=v.useMemo(()=>new C({vertexShader:de,fragmentShader:fe,uniforms:{uColor:{value:new z(e.rare?"#ffd9f2":"#e8eeff")},uIntensity:{value:0},uTime:g.uTime,uSeed:{value:e.rare?4.2:1.3},uSpikes:{value:.8}},transparent:!0,depthWrite:!1,blending:A}),[e.rare]);v.useEffect(()=>()=>i.dispose(),[i]),v.useEffect(()=>{const o=a.current?.parent??null;return k.set(t,o),()=>k.set(t,null)},[t]),_((o,s)=>{const r=M.getState(),d=r.discoveries.includes(e.id),l=g.uTime.value,m=e.rare?.25+.75*Math.pow(Math.max(0,Math.sin(l*.45+1.3)),12):.3+.7*Math.pow(Math.max(0,Math.sin(l*.3)),16);let h=(d?.9:.55*m)*g.uBodies.value;r.hovered===t&&(h=1.6),r.focus.kind==="secret"&&r.focus.id===e.id&&(h=2.2),i.uniforms.uIntensity.value=F(i.uniforms.uIntensity.value,h,4,s),e.rare&&i.uniforms.uColor.value.setHSL(l*.05%1,.5,.85)});const n=N(t,()=>me(e));return c.jsxs("group",{position:e.position,children:[c.jsx("mesh",{ref:a,material:i,scale:7,children:c.jsx("planeGeometry",{args:[1,1]})}),c.jsxs("mesh",{...n,children:[c.jsx("sphereGeometry",{args:[3.2,12,8]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})}const Ot=`
  uniform float uTime;
  uniform float uFade;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    if (r < 0.32 || r > 1.0) discard;
    float a = atan(p.y, p.x);
    float t = (r - 0.32) / 0.68;
    float streaks = 0.6 + 0.4 * sin(a * 7.0 - uTime * 1.4 / (r + 0.2) + r * 30.0);
    float glow = pow(1.0 - t, 2.4) * streaks;
    vec3 hot = mix(vec3(1.0, 0.86, 0.62), vec3(0.55, 0.35, 1.0), t);
    gl_FragColor = vec4(hot * glow * 1.4 * uFade, glow * uFade);
  }
`,Et=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;function Nt({s:e}){const a=v.useRef(null),t=v.useRef(null),i=`secret:${e.id}`,n=v.useMemo(()=>{const s={value:0},r=new C({vertexShader:Et,fragmentShader:Ot,uniforms:{uTime:g.uTime,uFade:s},transparent:!0,depthWrite:!1,side:le,blending:A}),d=new C({vertexShader:de,fragmentShader:fe,uniforms:{uColor:{value:new z("#b9a2ff")},uIntensity:{value:.4},uTime:g.uTime,uSeed:{value:9},uSpikes:{value:0}},transparent:!0,depthWrite:!1,blending:A});return{diskMat:r,halo:d,fade:s}},[]);v.useEffect(()=>()=>{n.diskMat.dispose(),n.halo.dispose()},[n]),v.useEffect(()=>(k.set(i,a.current),()=>k.set(i,null)),[i]),_((s,r)=>{const l=M.getState().hovered===i;n.fade.value=F(n.fade.value,(l?1.4:.85)*g.uBodies.value,4,r),n.halo.uniforms.uIntensity.value=.35*n.fade.value,t.current&&(t.current.rotation.z+=r*.05),a.current&&(a.current.visible=g.uBodies.value>.01)});const o=N(i,()=>me(e));return c.jsxs("group",{ref:a,position:e.position,rotation:[.5,.2,.15],children:[c.jsxs("mesh",{children:[c.jsx("sphereGeometry",{args:[1.5,32,24]}),c.jsx("meshBasicMaterial",{color:"#000000"})]}),c.jsx("mesh",{ref:t,material:n.diskMat,"rotation-x":-Math.PI/2.3,children:c.jsx("planeGeometry",{args:[9,9]})}),c.jsx("mesh",{material:n.halo,scale:14,children:c.jsx("planeGeometry",{args:[1,1]})}),c.jsxs("mesh",{...o,children:[c.jsx("sphereGeometry",{args:[5,12,8]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})]})}const ee=64,Bt=`
  uniform vec3 uStart;
  uniform vec3 uEnd;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uAlpha;
  attribute float aIndex;
  varying float vAlpha;
  void main() {
    float k = aIndex / ${ee}.0;
    float u = uProgress - k * 0.09;
    vec3 dir = normalize(uEnd - uStart);
    vec3 p = mix(uStart, uEnd, u);
    // Cauda levemente curvada e dispersa.
    p += vec3(0.0, 1.0, 0.0) * k * k * 6.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(6.0, 1.2, k) * uPixelRatio * (220.0 / -mv.z);
    gl_PointSize = clamp(size, 1.0, 40.0);
    vAlpha = pow(1.0 - k, 1.8) * uAlpha * step(0.0, u) * step(u, 1.0);
  }
`,Gt=`
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.5, d)) * vAlpha;
    gl_FragColor = vec4(vec3(0.75, 0.88, 1.0) * a, a);
  }
`;function Ut({secret:e}){const a=v.useRef(null),t=e?`secret:${e.id}`:"comet",i=v.useRef({active:!1,progress:0,duration:16,nextAt:14,rand:oe(5)}),{geometry:n,material:o}=v.useMemo(()=>{const r=new te,d=new Float32Array(ee);for(let m=0;m<ee;m++)d[m]=m;r.setAttribute("position",new W(new Float32Array(ee*3),3)),r.setAttribute("aIndex",new W(d,1));const l=new C({vertexShader:Bt,fragmentShader:Gt,uniforms:{uStart:{value:new y},uEnd:{value:new y},uProgress:{value:0},uPixelRatio:g.uPixelRatio,uAlpha:{value:0}},transparent:!0,depthWrite:!1,blending:A});return{geometry:r,material:l}},[]);v.useEffect(()=>()=>{n.dispose(),o.dispose()},[n,o]),v.useEffect(()=>(k.set(t,a.current),()=>k.set(t,null)),[t]),_((r,d)=>{const l=i.current,m=M.getState(),h=g.uTime.value,u=o.uniforms;if(l.active)l.progress+=d/l.duration,l.progress>=1.1&&(l.active=!1,l.nextAt=h+22+l.rand()*30);else if(h>l.nextAt&&m.phase==="explore"&&m.focus.kind!=="moon"){const p=l.rand,b=p()*Math.PI*2,x=b+Math.PI*(.55+p()*.5),S=150+p()*90;u.uStart.value.set(Math.cos(b)*S,30+p()*90,Math.sin(b)*S),u.uEnd.value.set(Math.cos(x)*S,-10+p()*80,Math.sin(x)*S),l.duration=m.reducedMotion?30:14+p()*6,l.progress=0,l.active=!0}u.uProgress.value=l.progress;const f=Math.min(1,l.progress*8)*Math.min(1,(1.1-l.progress)*6);u.uAlpha.value=l.active?f*g.uBodies.value:0,a.current&&(a.current.visible=l.active&&l.progress<1,a.current.position.lerpVectors(u.uStart.value,u.uEnd.value,Math.min(l.progress,1)))});const s=N(t,()=>{e&&me(e)});return c.jsxs(c.Fragment,{children:[c.jsx("points",{geometry:n,material:o,frustumCulled:!1,renderOrder:3}),c.jsx("group",{ref:a,visible:!1,children:e&&c.jsxs("mesh",{...s,children:[c.jsx("sphereGeometry",{args:[7,12,8]}),c.jsx("meshBasicMaterial",{transparent:!0,opacity:0,depthWrite:!1,colorWrite:!1})]})})]})}function Ht(){const e=ne.find(a=>a.kind==="comet");return c.jsxs(c.Fragment,{children:[c.jsx(Ut,{secret:e}),ne.map(a=>a.kind==="hidden-star"&&a.position?c.jsx(Dt,{s:a},a.id):a.kind==="anomaly"&&a.position?c.jsx(Nt,{s:a},a.id):null)]})}const D=new y,be=new y,re=new y;function $t(e,a,t){if(t)return!1;switch(a.kind){case"overview":return e==="body"||e==="constellation";case"constellation":return e===`stars:${a.id}`;default:return!1}}function qt(){const e=E(t=>t.camera),a=E(t=>t.size);return _(()=>{const t=M.getState(),i=t.phase==="explore";e.getWorldDirection(be);const n=[],o=[];Ze.forEach(s=>{const r=s.dataset.anchor?k.get(s.dataset.anchor):void 0;o.push({el:s,dist:r?r.getWorldPosition(D).distanceTo(e.position):1e9})}),o.sort((s,r)=>s.dist-r.dist),o.forEach(({el:s})=>{const r=s.dataset.anchor,d=s.dataset.group??"",l=r?k.get(r):void 0;let m=0;if(l&&i&&g.uBodies.value>.5&&$t(d,t.focus,t.flying)){l.getWorldPosition(D),D.y+=Number(s.dataset.offset??0),re.subVectors(D,e.position);const f=re.length();if(re.dot(be)>0){D.project(e);const b=(D.x*.5+.5)*a.width,x=(-D.y*.5+.5)*a.height,S=b>70&&b<a.width-70&&x>40&&x<a.height-40,P=d.startsWith("stars"),w=P?70:150,B=P?22:40,R=n.some(T=>Math.abs(T.x-b)<(T.w+w)/2&&Math.abs(T.y-x)<(T.h+B)/2);if(S&&!R){const T=Number(s.dataset.near??0),j=Number(s.dataset.far??700);m=Math.min(1,Math.max(0,(j-f)/(j*.35)))*(f>T?1:0),m>.05&&n.push({x:b,y:x,w,h:B}),s.style.transform=`translate3d(${b.toFixed(1)}px, ${x.toFixed(1)}px, 0) translate(-50%, -50%)`}}}const h=Number(s.dataset.op??0),u=h+(m-h)*.12;(Math.abs(u-h)>.001||u===0&&h!==0)&&(s.dataset.op=u.toFixed(3),s.style.opacity=u<.01?"0":u.toFixed(3),s.style.visibility=u<.01?"hidden":"visible")})}),null}function Kt({onReady:e}){const{gl:a,scene:t,camera:i}=E();return v.useEffect(()=>{a.compile(t,i);let n=0,o=0;const s=()=>{o+=1,o>3?e():n=requestAnimationFrame(s)};return n=requestAnimationFrame(s),()=>cancelAnimationFrame(n)},[a,t,i,e]),null}const Yt={high:2,medium:1.6,low:1.25};function to({onReady:e}){const[a]=v.useState(et),t=M(d=>d.setQuality),i=typeof window<"u"&&window.devicePixelRatio||1,n=Math.min(i,Yt[a]),[o,s]=v.useState(n);v.useEffect(()=>t(a),[a,t]);const r=a==="high"?128:a==="medium"?96:56;return c.jsxs(Ke,{className:"universe-canvas",dpr:o,gl:{antialias:a!=="low",powerPreference:"high-performance",alpha:!1,stencil:!1,toneMapping:Ue,outputColorSpace:Ge},camera:{fov:45,near:.05,far:7e3,position:[0,40,600]},onCreated:({gl:d})=>d.setClearColor("#010207",1),"aria-hidden":!0,children:[c.jsx(Ye,{bounds:()=>[42,58],flipflops:3,onDecline:()=>s(d=>Math.max(.85,+(d-.25).toFixed(2))),onIncline:()=>s(d=>Math.min(n,+(d+.25).toFixed(2))),onFallback:()=>s(1)}),c.jsx(ot,{}),c.jsx(st,{}),c.jsx(Pt,{}),c.jsx(ut,{quality:a}),c.jsx(xt,{quality:a}),we.map(d=>c.jsx(At,{data:d,segments:r},d.id)),c.jsx(Wt,{quality:a}),ie.map(d=>c.jsx(Vt,{c:d},d.id)),c.jsx(Ht,{}),c.jsx(qt,{}),c.jsx(Kt,{onReady:e})]})}export{to as default};
