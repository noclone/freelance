import { gsap } from "gsap";

export interface Background {
  setScene(index: number): void;
  setScrollProgress(progress: number, animate?: boolean): void;
  notifyScroll(): void;
}

type Rgb = [number, number, number];
type Scene = { zoom: number; warp: number; lines: number; bright: number };
type Palette = Scene & { c1: Rgb; c2: Rgb; c3: Rgb };

const palettes: readonly Palette[] = [
  {
    c1: [0.38, 0.27, 0.98],
    c2: [0.1, 0.75, 0.72],
    c3: [0.85, 0.25, 0.62],
    zoom: 1.6,
    warp: 1.0,
    lines: 0.35,
    bright: 1.0,
  },
  {
    c1: [0.16, 0.36, 0.95],
    c2: [0.1, 0.7, 0.85],
    c3: [0.42, 0.28, 0.95],
    zoom: 2.3,
    warp: 1.5,
    lines: 0.6,
    bright: 0.75,
  },
  {
    c1: [0.45, 0.22, 0.9],
    c2: [0.85, 0.25, 0.6],
    c3: [0.2, 0.4, 0.95],
    zoom: 1.2,
    warp: 2.1,
    lines: 0.25,
    bright: 0.72,
  },
  {
    c1: [0.92, 0.48, 0.28],
    c2: [0.55, 0.22, 0.75],
    c3: [0.2, 0.3, 0.8],
    zoom: 1.9,
    warp: 1.3,
    lines: 0.4,
    bright: 0.7,
  },
  {
    c1: [0.7, 0.22, 0.85],
    c2: [0.15, 0.6, 0.95],
    c3: [0.95, 0.35, 0.55],
    zoom: 1.4,
    warp: 1.7,
    lines: 0.3,
    bright: 1.0,
  },
];

