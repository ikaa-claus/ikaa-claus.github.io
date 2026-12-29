// Cielo pintado por código: degradado, sol, nubes y siluetas a lo lejos.
import * as THREE from 'three';
const C = c => ({ value: new THREE.Color(c) });
export const SKIES = [
  { a: '#2f8fd8', b: '#c9f0f2', far: '#4f9d7c', sun: '#fff3c4', kind: 0, clouds: 1 },
  { a: '#6a4a9c', b: '#ffb27a', far: '#7a4a72', sun: '#ffe08a', kind: 1, clouds: .8 },
  { a: '#3f78cf', b: '#cfe6ff', far: '#7d8fc4', sun: '#ffffff', kind: 2, clouds: 1 },
  { a: '#3a4fa0', b: '#ffd9a8', far: '#c98d5a', sun: '#fff0b8', kind: 3, clouds: 0 },
  { a: '#241038', b: '#a8385a', far: '#451a3c', sun: '#ff8a4a', kind: 2, clouds: .6 },
  { a: '#2f9fd8', b: '#d8f4ee', far: '#58b8a4', sun: '#fff3c4', kind: 0, clouds: 1 },
];
export function makeSky(time, detail) {
  const u = { time, detail, top: C('#fff'), low: C('#fff'), far: C('#fff'), sunC: C('#fff'), kind: { value: 0 }, clouds: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.999,p.w);}',
    fragmentShader: `varying vec3 d;uniform float time,kind,clouds,detail;uniform vec3 top,low,far,sunC;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.z,v.x);vec3 c=mix(low,top,smoothstep(-.02,.75,y));
    float s=dot(v,normalize(vec3(.45,.5,.35)));c+=sunC*(pow(max(s,0.),60.)*.5+pow(max(s,0.),6.)*.16);c=mix(c,sunC,smoothstep(.9955,.997,s));
    if(detail>.5&&clouds>0.&&y>.03){vec2 q=v.xz/(y+.18)*1.5+time*.012;float k=n(q)*.6+n(q*2.3)*.3+n(q*5.)*.12;float e=smoothstep(.5,.62,k);c=mix(c,mix(low,vec3(1.),.65)*mix(1.,.86,smoothstep(.62,.85,k)),e*clouds*smoothstep(.03,.2,y)*.9);}
    if(kind>2.5){vec2 q=vec2(a*14.,y*22.),i=floor(q);float r=h(i);c+=vec3(1.,.9,.6)*step(.9,r)*smoothstep(.2,.0,length(fract(q)-.5))*(.6+.4*sin(time*2.+r*40.))*step(.15,y);}
    else{for(int l=0;l<2;l++){float f=float(l),w;
      if(kind<.5)w=.1-f*.05+.07*n(vec2(a*(2.+f)+f*9.,f))+.035*n(vec2(a*22.,f));
      else if(kind<1.5){float b=floor(a*(9.+f*5.));w=.09+.17*h(vec2(b,f))*(1.-f*.35);}
      else{float x=a*(1.6+f*1.2)*1.9099;w=.1+.24*(1.-abs(fract(x)-.5)*2.)*(.5+.5*h(vec2(mod(floor(x),12.),f)))-f*.03;}
      if(y<w){c=mix(far,low,.45-.35*f);if(kind>.5&&kind<1.5){vec2 g=vec2(a*(9.+f*5.)*5.,y*70.);vec2 z=fract(g);if(h(floor(g)+f)>.62&&z.x>.25&&z.x<.75&&z.y>.3&&z.y<.75&&y<w-.015)c=mix(c,vec3(1.,.88,.5),.75);}}}}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = -10;
  m.set = i => { const s = SKIES[i]; u.top.value.set(s.a); u.low.value.set(s.b); u.far.value.set(s.far); u.sunC.value.set(s.sun); u.kind.value = s.kind; u.clouds.value = s.clouds; m.position.x = 0; };
  return m;
}
