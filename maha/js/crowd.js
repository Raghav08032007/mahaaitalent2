/* The crowd: one persistent 3D scene of real people, shared by every page.
   Each page is a "formation". Moving between pages makes the same people walk to new places.
   People: people/people.js (meshes, skeletons, motion) and one texture per person. */
window.Crowd = (() => {
  const T = window.THREE, P = window.MAHA_PEOPLE, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('stage');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('no-webgl'); return null; }
  if (!renderer.capabilities.isWebGL2) { document.documentElement.classList.add('no-webgl'); return null; }

  const small = Math.min(innerWidth, innerHeight) < 600;
  const N = small ? 480 : 1000, R = Math.sqrt(N / 1250), TALL = 1.2; // TALL: size of a person in scene units
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .5, 400);
  const hemi = new T.HemisphereLight(0xffffff, 0xffd9a0, 2.2), sun = new T.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-30, 50, 25); scene.add(hemi, sun);

  /* ---------- colour ---------- */
  const GROUPS = ['#2f6bff', '#ff5a3c', '#00a99d', '#ffb414', '#ec3f86', '#7a4fe0']; // same order as --c0 to --c5 in site.css
  const PALETTE = { // three drifting colours behind each page: light theme, dark theme
    home: [['#ffd04d', '#74c4ff', '#ff9a7d'], ['#1c4fd8', '#0a8f95', '#b06a00']],
    services: [['#5fe0d0', '#7cc4ff', '#ffe071'], ['#0a8f95', '#1c4fd8', '#3a7a1e']],
    partnerships: [['#ff9f85', '#ffd04d', '#8fc8ff'], ['#b8452c', '#1c4fd8', '#b06a00']],
    industries: [['#86c9ff', '#ffa58d', '#7ee6d6'], ['#1c4fd8', '#a83a66', '#0a8f95']],
    insights: [['#ffd04d', '#ff9ec4', '#7cc4ff'], ['#a83a66', '#1c4fd8', '#b06a00']],
    about: [['#ffc93c', '#ffa58d', '#ffe9a3'], ['#b06a00', '#1c4fd8', '#b8452c']],
    privacy: [['#86c9ff', '#7ee6d6', '#ffe071'], ['#1c4fd8', '#0a8f95', '#1c4fd8']],
    detail: [['#ffd04d', '#74c4ff', '#ff9a7d'], ['#1c4fd8', '#0a8f95', '#b06a00']],
    contact: [['#5fe0d0', '#ffd04d', '#86c9ff'], ['#0a8f95', '#1c4fd8', '#b06a00']]
  };
  const srgb = h => { const n = parseInt(h.trim().slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const U = { uT: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uBase: { value: new T.Vector3(1, 1, 1) }, uC: { value: [0, 1, 2].map(() => new T.Vector3(1, 1, 1)) }, uK: { value: .9 }, uTall: { value: 0 }, uFog: { value: new T.Vector2(60, 150) }, uPtr: { value: new T.Vector2() }, uNight: { value: 0 }, uShadow: { value: new T.Vector4(.06, .13, .25, .26) } };
  const BG = `uniform float uT,uK,uTall,uNight;uniform vec2 uRes,uPtr,uFog;uniform vec3 uBase,uC[3];
    vec3 bg(){vec2 p=gl_FragCoord.xy/uRes;float a=uRes.x/uRes.y;vec2 q=vec2(p.x*a,p.y);q+=.09*vec2(sin(q.y*4.+uT*.31),cos(q.x*3.2-uT*.27))+.05*vec2(sin(q.y*9.-uT*.4),cos(q.x*8.+uT*.33));
      vec3 c=uBase;float s=uK;
      vec2 d=q-vec2(a*(.78+.1*sin(uT*.17)),.86+.1*cos(uT*.21))-uPtr*.05;c=mix(c,uC[0],s*exp(-dot(d,d)*4.2));
      d=q-vec2(a*(.36+.12*sin(uT*.13+2.)),.16+.12*cos(uT*.19+1.))+uPtr*.04;c=mix(c,uC[1],s*exp(-dot(d,d)*4.6));
      d=q-vec2(a*(.98+.08*cos(uT*.15)),.12+.14*sin(uT*.23))-uPtr*.03;c=mix(c,uC[2],s*exp(-dot(d,d)*3.6));
      return c;}
    float veil(){vec2 p=gl_FragCoord.xy/uRes;return mix(1.-smoothstep(.345,.52,p.x),smoothstep(.56,.7,p.y),uTall);}`;
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: BG + 'void main(){gl_FragColor=vec4(bg(),1.);}' }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  /* ---------- people ---------- */
  const raw = Uint8Array.from(atob(P.data), c => c.charCodeAt(0)).buffer; P.data = null;
  const arr = (K, r, n = r[1]) => new K(raw, r[0], n);
  const Q = T.Quaternion, V3 = T.Vector3;
  function skinTexture(c, nb) { // plays the shared motion on this person's own skeleton
    const an = P.anim[c.g], q = arr(Int16Array, an.q), p = arr(Float32Array, an.p), rq = arr(Float32Array, c.rq), rp = arr(Float32Array, c.rp), all = P.bones.length;
    const inv = [], rest = [], out = new Float32Array(nb * 3 * an.frames * 4), S = [], H = [], v = new V3(), m = new T.Matrix4();
    for (let b = 0; b < nb; b++) { inv.push(new Q(rq[b * 4], rq[b * 4 + 1], rq[b * 4 + 2], rq[b * 4 + 3]).invert()); rest.push(new V3(rp[b * 3], rp[b * 3 + 1], rp[b * 3 + 2])); S.push(new Q()); H.push(new V3()); }
    const k = rest[0].y / p[an.clips[1].start * 3 + 1];
    for (let f = 0; f < an.frames; f++) for (let b = 0; b < nb; b++) {
      const o = (f * all + b) * 4; S[b].set(q[o], q[o + 1], q[o + 2], q[o + 3]).normalize().multiply(inv[b]);
      const pa = P.parent[b]; if (pa < 0) H[b].set(p[f * 3], p[f * 3 + 1], p[f * 3 + 2]).multiplyScalar(k); else H[b].copy(rest[b]).sub(rest[pa]).applyQuaternion(S[pa]).add(H[pa]);
      m.makeRotationFromQuaternion(S[b]); v.copy(rest[b]).applyQuaternion(S[b]); const e = m.elements, w = (f * nb + b) * 12;
      out.set([e[0], e[4], e[8], H[b].x - v.x, e[1], e[5], e[9], H[b].y - v.y, e[2], e[6], e[10], H[b].z - v.z], w);
    }
    const t = new T.DataTexture(out, nb * 3, an.frames, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t;
  }
  const VERT = `uniform highp sampler2D uSkin;attribute vec4 bi,bw,iA,iB,iC;varying vec2 vUv;varying vec3 vN,vW;varying vec4 vC;varying float vD,vH;
    mat4 bone(float b,float r){int y=int(r),x=int(b)*3;return transpose(mat4(texelFetch(uSkin,ivec2(x,y),0),texelFetch(uSkin,ivec2(x+1,y),0),texelFetch(uSkin,ivec2(x+2,y),0),vec4(0,0,0,1)));}
    mat4 at(float r){mat4 m=bone(bi.x,r)*bw.x;if(bw.y>.01)m+=bone(bi.y,r)*bw.y;
    #ifdef FINE
      if(bw.z>.01)m+=bone(bi.z,r)*bw.z;if(bw.w>.01)m+=bone(bi.w,r)*bw.w;return m/(bw.x+bw.y+bw.z+bw.w);
    #else
      return m/(bw.x+bw.y);
    #endif
    }
    vec4 world(out vec3 n){float w=iB.w;mat4 m=mat4(0.);if(w<.98){float r=floor(iB.z),f=iB.z-r;m=(at(r)*(1.-f)+at(r+1.)*f)*(1.-w);}else w=1.;if(w>.02)m+=at(floor(iB.y))*w;
      vec3 p=(m*vec4(position*4.,1.)).xyz*iA.w;n=mat3(m)*normal;float c=cos(iB.x),s=sin(iB.x);mat3 y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);n=y*n;return vec4(y*p+iA.xyz,1.);}`;
  const FRAG = BG + `uniform sampler2D map;varying vec2 vUv;varying vec3 vN,vW;varying vec4 vC;varying float vD;
    void main(){vec4 t=texture2D(map,vUv);
    #ifdef FINE
      if(vUv.y<.5&&t.a<.42)discard;
    #endif
      vec3 c=t.rgb;float l=dot(c,vec3(.3,.59,.11));float rg=c.r-c.g,skin=smoothstep(.02,.06,c.g-c.b)*smoothstep(.04,.1,rg)*(1.-smoothstep(.3,.38,rg));
      float cloth=(1.-step(.5,vUv.x))*(1.-skin*.85),amt=max(vC.a,0.);c=mix(c,vC.rgb*(.5+l*.95),amt*cloth);
      float rimOff=1.;
    #ifdef FINE
      rimOff=0.;
    #endif
      vec3 n=normalize(gl_FrontFacing?vN:-vN),e=normalize(cameraPosition-vW);vec3 L=normalize(vec3(-.5,.75,.55));
      float d=dot(n,L);vec3 lit=mix(vec3(.62,.66,.78),vec3(.94,.96,1.),n.y*.5+.5)*.74+vec3(1.,.95,.86)*smoothstep(-.35,1.,d)*.62;lit*=mix(1.,.86,uNight);
      c=c*lit+pow(1.-max(dot(n,e),0.),3.)*mix(uC[0],vec3(1.),.35)*mix(.16,.42,uNight)*step(.5,vUv.y+rimOff);
      float f=max(smoothstep(uFog.x,uFog.y,vD),veil());f=max(f,max(-vC.a,0.));gl_FragColor=vec4(mix(c,bg(),clamp(f,0.,1.)),1.);}`;
  const SHV = VERT + `uniform vec4 uShadow;void main(){vec3 n;vec4 w=world(n);float h=max(w.y-iA.y,0.);vH=h/iA.w;w.x+=h*.82;w.z-=h*.62;w.y=.012;vC=iC;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`;
  const SHF = BG + `uniform vec4 uShadow;varying float vD,vH;varying vec4 vC;void main(){float f=max(smoothstep(uFog.x*.8,uFog.y*.8,vD),veil());gl_FragColor=vec4(uShadow.rgb,uShadow.a*(1.-f)*(1.-vH*.36)*(1.-max(-vC.a,0.)));}`;
  const MAIN = VERT + 'void main(){vec3 n;vec4 w=world(n);vN=n;vW=w.xyz;vUv=uv;vC=iC;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}';

  function geometry(m) {
    const g = new T.InstancedBufferGeometry(), A = (n, K, size, norm) => g.setAttribute(n, new T.BufferAttribute(arr(K, m[{ position: 'pos', normal: 'nor' }[n] || n]), size, norm));
    A('position', Int16Array, 3, true); A('normal', Int8Array, 3, true); A('uv', Uint16Array, 2, true); A('bi', Uint8Array, 4, false); A('bw', Uint8Array, 4, true);
    g.setIndex(new T.BufferAttribute(arr(Uint16Array, m.idx), 1)); g.instanceCount = 0; return g;
  }
  const buffers = n => { const o = {}; for (const k of ['iA', 'iB', 'iC']) { o[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); o[k].setUsage(T.DynamicDrawUsage); } return o; };
  const bind = (g, b) => { for (const k in b) g.setAttribute(k, b[k]); return g; };
  function texture(url, mat, done) {
    const use = img => { const t = new T.Texture(img); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = small ? 2 : 4; t.needsUpdate = true; mat.uniforms.map.value = t; done(); };
    fetch(url).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none' })).then(use).catch(() => done(true));
  }
  let waiting = P.cast.length, ready = false;
  const loaded = () => { if (!--waiting) begin(); };
  const cast = P.cast.map((c, i) => {
    const fine = !i, skin = { value: skinTexture(c, fine ? P.bones.length : P.crowdBones) }, cap = fine ? 1 : Math.ceil(N / (P.cast.length - 1)) + 1;
    const uni = { ...U, uSkin: skin, map: { value: null } }, def = fine ? { FINE: 1 } : {};
    const mat = new T.ShaderMaterial({ uniforms: uni, defines: def, vertexShader: MAIN, fragmentShader: FRAG, side: fine ? T.DoubleSide : T.FrontSide });
    const sh = new T.ShaderMaterial({ uniforms: uni, defines: def, vertexShader: SHV, fragmentShader: SHF, transparent: true, depthWrite: false, stencilWrite: true, stencilFunc: T.NotEqualStencilFunc, stencilRef: 1, stencilZPass: T.ReplaceStencilOp });
    const all = buffers(cap), far = fine ? null : buffers(cap);
    const add = (g, m, order) => { const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = order; scene.add(k); return g; };
    const o = { fine, uni, mat, sh, an: P.anim[c.g], all, far, ids: [], gn: add(bind(geometry(fine ? c.one : c.near), all), mat, 2), gs: add(bind(geometry(fine ? c.one : c.far), all), sh, 1) };
    if (!fine) o.gf = add(bind(geometry(c.far), far), mat, 2); else o.gn.instanceCount = o.gs.instanceCount = 1;
    texture(fine ? 'people/one.webp' : `people/p${i}.jpg`, mat, loaded); return o;
  });

  /* the presenter: one of the crowd, close up, with a sharper texture loaded only when needed */
  const guides = {}; let guide = null, gone = null;
  function getGuide(c) {
    if (guides[c]) return guides[c];
    const o = cast[c], all = buffers(1), uni = { ...o.uni, map: { value: o.uni.map.value } };
    const g1 = bind(geometry(P.cast[c].near), all), g2 = bind(geometry(P.cast[c].near), all); g1.instanceCount = g2.instanceCount = 1;
    const mat = o.mat.clone(); mat.uniforms = uni; const sh = o.sh.clone(); sh.uniforms = uni;
    const m = [new T.Mesh(g1, mat), new T.Mesh(g2, sh)]; m.forEach((k, i) => { k.frustumCulled = false; k.renderOrder = i ? 1 : 2; k.visible = false; scene.add(k); });
    texture(`people/p${c}-large.jpg`, mat, () => { dirty = 5; });
    return guides[c] = { an: o.an, all, m, x: 20, z: 5, s: 4, y: 0, w: 0, ph: 0, off: true };
  }
  function moveGuide(g, tx, tz, dt, leaving) {
    const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * Math.max(2.2, Math.min(9, d * 1.5)) * (reduce ? 999 : 1)), sp = reduce ? 0 : Math.min(1, v / dt / 2.2);
    if (d > .001) { g.x += dx / d * v; g.z += dz / d * v; } g.w += ((d > .12 ? sp : 0) - g.w) * Math.min(1, dt * 7); g.ph = (g.ph + v / (1.6 * g.s)) % 1;
    g.y = turn(g.y, d > .5 && !reduce ? Math.atan2(dx, dz) : .12, Math.min(1, dt * 5)); g.talk = (g.talk || 0) + ((api.talking && !leaving ? 1 : 0) - (g.talk || 0)) * Math.min(1, dt * 3);
    const C = g.an.clips; g.all.iA.array.set([g.x, 0, g.z, g.s]); g.all.iB.array.set([g.y, C[0].start + g.ph * (C[0].n - .01), idle(C[api.talking ? 4 : 1], clock), g.w]); g.all.iC.array.set([1, 1, 1, 0]); for (const n in g.all) g.all[n].needsUpdate = true;
    g.m.forEach(k => k.visible = true); if (leaving && d < .3) { g.m.forEach(k => k.visible = false); return false; } return true;
  }

  /* the star from the logo marks the chosen person, with a ring of light at her feet */
  const goldMat = new T.MeshStandardMaterial({ color: 0xffb414, roughness: .3, metalness: .15, emissive: 0xd98200, emissiveIntensity: .35 });
  const ss = new T.Shape(); ss.moveTo(0, 1);
  [[1, 0], [0, -1], [-1, 0], [0, 1]].forEach(([x, y], i, a) => ss.quadraticCurveTo(.13 * Math.sign(x || a[(i + 3) % 4][0]), .13 * Math.sign(y || a[(i + 3) % 4][1]), x, y));
  const star = new T.Mesh(new T.ExtrudeGeometry(ss, { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .06, bevelSegments: 3, curveSegments: 14 }).center(), goldMat);
  star.renderOrder = 3; scene.add(star);
  const ring = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uT,uNight;varying vec2 v;void main(){float r=length(v),a=0.;for(int i=0;i<3;i++){float p=fract(uT*.28+float(i)/3.);a+=smoothstep(.05,0.,abs(r-p))*(1.-p)*smoothstep(0.,.25,p);}gl_FragColor=vec4(mix(vec3(.93,.55,0.),vec3(1.,.75,.2),uNight),a*.9);}' }));
  ring.renderOrder = 1; scene.add(ring);
  const halos = [0, 1, 2, 3].map(() => { const h = ring.clone(); scene.add(h); return h; });

  /* arcs of light: the network between people */
  const ARC = small ? 16 : 34, SEG = 28;
  const ag = new T.InstancedBufferGeometry(); { const p = [], ix = []; for (let k = 0; k <= SEG; k++) { p.push(k / SEG, -1, 0, k / SEG, 1, 0); if (k < SEG) { const o = k * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } ag.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ag.setIndex(ix); }
  const aE = new T.InstancedBufferAttribute(new Float32Array(ARC * 4), 4), aC = new T.InstancedBufferAttribute(new Float32Array(ARC * 4), 4);
  ag.setAttribute('aE', aE); ag.setAttribute('aC', aC); ag.instanceCount = ARC; const uA = { value: 0 }, uH = { value: 2 };
  const arcs = new T.Mesh(ag, new T.ShaderMaterial({ uniforms: { ...U, uA, uH }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `uniform float uH;uniform vec2 uRes;attribute vec4 aE,aC;varying float vK;varying vec4 vC;vec3 at(float k){float L=distance(aE.xy,aE.zw);return vec3(mix(aE.x,aE.z,k),uH+sin(k*3.1416)*L*.32,mix(aE.y,aE.w,k));}
      void main(){float k=position.x;vec4 a=projectionMatrix*viewMatrix*vec4(at(k),1.),b=projectionMatrix*viewMatrix*vec4(at(k+.02),1.);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uRes+1e-5);a.xy+=vec2(-d.y,d.x)*position.y*2.6*a.w/uRes*max(1.,uRes.y/900.);vK=k;vC=aC;gl_Position=a;}`,
    fragmentShader: BG + `uniform float uA;varying float vK;varying vec4 vC;void main(){float h=fract(uT*.22+vC.a),t=smoothstep(.34,0.,h*1.4-.2-vK)*step(vK,h*1.4-.2);gl_FragColor=vec4(vC.rgb,(t*.95+.13)*uA*(1.-veil())*smoothstep(0.,.04,vK)*smoothstep(1.,.96,vK));}` }));
  arcs.frustumCulled = false; arcs.renderOrder = 4; scene.add(arcs);

  /* ---------- formations ---------- */
  const rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(77);
  const seed = Array.from({ length: N }, rnd), GA = 2.399963;
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // pts: [x, z, group, gold, scale]; order is shuffled so neighbours do not travel as a block
  const order = seed.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  function form(pts, one, view, face) {
    const f = { x: new Float32Array(N), z: new Float32Array(N), s: new Float32Array(N), g: new Int8Array(N).fill(-1), au: new Uint8Array(N), yaw: new Float32Array(N), one, view, tint: null, arc: 0 };
    for (let k = 0; k < N; k++) {
      const i = order[k], p = pts[k] || [(seed[k] - .5) * 160 * R, -70 * R, -1, 0, 0];
      f.x[i] = p[0]; f.z[i] = p[1]; f.g[i] = p[2] ?? -1; f.au[i] = p[3] ? 1 : 0; f.s[i] = (p[4] ?? 1) * (p[4] === 0 ? 0 : .92 + seed[i] * .16);
      f.yaw[i] = face ? face(p[0], p[1]) : (seed[i] - .5) * .5;
    }
    return f;
  }
  const disc = (n, cx, cz, gap, g = -1, s = 1, hole = 0) => Array.from({ length: n }, (_, k) => { const r = gap * .56 * Math.sqrt(k + .5 + hole), a = k * GA; return [cx + r * Math.cos(a), cz + r * Math.sin(a), g, 0, s]; });
  let F = {}, clusterAt = [], tall = false;

  function build() {
    tall = innerWidth / innerHeight < .9;
    // 1. the logo
    const L = window.MAHA_LOGO.navy; let g = 8, pts;
    const sample = g => { const o = []; for (let y = 224; y < 592; y += g) for (let x = 303; x < 722; x += g) if (L.some(p => inside(p, x, y))) o.push([(x - 512) / g * .98, (y - 470) / g * .98]); return o; };
    do { g += .1; pts = sample(g); } while (pts.length > N);
    const u = .98 / g, logo = form(pts, [0, (575 - 470) * u, 236 * u * .5], { az: 0, el: .86, d: (tall ? 122 : 94) * R, x: 0, y: 0, z: -3 * R, sx: .21, sy: .2 });
    logo.starUp = .12; logo.tint = 'navy'; logo.arc = .0;
    // 2. the whole market
    const m = []; const st = 2.05, cols = Math.round(Math.sqrt(N) * 1.25);
    for (let k = 0; m.length < N; k++) { const c = k % cols, r = k / cols | 0, x = (c - cols / 2) * st + (rnd() - .5) * 1.3, z = 13 - r * st + (rnd() - .5) * 1.3; if (Math.hypot(x - 1.5, z - 2) > 1.7) m.push([x, z]); }
    const market = form(m, [1.5, 2, 1.12], { az: .16, el: .2, d: 31, x: 0, y: 2.6, z: 0, sx: .14, sy: .16 }, () => (rnd() - .5) * 5);
    // 3. six clusters
    const cn = Math.floor(N / 6), cw = 21 * R; clusterAt = [];
    let mp = []; for (let k = 0; k < 6; k++) { const c = tall ? [(k % 2 - .5) * cw, ((k / 2 | 0) - 1) * cw] : [(k % 3 - 1) * cw, ((k / 3 | 0) - .5) * cw]; clusterAt.push(c); mp.push(...disc(cn, c[0], c[1], 1.12, k)); }
    const map = form(mp, [clusterAt[tall ? 3 : 4][0], clusterAt[tall ? 3 : 4][1], 1.5], { az: -.1, el: .84, d: (tall ? 122 : 104) * R, x: 0, y: 0, z: 0, sx: .185, sy: .16 });
    // 4. the shortlist
    const sl = [-6, -3, 3, 6].map(x => [x * .92, 5, -1, 1, 1.45]);
    for (let k = 0; sl.length < N; k++) { const c = k % 40, r = k / 40 | 0; sl.push([(c - 19.5) * 1.5 + (r % 2) * .7, -7 - r * 1.7]); }
    const list = form(sl, [0, 5, 1.62], { az: .2, el: .23, d: tall ? 43 : 25, x: 0, y: 2.7, z: 3, sx: .2, sy: .14 }, () => 0);
    // 5. the placement: the crowd opens an aisle
    const ai = []; for (let k = 0; ai.length < N; k++) { const side = k % 2 ? 1 : -1, r = (k >> 1) / 14 | 0, c = (k >> 1) % 14; ai.push([side * (3.4 + c * 1.25), 6 - r * 1.35]); }
    const place = form(ai, [0, 6, 2.6], { az: -.1, el: .19, d: 25, x: 0, y: 3.4, z: 2, sx: .2, sy: .14 }, x => x > 0 ? -1.35 : 1.35);
    // services: five teams on an arc
    const sv = [], w = 7, per = Math.floor(N / 5);
    for (let k = 0; k < 5; k++) { const a = (k - 2) * .4; for (let q = 0; q < per; q++) { const c = q % w - 3, r = 14 * R + (q / w | 0) * 1.08; sv.push([Math.sin(a) * r + Math.cos(a) * c * 1.05, 14 * R - Math.cos(a) * r + Math.sin(a) * c * 1.05, k]); } }
    const services = form(sv, [0, 13 * R, 2.4], { az: 0, el: .66, d: (tall ? 112 : 86) * R, x: 0, y: 0, z: -7 * R, sx: .22, sy: .21 });
    // partnerships: two teams joined by a bridge
    const pb = []; const half = Math.floor((N - 48) / 2), sep = 17 * R;
    pb.push(...disc(half, -sep, 0, 1.14, 0), ...disc(half, sep, 0, 1.14, 1));
    for (let k = 0; k < 48; k++) pb.push([((k % 12) - 5.5) * 1.2 * R, ((k / 12 | 0) - 1.5) * 1.25, 2, 1]);
    const partnerships = form(pb, [0, 5.5, 2.6], { az: .3, el: .52, d: (tall ? 112 : 66) * R, x: 0, y: 0, z: 0, sx: .2, sy: .12 }, x => x > 0 ? -1.57 : 1.57);
    // insights: a bar chart made of people
    const bars = [4, 7, 6, 10, 13, 18], tot = bars.reduce((a, b) => a + b), bp = [];
    bars.forEach((b, k) => { const n = Math.floor(N * b / tot); for (let q = 0; q < n; q++) bp.push([(k - 2.5) * 8 * R + (q % 5 - 2) * 1.05, 14 * R - (q / 5 | 0) * 1.05, k]); });
    const insights = form(bp, [20 * R, 17.5 * R, 2.2], { az: -.3, el: .7, d: (tall ? 122 : 82) * R, x: 0, y: 0, z: -8 * R, sx: .2, sy: .12 });
    // about: rings around the founder
    const rg = []; for (let r = 5; rg.length < N; r += 1.75) { const n = Math.floor(r * 6.283 / 1.2); for (let q = 0; q < n && rg.length < N; q++) { const a = q / n * 6.283 + r; rg.push([Math.cos(a) * r, Math.sin(a) * r]); } }
    const about = form(rg, [0, 0, 3.6], { az: 0, el: .5, d: (tall ? 84 : 58) * R, x: 0, y: 0, z: 0, sx: .2, sy: .21 }, (x, z) => Math.atan2(-x, -z));
    // detail pages: a presenter in front, everyone else in a half circle behind
    const dt = []; for (let r = 10; dt.length < N; r += 1.75) { const n = Math.floor(r * 3.5 / 1.35); for (let q = 0; q < n && dt.length < N; q++) { const a = Math.PI * 1.0 + (q + .5) / n * Math.PI; dt.push([Math.cos(a) * r * 1.15, Math.sin(a) * r + 6, seed[dt.length] > .3 ? 0 : -1]); } }
    const detail = form(dt, [tall ? 4.4 : 8.4, -2, 1.7], { az: .1, el: .13, d: tall ? 27 : 24, x: 0, y: tall ? 3.6 : 4.4, z: 3, sx: .1, sy: .1 }, (x, z) => Math.atan2(-x, 14 - z)); detail.tint = 'page';
    // contact: each completed step leaves fewer people standing
    const step = [N, N * .3 | 0, N * .06 | 0, 4].map((n, k) => {
      const gap = [1.25, 1.75, 2.6, 0][k], s = [1, 1.2, 1.5, 2][k];
      const p = k < 3 ? disc(n, 0, 0, gap, -1, s, 6) : [-6, -3, 3, 6].map(x => [x, 0, -1, 1, 2]);
      for (let q = p.length; q < N; q++) { const a = q * GA; p.push([Math.cos(a) * 46 * R, Math.sin(a) * 46 * R, -1, 0, 0]); }
      return form(p, [0, 0, 1.5 + k * .3], { az: k * .35, el: .55 - k * .11, d: [58 * R, 46 * R, 34, 27][k] * (tall ? 1.25 : 1), x: 0, y: 1, z: 0, sx: .24, sy: .15 });
    });
    market.arc = 1; map.arc = .9; map.tint = 'group'; services.tint = 'group'; partnerships.tint = 'group'; partnerships.arc = 1; insights.tint = 'group'; about.arc = 1; about.hub = true; step[0].arc = step[1].arc = .8;
    F = { home: [logo, market, map, list, place], services: [services], partnerships: [partnerships], industries: [{ ...map, view: { ...map.view, az: .12, sx: tall ? 0 : .2, d: map.view.d * 1.04 } }], insights: [insights], about: [about], privacy: [{ ...about, arc: 0 }], contact: step, detail: [detail] };
  }
  build();

  /* ---------- state ---------- */
  const f32 = () => new Float32Array(N);
  const X = f32(), Z = f32(), S = f32(), Y = f32(), W = f32(), PH = f32(), HI = f32(), X0 = f32(), Z0 = f32(), S0 = f32(), C4 = new Float32Array(N * 4);
  const who = seed.map((v, i) => { const c = 1 + Math.floor(rnd() * (P.cast.length - 1)); return c; });
  who.forEach((c, i) => { let k = c; while (cast[k].ids.length >= Math.ceil(N / (P.cast.length - 1))) k = k % (P.cast.length - 1) + 1; cast[k].ids.push(i); });
  const O = [0, 0, 1], O0 = [0, 0, 1]; let oneY = 0, oneW = 0, onePh = 0;
  let V = null, V0 = null, up = .5, up0 = .5, page = 'home', t = 0, jump = 1, hi = -1, visible = true, dirty = 3;
  const link = Array.from({ length: ARC }, () => [rnd() * N | 0, rnd() * N | 0]);
  const NAVY = srgb('#1d3f8f'), GOLD = srgb('#ffb414'), GC = GROUPS.map(srgb);
  link.forEach((l, i) => aC.set([...GC[i % 6], rnd()], i * 4));
  const ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p), mix = (a, b, k) => a + (b - a) * k;
  const mixV = (a, b, k) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i], k); return o; };
  const turn = (y, want, k) => { let d = (want - y) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return y + d * k; };
  const idle = (cl, time) => { const n = cl.n - 1.01, k = time * cl.fps % (n * 2); return cl.start + (k > n ? n * 2 - k : k); };

  let pageCol = GC[0], night = 0, snap = true;
  function theme() {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    night = v('--night') === '1' ? 1 : 0; U.uNight.value = night; U.uK.value = night ? .72 : .95; U.uShadow.value.set(...(night ? [0, .01, .05, .5] : [.06, .12, .3, .27])); snap = true; dirty = 3;
  }
  const ptr = { nx: 0, ny: 0, on: false, x: 999, z: 999 }, ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  addEventListener('pointermove', e => { ptr.nx = e.clientX / innerWidth * 2 - 1; ptr.ny = 1 - e.clientY / innerHeight * 2; ptr.on = e.pointerType !== 'touch'; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => ptr.on = false);

  let last0 = null, last = 0, clock = 0, px = 0, py = 0, slow = 0, quality = 0;
  const pr = [small ? 1.6 : 1.75, 1.25, 1];
  function frame(now, force) {
    const real = (now - last) / 1000, dt = Math.min(.05, real || .016); last = now; if (!reduce) clock += dt;
    // step quality down on slower machines
    if (!force && real < .25) { slow = real > .03 ? slow + 1 : Math.max(0, slow - 2); if (slow > 50 && quality < 3) { quality++; slow = 0; if (quality < 3) { renderer.setPixelRatio(Math.min(devicePixelRatio, pr[quality])); size(); } } }
    U.uT.value = clock + 40;
    const f = F[page], k = Math.min(f.length - 1, Math.floor(t)), A = f[k], B = f[Math.min(f.length - 1, k + 1)], fr = t - k;
    jump = reduce ? 1 : Math.min(1, jump + dt / 2.5);
    { const p = PALETTE[page][night], c = snap ? 1 : 1 - Math.exp(-dt * 2.2), b = srgb(night ? '#0b1436' : '#ffffff'); p.forEach((h, i) => U.uC.value[i].lerp(new V3(...srgb(h)), c)); U.uBase.value.lerp(new V3(...b), c); snap = false; }
    if (ptr.on) { ray.setFromCamera({ x: ptr.nx, y: ptr.ny }, cam); if (ray.ray.intersectPlane(floor, hit)) { ptr.x = hit.x; ptr.z = hit.z; } } else ptr.x = 999;
    const reach = (V ? V.d : 40) * .085 + 1, E = ease(fr);
    for (let i = 0; i < N; i++) {
      const p = ease(fr * 1.45 - seed[i] * .45), q = ease(jump * 1.4 - seed[i] * .4);
      let x = mix(A.x[i], B.x[i], p), z = mix(A.z[i], B.z[i], p), s = mix(A.s[i], B.s[i], p) * TALL;
      if (jump < 1) { x = mix(X0[i], x, q); z = mix(Z0[i], z, q); s = mix(S0[i], s, q); }
      const dx = x - X[i], dz = z - Z[i], ds = Math.hypot(dx, dz), sp = Math.min(1, ds / dt / 1.6); X[i] = x; Z[i] = z; S[i] = s;
      W[i] += ((reduce ? 0 : sp) - W[i]) * Math.min(1, dt * 10);
      PH[i] = (PH[i] + Math.min(ds / (1.5 * (s || 1)), dt * 1.9)) % 1;
      const ax = ptr.x - x, az = ptr.z - z, near = Math.max(0, 1 - Math.hypot(ax, az) / reach);
      let want = mix(A.yaw[i], B.yaw[i], p); if (sp > .3) want = Math.atan2(dx, dz); else if (near > .05) want = Math.atan2(ax, az);
      Y[i] = turn(Y[i], want, force && jump === 1 ? 1 : Math.min(1, dt * 7));
      // clothing colour: brand navy in the logo, group colours in groups, their own clothes elsewhere
      const G = p < .5 ? A : B, g = G.g[i], au = p < .5 ? A.au[i] : B.au[i], lit = hi >= 0 && g === hi;
      HI[i] += ((lit ? 1 : 0) - HI[i]) * Math.min(1, dt * 7);
      let c = NAVY, a = 0; if (G.tint === 'navy') a = .82; else if (G.tint === 'page') { if (g === 0) { c = pageCol; a = .8; } } else if (G.tint === 'group' && g >= 0) { c = GC[g]; a = lit ? .95 : .72; }
      if (near > .1) { c = GOLD; a = Math.max(a, near); }
      if (hi >= 0 && g !== hi) a = -.72;
      const o = i * 4, e = force && jump === 1 ? 1 : Math.min(1, dt * 5); for (let n = 0; n < 3; n++) C4[o + n] += (c[n] - C4[o + n]) * e; C4[o + 3] += (a - C4[o + 3]) * e;
    }
    // the chosen person
    const j = ease(jump * 1.1); let v = mixV(A.view, B.view, E), su = mix(A.starUp ?? .3, B.starUp ?? .3, E); const ox = O[0], oz = O[1];
    for (let a = 0; a < 3; a++) { O[a] = mix(A.one[a], B.one[a], E); if (a === 2) O[2] *= O[2] < 5 ? TALL * .97 : 1; if (jump < 1) O[a] = mix(O0[a], O[a], j); }
    if (jump < 1 && V0) { v = mixV(V0, v, j); su = mix(up0, su, j); } V = v; up = su;
    { const dx = O[0] - ox, dz = O[1] - oz, ds = Math.hypot(dx, dz), sp = Math.min(1, ds / dt / 1.6), c = cast[0], an = c.an, w = c.all; oneW += ((reduce || O[2] > 6 ? 0 : sp) - oneW) * Math.min(1, dt * 9); onePh = (onePh + Math.min(ds / (1.6 * O[2]), dt * 1.5)) % 1;
      oneY = turn(oneY, sp > .3 && O[2] < 6 ? Math.atan2(dx, dz) : v.az * .7, Math.min(1, dt * 6));
      w.iA.array.set([O[0], 0, O[1], O[2]]); w.iB.array.set([oneY, an.clips[0].start + onePh * (an.clips[0].n - .01), idle(an.clips[O[2] > 6 || page === 'about' ? 3 : 2], clock), oneW]); w.iC.array.set([1, 1, 1, 0]); for (const n in w) w[n].needsUpdate = true; }
    if (guide) moveGuide(guide, 0, 6, dt); if (gone && !moveGuide(gone, 24, 4, dt, true)) gone = null;
    // camera
    const w = innerWidth, h = innerHeight, kx = ptr.on && !reduce ? ptr.nx : 0, ky = ptr.on && !reduce ? ptr.ny : 0; px += (kx - px) * .05; py += (ky - py) * .05; U.uPtr.value.set(px, py);
    const sway = reduce ? 0 : Math.sin(clock * .22) * .035, az = v.az + px * .1 + sway, el = v.el + py * .04, D = v.d * (tall ? 1.32 : Math.max(1, 1.5 / (w / h)));
    cam.position.set(v.x + Math.sin(az) * Math.cos(el) * D, v.y + Math.sin(el) * D, v.z + Math.cos(az) * Math.cos(el) * D); cam.lookAt(v.x, v.y, v.z);
    U.uFog.value.set(D * 1.1, D * 2.2 + 16); U.uTall.value = tall ? 1 : 0;
    if (tall) cam.setViewOffset(w, h, 0, -v.sy * h, w, h); else cam.setViewOffset(w, h, -v.sx * w, 0, w, h);
    // hand each person to the detailed or the light model, by size on screen
    const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, need = (small ? 150 : 88) * (1 + quality * .5) / (h * TALL * 1.75 / .611);
    for (let c = 1; c < cast.length; c++) {
      const o = cast[c], a = o.all, fa = o.far, wc = o.an.clips[0], back = []; let n = 0, m = 0;
      const put = (b, at, i) => { const q = at * 4; b.iA.array[q] = X[i]; b.iA.array[q + 1] = HI[i] * .5 * Math.abs(Math.sin(clock * 3.6 + seed[i] * 6)); b.iA.array[q + 2] = Z[i]; b.iA.array[q + 3] = S[i];
        b.iB.array[q] = Y[i]; b.iB.array[q + 1] = wc.start + PH[i] * (wc.n - .01); b.iB.array[q + 2] = idle(o.an.clips[seed[i] > .45 ? 1 : 2], clock * (.8 + seed[i] * .4) + seed[i] * 50); b.iB.array[q + 3] = W[i];
        for (let y = 0; y < 4; y++) b.iC.array[q + y] = C4[i * 4 + y]; };
      for (const i of o.ids) { if (S[i] < .02) continue; const d = Math.hypot(X[i] - cx, cy, Z[i] - cz); if (S[i] / TALL / d > need && n < 40) put(a, n++, i); else { put(fa, m, i); m++; back.push(i); } }
      o.gn.instanceCount = n; o.gf.instanceCount = m; for (const i of back) put(a, n++, i); o.gs.instanceCount = quality > 2 ? o.gn.instanceCount : n;
      for (const y in a) a[y].needsUpdate = fa[y].needsUpdate = true;
    }
    const sr = mix(.3, .27, Math.min(1, O[2] / 8)) * O[2];
    star.position.set(O[0], O[2] * (1.82 + su) + sr + (reduce ? 0 : Math.sin(clock * 1.8) * .06 * O[2]), O[1]); star.scale.setScalar(sr); star.rotation.x = -v.el * .7; star.rotation.y = reduce ? 0 : Math.sin(clock * .8) * .75;
    ring.position.set(O[0], .02, O[1]); ring.scale.setScalar(Math.min(O[2], 9) * 2.4);
    { let n = 0; for (let i = 0; i < N && n < 4; i++) if (A.au[i] && B.au[i] || (fr < .5 ? A : B).au[i]) { const h = halos[n++]; if (page === 'partnerships') { n--; break; } h.visible = true; h.position.set(X[i], .02, Z[i]); h.scale.setScalar(S[i] * 1.3); } for (; n < 4; n++) halos[n].visible = false; }
    // network
    uA.value = mix(A.arc, B.arc, E) * ease(jump * 2 - 1); uH.value = TALL * 1.5; arcs.visible = uA.value > .01;
    if (arcs.visible) { const hub = (fr < .5 ? A : B).hub; link.forEach(([a, b], i) => { aE.array[i * 4] = hub ? O[0] : X[a]; aE.array[i * 4 + 1] = hub ? O[1] : Z[a]; aE.array[i * 4 + 2] = X[b]; aE.array[i * 4 + 3] = Z[b]; }); aE.needsUpdate = true; }
    renderer.render(scene, cam);
    api.onframe && api.onframe();
  }
  function size() {
    if (!quality) renderer.setPixelRatio(Math.min(devicePixelRatio, pr[0])); renderer.setSize(innerWidth, innerHeight, false); renderer.getDrawingBufferSize(U.uRes.value);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    if (tall !== innerWidth / innerHeight < .9) build(); dirty = 3;
  }
  let lastT = -1;
  const loop = now => {
    if (ready && visible && !document.hidden && !api.hold && (!reduce || dirty > 0 || t !== lastT)) { lastT = t; dirty--; frame(now); }
    requestAnimationFrame(loop);
  };
  const vec = new T.Vector3();
  const api = {
    talking: false,
    head() { if (!guide) return null; vec.set(guide.x, guide.s * 1.7, guide.z).project(cam); return [(vec.x + 1) / 2 * innerWidth, (1 - vec.y) / 2 * innerHeight, guide.w]; },
    go(p, o) { last0 = o; if (guide && !(o && guides[o.guide] === guide)) { gone = guide; guide = null; } if (o) { guide = getGuide(o.guide); if (gone === guide) gone = null; if (!guide.m[0].visible) { guide.x = tall ? 9 : 15; guide.z = 4; } pageCol = GC[o.i]; const h = GROUPS[o.i], mixTo = (a, b, k) => '#' + srgb(a).map((v, n) => Math.round((v + (srgb(b)[n] - v) * k) * 255).toString(16).padStart(2, '0')).join(''); PALETTE.detail = [[mixTo(h, '#ffffff', .38), '#ffd04d', mixTo(h, '#ffffff', .62)], [mixTo(h, '#0b1436', .3), '#1c4fd8', mixTo(h, '#0b1436', .55)]]; } X0.set(X); Z0.set(Z); S0.set(S); O0.splice(0, 3, ...O); V0 = V; up0 = up; page = p; t = 0; hi = -1; jump = 0; dirty = 3; visible = true; },
    set t(v) { t = Math.max(0, Math.min(F[page].length - 1, v)); }, get t() { return t; },
    set highlight(v) { hi = v; dirty = 30; }, set visible(v) { visible = v; if (v) dirty = 3; }, get ready() { return ready; },
    cluster(k) { vec.set(clusterAt[k][0], 0, clusterAt[k][1] + 7.6 * R).project(cam); return [(vec.x + 1) / 2 * innerWidth, (1 - vec.y) / 2 * innerHeight]; },
    get triangles() { return renderer.info.render.triangles; }, render: ms => frame(ms, true), theme, onframe: null, hold: false
  };
  theme(); addEventListener('resize', size); size();
  // opening move: once everyone has arrived, the crowd walks in to form the page's shape
  { const f = F.home[1]; X.set(f.x); Z.set(f.z.map(z => z * 1.2 + 6)); S.set(f.s.map(s => s * TALL)); O.splice(0, 3, 0, 8, 1.2); V = { ...F.home[0].view, el: .5, d: F.home[0].view.d * .8 }; }
  api.go('home');
  function begin() { ready = true; api.go(page, last0); canvas.classList.add('on'); }
  requestAnimationFrame(loop);
  return api;
})();