const vsQuad = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const fsBg = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uScroll;
uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;
uniform float uZoom;uniform float uWarp;uniform float uLines;uniform float uBright;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*n(p);p=r*p*2.02+3.1;a*=.5;}return v+.0625*.5;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float asp=uRes.x/uRes.y;
  vec2 p=(uv-.5)*vec2(asp,1.)*uZoom;
  vec2 m=(uMouse-.5)*vec2(asp,1.)*uZoom;
  vec2 d=p-m;float md=exp(-dot(d,d)*1.4);
  p+=d*md*.35;
  p.y-=uScroll*6.;
  float t=uTime*.06;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+uWarp*q+vec2(1.7,9.2)+t*1.3),fbm(p+uWarp*q+vec2(8.3,2.8)-t*.9));
  float f=fbm(p+uWarp*r);
  vec3 bg=vec3(.018,.02,.05);
  vec3 col=mix(bg,uC1*.55,smoothstep(.25,.85,f));
  col=mix(col,uC2*.6,smoothstep(.35,1.,length(q))*.55);
  col=mix(col,uC3*.6,smoothstep(.55,.95,r.x)*.5);
  float band=smoothstep(.0,.5,1.-abs(uv.y-.62-sin(uv.x*3.+t*5.+f*2.)*.12)*3.);
  col+=mix(uC2,uC1,uv.x)*band*f*.22;
  float l=abs(fract(f*14.)-.5);
  col+=vec3(.9,.95,1.)*smoothstep(.06,.0,l)*uLines*.04*smoothstep(.3,.7,f);
  col+=uC1*md*.08;
  float v=smoothstep(1.25,.25,length((uv-.5)*vec2(1.,1.15)));
  col*=mix(.4,1.,v)*uBright;
  gl_FragColor=vec4(col,1.);
}`;
const fsBlit = `precision mediump float;uniform sampler2D uTex;uniform float uTime;varying vec2 vUv;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture2D(uTex,vUv).rgb;c+=(h(gl_FragCoord.xy+fract(uTime)*97.)-.5)*.035;gl_FragColor=vec4(c,1.);}`;
const vsPts = `attribute vec3 a;uniform float uTime;uniform float uScroll;uniform vec2 uMouse;uniform float uAsp;uniform float uPx;
varying float vA;
void main(){
  float z=a.z;
  vec2 p=a.xy;
  p.x+=sin(uTime*.07*(1.+z)+a.y*6.283)*.04;
  p.y=fract(p.y+uTime*.004*(.4+z)+uScroll*(.25+z*.9))*2.-1.;
  p.x=fract(p.x*.5+.5)*2.-1.;
  vec2 mm=uMouse*2.-1.;
  vec2 d=p-mm;d.x*=uAsp;
  float k=exp(-dot(d,d)*6.);
  p+=normalize(d+1e-4)*k*.06*vec2(1./uAsp,1.);
  gl_Position=vec4(p,0.,1.);
  gl_PointSize=(1.2+z*2.4)*uPx;
  vA=(.25+.75*z)*(.55+.45*sin(uTime*(.6+z)+a.x*40.));
}`;
const fsPts = `precision mediump float;varying float vA;uniform vec3 uCol;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.0,d)*vA;gl_FragColor=vec4(uCol*a,a);}`;

function compile(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram | null {
  const shader = (type: number, source: string): WebGLShader | null => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const v = shader(gl.VERTEX_SHADER, vs);
  const f = shader(gl.FRAGMENT_SHADER, fs);
  const program = gl.createProgram();
  if (!v || !f || !program) return null;
  gl.attachShader(program, v);
  gl.attachShader(program, f);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function uniforms<K extends string>(gl: WebGLRenderingContext, program: WebGLProgram, names: readonly K[]) {
  return Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<
    K,
    WebGLUniformLocation | null
  >;
}

export function createBackground(canvas: HTMLCanvasElement): Background | null {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const pBg = compile(gl, vsQuad, fsBg);
  const pBlit = compile(gl, vsQuad, fsBlit);
  const pPt = compile(gl, vsPts, fsPts);
  const quad = gl.createBuffer();
  const pts = gl.createBuffer();
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!pBg || !pBlit || !pPt || !quad || !pts || !tex || !fbo) return null;

  const U = uniforms(gl, pBg, [
    "uRes",
    "uTime",
    "uMouse",
    "uScroll",
    "uC1",
    "uC2",
    "uC3",
    "uZoom",
    "uWarp",
    "uLines",
    "uBright",
  ] as const);
  const B = uniforms(gl, pBlit, ["uTex", "uTime"] as const);
  const P = uniforms(gl, pPt, ["uTime", "uScroll", "uMouse", "uAsp", "uPx", "uCol"] as const);

  const first = palettes[0] as Palette;
  const state = {
    mouse: { x: 0.5, y: 0.5 },
    mouseS: { x: 0.5, y: 0.5 },
    scroll: { value: 0 },
    scrolling: false,
    scene: { zoom: first.zoom, warp: first.warp, lines: first.lines, bright: first.bright },
    c1: [...first.c1] as Rgb,
    c2: [...first.c2] as Rgb,
    c3: [...first.c3] as Rgb,
  };

  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const mobile = innerWidth < 760;
  const count = mobile ? 160 : 360;
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    data[i * 3] = Math.random() * 2 - 1;
    data[i * 3 + 1] = Math.random();
    data[i * 3 + 2] = Math.random() ** 2.2;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, pts);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const locBg = gl.getAttribLocation(pBg, "p");
  const locBlit = gl.getAttribLocation(pBlit, "p");
  const locA = gl.getAttribLocation(pPt, "a");

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let bgScale = mobile ? 0.5 : 0.36;
  const cdpr = Math.min(devicePixelRatio || 1, 1);
  let bw = 1;
  let bh = 1;
  let lastTime = 0;

  const bindQuad = (loc: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  };

  const draw = (time: number, skipBg: boolean) => {
    gl.disable(gl.BLEND);
    if (!skipBg) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, bw, bh);
      gl.useProgram(pBg);
      bindQuad(locBg);
      gl.uniform2f(U.uRes, bw, bh);
      gl.uniform1f(U.uTime, time);
      gl.uniform2f(U.uMouse, state.mouseS.x, state.mouseS.y);
      gl.uniform1f(U.uScroll, state.scroll.value);
      gl.uniform3fv(U.uC1, state.c1);
      gl.uniform3fv(U.uC2, state.c2);
      gl.uniform3fv(U.uC3, state.c3);
      gl.uniform1f(U.uZoom, state.scene.zoom);
      gl.uniform1f(U.uWarp, state.scene.warp);
      gl.uniform1f(U.uLines, state.scene.lines);
      gl.uniform1f(U.uBright, state.scene.bright);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(pBlit);
    bindQuad(locBlit);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(B.uTex, 0);
    gl.uniform1f(B.uTime, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pPt);
    gl.bindBuffer(gl.ARRAY_BUFFER, pts);
    gl.enableVertexAttribArray(locA);
    gl.vertexAttribPointer(locA, 3, gl.FLOAT, false, 0, 0);
    gl.uniform1f(P.uTime, time);
    gl.uniform1f(P.uScroll, state.scroll.value);
    gl.uniform2f(P.uMouse, state.mouseS.x, state.mouseS.y);
    gl.uniform1f(P.uAsp, canvas.width / canvas.height);
    gl.uniform1f(P.uPx, cdpr);
    gl.uniform3f(P.uCol, 0.75 + state.c2[0] * 0.25, 0.8 + state.c2[1] * 0.2, 0.95);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const resize = () => {
    canvas.width = Math.max(1, Math.round(innerWidth * cdpr));
    canvas.height = Math.max(1, Math.round(innerHeight * cdpr));
    bw = Math.max(64, Math.round(innerWidth * bgScale));
    bh = Math.max(64, Math.round(innerHeight * bgScale));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    draw(lastTime, false);
  };
  resize();

  let resizeTimer: number | undefined;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  });
  addEventListener(
    "pointermove",
    (event) => {
      state.mouse.x = event.clientX / innerWidth;
      state.mouse.y = 1 - event.clientY / innerHeight;
    },
    { passive: true },
  );

  let lost = false;
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    lost = true;
    document.documentElement.classList.remove("gl-on");
  });

  const t0 = performance.now();
  let acc = 0;
  let frames = 0;
  let last = performance.now();
  let bgFrame = 0;
  const render = () => {
    if (lost || document.hidden) return;
    const now = performance.now();
    const dt = now - last;
    last = now;
    lastTime = (now - t0) / 1000;
    state.mouseS.x += (state.mouse.x - state.mouseS.x) * 0.06;
    state.mouseS.y += (state.mouse.y - state.mouseS.y) * 0.06;
    bgFrame++;
    draw(lastTime, state.scrolling && bgFrame % 2 === 1);
    if (dt < 250) {
      acc += dt;
      frames++;
      if (frames === 90) {
        const avg = acc / frames;
        if (avg > 20 && bgScale > 0.2) {
          bgScale = Math.max(0.2, bgScale - 0.06);
          resize();
        }
        acc = 0;
        frames = 0;
      }
    }
  };
  gsap.ticker.add(render);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) gsap.ticker.remove(render);
    else {
      last = performance.now();
      gsap.ticker.add(render);
    }
  });

  let scrollIdle: number | undefined;
  let scrollTween: gsap.core.Tween | undefined;
  return {
    setScene(index) {
      const p = palettes[index];
      if (!p) return;
      gsap.to(state.c1, { 0: p.c1[0], 1: p.c1[1], 2: p.c1[2], duration: 1.8, ease: "power2.out", overwrite: true });
      gsap.to(state.c2, { 0: p.c2[0], 1: p.c2[1], 2: p.c2[2], duration: 1.8, ease: "power2.out", overwrite: true });
      gsap.to(state.c3, { 0: p.c3[0], 1: p.c3[1], 2: p.c3[2], duration: 1.8, ease: "power2.out", overwrite: true });
      gsap.to(state.scene, {
        zoom: p.zoom,
        warp: p.warp,
        lines: p.lines,
        bright: p.bright,
        duration: 2.2,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    setScrollProgress(progress, animate = false) {
      scrollTween?.kill();
      scrollTween = undefined;
      if (animate) scrollTween = gsap.to(state.scroll, { value: progress, duration: 1.4, ease: "power3.out" });
      else state.scroll.value = progress;
    },
    notifyScroll() {
      state.scrolling = true;
      clearTimeout(scrollIdle);
      scrollIdle = window.setTimeout(() => {
        state.scrolling = false;
      }, 150);
    },
  };
}
