// The studio: puts figures in front of a camera and writes down, for every point of the picture, its colour, which way it faces, how far away it is,
// what it belongs to and how it is lit. ink.py turns those sheets into an ink and wash drawing.
(() => {
const T = THREE, A = ART;
const gl = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false }); gl.outputColorSpace = T.LinearSRGBColorSpace; gl.toneMapping = T.NoToneMapping; gl.autoClear = false;
let scene = new T.Scene(); const cam = new T.PerspectiveCamera(28, 1, 1, 4000);
const V = `precision highp float;in vec3 position,aN;in vec4 aC;in vec4 aD;uniform mat4 VP;out vec3 P,N;out vec4 C;flat out vec4 D;void main(){P=position;N=aN;C=aC;D=aD;gl_Position=VP*vec4(position,1);}`;
const F = `precision highp float;precision highp int;precision highp sampler2DShadow;in vec3 P,N;in vec4 C;flat in vec4 D;out vec4 o;uniform int mode;uniform mat4 view,SVP;uniform vec3 sun,eye;uniform vec2 zr;uniform sampler2DShadow sh;
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;if(mode==0)o=vec4(C.rgb/255.,1.-C.a);else if(mode==1){vec3 v=normalize(mat3(view)*n);o=vec4(v*.5+.5,D.w);}
else if(mode==2){float d=clamp((distance(P,eye)-zr.x)/(zr.y-zr.x),0.,.999999);vec3 e=fract(d*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);o=vec4(e,1);}
else if(mode==3)o=vec4(D.x/255.,D.y/255.,D.z/255.,1);
else{float l=dot(n,sun);vec4 s=SVP*vec4(P+n*.12,1);vec3 q=s.xyz*.5+.5;q.z-=.0006;float r=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)r+=texture(sh,vec3(q.xy+vec2(i,j)*.00035,q.z));r/=25.;vec3 e=normalize(eye-P),h=normalize(sun+e);o=vec4(max(l,0.)*r,r,n.y*.5+.5,pow(max(dot(n,h),0.),40.)*r);}}`;
const U = { mode: { value: 0 }, VP: { value: new T.Matrix4() }, view: { value: new T.Matrix4() }, SVP: { value: new T.Matrix4() }, sun: { value: new T.Vector3() }, eye: { value: new T.Vector3() }, zr: { value: new T.Vector2() }, sh: { value: null } };
const mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: F, uniforms: U, side: T.DoubleSide }), dark = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V.replace('VP*vec4', 'SVP*vec4').replace('uniform mat4 VP', 'uniform mat4 SVP'), fragmentShader: 'precision highp float;out vec4 o;void main(){o=vec4(1);}', uniforms: U, side: T.DoubleSide });
// A Kit whose points are carried to their place by the bones at once, and that remembers what each point belongs to
const IDS = {}, idOf = n => IDS[n] || (IDS[n] = Object.keys(IDS).length + 1);
class Posed extends A.Kit {
  constructor(ms, root, seed) { super(seed || 3, 0); this.ms = ms; this.root = root; this.marks = []; }
  part(n) { this.marks.push([this.p.length / 3, idOf(n)]); }
  v(x, y, z, nx, ny, nz, c, u, w, bn = this.bn) { const i = super.v(x, y, z, nx, ny, nz, c, u, w, bn), q = i * 3; if (this.free) return i; const f = (m, d) => (d ? A.dir : A.ap)(m, ...(d ? this.n : this.p).slice(q, q + 3)), a = this.ms[bn[0]], b = this.ms[bn[1]], k = bn[2]; if (!a) return i; const p0 = f(a), p1 = f(b), n0 = f(a, 1), n1 = f(b, 1); for (let e = 0; e < 3; e++) { this.p[q + e] = p0[e] * k + p1[e] * (1 - k); this.n[q + e] = n0[e] * k + n1[e] * (1 - k); } return i; }
}
let fig = 0;
// put a finished kit into the scene. o.flat: no detail inside; o.id: one id for all of it
function place(k, m, o = {}) { fig = (fig + 1) % 250; const n = k.p.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 4), D = new Float32Array(n * 4); let mk = 0, id = 0;
  for (let i = 0; i < n; i++) { while (k.marks && mk < k.marks.length && k.marks[mk][0] <= i) id = k.marks[mk++][1]; const p = k.p.slice(i * 3, i * 3 + 3), q = k.n.slice(i * 3, i * 3 + 3); P.set(m ? A.ap(m, ...p) : p, i * 3); N.set(A.norm(m ? A.dir(m, ...q) : q), i * 3); C.set([k.c[i * 4], k.c[i * 4 + 1], k.c[i * 4 + 2], (k.inks && k.inks[i]) || 0], i * 4); D.set([o.id || id, o.fig == null ? fig : o.fig, k.m[i * 4 + 2], k.m[i * 4] === 10 ? 1 : k.m[i * 4 + 1] / 255 * .8], i * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aN', new T.BufferAttribute(N, 3)); g.setAttribute('aC', new T.BufferAttribute(C, 4)); g.setAttribute('aD', new T.BufferAttribute(D, 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(k.i), 1)); const e = new T.Mesh(g, mat); e.frustumCulled = false; e.matrixAutoUpdate = false; scene.add(e); return e; }
const clear = () => { for (const c of scene.children) c.geometry.dispose(); scene = new T.Scene(); scene.matrixWorldAutoUpdate = false; fig = 0; };
// all sheets of one picture
function shoot(o) { const { w, h, at, to, fov = 28, roll = 0 } = o; cam.fov = fov; cam.aspect = w / h; cam.near = o.near || 2; cam.far = 6000; cam.updateProjectionMatrix(); cam.position.set(...at); cam.up.set(roll, 1, 0); cam.lookAt(...to); cam.updateMatrixWorld(true); U.view.value.copy(cam.matrixWorld).invert(); U.VP.value.multiplyMatrices(cam.projectionMatrix, U.view.value); U.eye.value.set(...at); U.sun.value.set(...A.norm(o.sun)); U.zr.value.set(o.z0 || 20, o.z1 || 900);
  { const s = A.norm(o.sun), r = o.reach || 40, c = o.mid || to, a = A.norm(A.cross([0, 1, 0], s)), b = A.cross(s, a), d = -A.dot(c, a), e = -A.dot(c, b), f = A.dot(c, s), D = o.deep || r * 3; U.SVP.value.set(a[0] / r, a[1] / r, a[2] / r, d / r, b[0] / r, b[1] / r, b[2] / r, e / r, -s[0] / D, -s[1] / D, -s[2] / D, f / D, 0, 0, 0, 1); }
  const S = 4096, dt = new T.DepthTexture(S, S, T.UnsignedIntType); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter; const st = new T.WebGLRenderTarget(S, S, { depthTexture: dt, depthBuffer: true, format: T.RedFormat }); U.sh.value = null; for (const m of scene.children) m.material = dark; gl.setRenderTarget(st); gl.clear(true, true, true); gl.render(scene, cam); for (const m of scene.children) m.material = mat; U.sh.value = dt;
  const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: true }), out = {}; ['color', 'normal', 'depth', 'part', 'light'].forEach((n, i) => { U.mode.value = i; gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(true, true, true); gl.render(scene, cam); const b = new Uint8Array(w * h * 4); gl.readRenderTargetPixels(rt, 0, 0, w, h, b); out[n] = b; }); rt.dispose(); st.dispose(); dt.dispose(); return out; }
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
window.STUDIO = { Posed, place, clear, shoot, IDS, sheets: o => { const r = shoot(o); return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, b64(v)])); } };
})();
