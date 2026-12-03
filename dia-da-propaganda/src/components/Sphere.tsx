import React, {useLayoutEffect, useRef} from 'react';
import {COLORS} from '../config/theme';

/*
 * ESFERA — personagem da IA.
 * Shader WebGL determinístico (depende apenas das props, que derivam do frame):
 *  - círculo perfeitamente definido (antialias analítico)
 *  - superfícies líquidas internas cuja amplitude responde à voz (uLevel)
 *  - fluxo orgânico (fbm com domain warping) e leve refração volumétrica
 *  - iluminação interna delicada e halo quente quase imperceptível (sem neon)
 */

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uR; uniform float uTime; uniform float uLevel; uniform float uLight; uniform float uSwell;
uniform vec3 cOff; uniform vec3 cYel; uniform vec3 cOra; uniform vec3 cBrn;
vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return -1.+2.*fract(sin(p)*43758.5453123); }
float gnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(h2(i),f), dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)), dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float f=0., a=.5; for(int i=0;i<4;i++){ f+=a*gnoise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return f; }
float fbm2(vec2 p){ return .6*gnoise(p) + .3*gnoise(p*1.9+vec2(3.1,7.7)); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uR;
  float r = length(p);
  float t = uTime;
  // refração: o conteúdo "curva" perto da borda -> sensação de volume
  float z = sqrt(max(1. - r*r, 0.));
  vec2 q = p / (.55 + .45*z);
  // fluxo líquido
  vec2 w = vec2(fbm(q*1.25 + vec2(0., t*.21)), fbm(q*1.25 + vec2(5.2, -t*.17)));
  float flow = fbm(q*1.5 + w*1.5 + vec2(t*.09, -t*.06));
  float soft = fbm2(q*1.1 + w*.9 + vec2(t*.07, -t*.05)); // deslocamento suave das superfícies
  // ondas internas (reagem à amplitude da voz)
  float amp = .05 + .24*uLevel + .1*uSwell;
  float s1 = q.y - (-.02 + amp*sin(q.x*3.1 + t*1.7) + .5*amp*sin(q.x*5.3 - t*2.4) + .34*soft);
  float s2 = q.y - (-.46 + .8*amp*sin(q.x*2.4 - t*1.35 + 1.7) + .45*amp*sin(q.x*6.2 + t*2.9) + .26*soft);
  float s3 = q.y - ( .44 + .6*amp*sin(q.x*2.0 + t*1.1 + 3.1) + .5*amp*sin(q.x*4.4 - t*1.9) + .24*soft);
  float b1 = smoothstep(-.24,.24,s1), b2 = smoothstep(-.28,.28,s2), b3 = smoothstep(-.32,.32,s3);
  vec3 col = mix(cOra, cOra*vec3(1.,.86,.8), .35);
  col = mix(col, cYel, b2);
  col = mix(col, mix(cYel, cOff, .5), b1*.9);
  col = mix(col, cOff, b3*.85);
  // costuras luminosas nas cristas das ondas
  float seam = exp(-pow(s1*8.,2.))*.13 + exp(-pow(s2*7.,2.))*.09 + exp(-pow(s3*7.,2.))*.07;
  col += seam * vec3(1.,.96,.88) * (.45 + .9*uLevel);
  // variação de tom no fluxo
  col = mix(col, col*vec3(1.04,.9,.78), smoothstep(-.25,.55,flow)*.3);
  // volume: borda inferior aquece para laranja/marrom
  float rim = smoothstep(.5, 1., r);
  col = mix(col, mix(cOra, cBrn, .55), rim*.5*smoothstep(.35,-.95,p.y));
  col *= 1. - .16*pow(r, 5.);
  // luz interna (sutil, superior esquerda)
  vec2 hp = p - vec2(-.34, .4);
  col += exp(-dot(hp,hp)*4.2) * .2 * vec3(1.,.97,.9);
  col *= mix(.06, 1., uLight);
  float aa = 1.4 / uR;
  float inside = 1. - smoothstep(1. - aa, 1. + aa, r);
  gl_FragColor = vec4(col*inside, inside);
}`;

type GLState = {gl: WebGLRenderingContext; prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null>};

const init = (canvas: HTMLCanvasElement): GLState | null => {
  const gl = canvas.getContext('webgl', {premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, alpha: true});
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const names = ['uRes', 'uR', 'uTime', 'uLevel', 'uLight', 'uSwell', 'cOff', 'cYel', 'cOra', 'cBrn'];
  const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.uniform3fv(u.cOff, hex(COLORS.offWhite));
  gl.uniform3fv(u.cYel, hex(COLORS.yellow));
  gl.uniform3fv(u.cOra, hex(COLORS.orange));
  gl.uniform3fv(u.cBrn, hex(COLORS.brown));
  return {gl, prog, u};
};

export type SphereProps = {
  x: number; // centro (px, espaço 1080x1920)
  y: number;
  size: number; // diâmetro (px)
  phase: number; // tempo interno do fluido (integrado, ver choreography)
  level: number; // 0..1 reação à voz
  light?: number; // 0..1 luminosidade (entrada)
  swell?: number; // agitação extra (ênfases)
  opacity?: number;
};

export const Sphere: React.FC<SphereProps> = ({x, y, size, phase, level, light = 1, swell = 0, opacity = 1}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<GLState | null>(null);
  const box = Math.max(8, Math.round(size * 1.5));

  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    if (!st.current) st.current = init(c);
    const s = st.current;
    if (!s) return;
    const {gl, u} = s;
    if (c.width !== box || c.height !== box) {
      c.width = box;
      c.height = box;
    }
    gl.viewport(0, 0, box, box);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uRes, box, box);
    gl.uniform1f(u.uR, size / 2);
    gl.uniform1f(u.uTime, phase);
    gl.uniform1f(u.uLevel, level);
    gl.uniform1f(u.uLight, light);
    gl.uniform1f(u.uSwell, swell);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, [box, size, phase, level, light, swell]);

  // halo quente muito discreto (sem neon), fora do shader
  const halo = size * 1.45;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - halo / 2,
          top: y - halo / 2,
          width: halo,
          height: halo,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.orange} 0%, ${COLORS.orange} 30%, rgba(242,139,22,0) 70%)`,
          opacity: (0.1 + 0.08 * level) * light * opacity,
        }}
      />
      <canvas ref={ref} style={{position: 'absolute', left: x - box / 2, top: y - box / 2, width: box, height: box, opacity}} />
    </>
  );
};
