// The living version of the Keystone logo: sun, peaks, gold road.
// One fragment shader, used by the hero, the night valley and the guide doorways.

const FRAG = `
precision highp float;
uniform vec2 uC,uM;
uniform float uS,uTime,uSunY,uNight,uShade,uH;
uniform vec3 cTop,cMid,cHor,cSun,cLand,cMist;

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}

vec2 peak(int i){
  if(i==0)return vec2(-.09,.115); if(i==1)return vec2(.2,-.01); if(i==2)return vec2(-.36,.01);
  if(i==3)return vec2(.56,.05);   if(i==4)return vec2(-.74,.045);if(i==5)return vec2(.93,.0);
  if(i==6)return vec2(-1.16,.02); return vec2(1.34,.05);
}
float trees(float x,float dens,float sz){
  float h=0.;
  for(int k=0;k<2;k++){
    float w=sz*(k==0?1.:.7),c=x/w+float(k)*.5,id=floor(c),f=abs(fract(c)-.5)*2.;
    float on=step(1.-dens,n2(vec2(id*.13+float(k)*9.,3.)));
    float t=(1.-f);t=t*.8+.2*floor(t*5.)/5.;
    h=max(h,on*t*w*smoothstep(0.,.35,dens)*(1.3+1.5*h1(id+float(k)*31.)));
  }
  return h;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uS;
  float px=1./uS;
  vec2 m=uM;

  // sky
  float sy=clamp((p.y+.16)/.72,0.,1.);
  vec3 col=mix(cHor,cMid,smoothstep(0.,.42,sy));
  col=mix(col,cTop,smoothstep(.28,1.,sy));

  // stars
  if(uNight>.01){
    vec2 g=(p+m*.006)*58.;vec2 id=floor(g),f=fract(g)-.5;
    float r=h2(id+7.3);
    vec2 o=vec2(h2(id+1.7),h2(id+9.1))-.5;
    float tw=.65+.35*sin(uTime*(.6+r*2.)+r*40.);
    float st=smoothstep(.09+.05*r,0.,length(f-o*.7))*step(.8,r)*tw;
    float band=fbm(p*vec2(2.2,3.4)+vec2(p.y*2.,4.));
    col+=uNight*smoothstep(-.05,.25,p.y)*(st*vec3(1.,.96,.86)+pow(band,3.)*.55*vec3(.35,.5,.8));
  }

  // sun with the logo's rays
  vec2 sp=p-vec2(-.05,uSunY)-m*.01;
  float sd=length(sp),R=.135,sun=1.-uNight;
  col+=cSun*sun*(.55*exp(-sd*5.5)+.35*exp(-sd*14.));
  float an=atan(sp.y,sp.x)/6.28318*34.+uTime*.05;
  float ri=floor(an),rf=abs(fract(an)-.5);
  float len=R*(1.42+.5*h1(mod(ri,34.))+.05*sin(uTime*.9+ri*1.7));
  float ra=smoothstep(R*1.14,R*1.2,sd)*smoothstep(len,len-.02,sd);
  float rw=.17*(1.-(sd-R)/(len-R+.001));
  col=mix(col,mix(cSun,vec3(1.),.35),sun*.8*ra*smoothstep(rw+.05,rw-.03,rf));
  vec3 disc=mix(cSun*vec3(1.,.86,.62),mix(cSun,vec3(1.),.55),smoothstep(-R,R,sp.y));
  col=mix(col,disc,sun*smoothstep(px*1.5,-px*1.5,sd-R));

  // lit clouds
  float cl=fbm(vec2(p.x*1.5+uTime*.006,p.y*8.)+vec2(2.,uTime*.004));
  cl=smoothstep(.52,.86,cl)*smoothstep(-.02,.16,p.y)*smoothstep(.62,.2,p.y);
  col=mix(col,mix(cMist,cSun,.35*exp(-sd*3.)),cl*.6*(1.-.75*uNight));

  // far range
  vec2 q=p+m*.012;
  float fr=-.015+.11*(fbm(vec2(q.x*2.6+3.,1.))-.4)+.045*(fbm(vec2(q.x*11.,5.))-.5);
  vec3 farc=mix(cLand,cMid,.62);farc=mix(farc,cMist,.35+.3*smoothstep(.05,-.12,q.y));
  col=mix(col,farc,smoothstep(px*1.5,-px*1.5,q.y-fr));

  // main peaks
  q=p+m*.022;
  float jag=(fbm(vec2(q.x*13.,2.))-.47)*.075;
  for(int i=7;i>=0;i--){                       // small peaks first, the summit last, each its own layer
    vec2 K=peak(i);float d=abs(q.x-K.x);
    float H=K.y-d*.66+d*d*.25+jag*smoothstep(0.,.06,d);
    if(d>.42||q.y>H+px*2.)continue;
    float dn=K.y-q.y;
    float rl=K.x+dn*.2+(n2(vec2(q.y*24.,K.x*9.))-.5)*.09*smoothstep(0.,.05,dn);
    float side=q.x-rl;
    float lit=smoothstep(-.003,.004,side);
    float det=fbm(vec2(side*15.-sign(side)*q.y*13.,q.y*11.+K.x*5.));
    float cr=smoothstep(.44,.6,det);
    vec3 rock=mix(mix(cLand,cMid,.1+.16*cr),mix(cLand,cMid,.42+.4*cr),lit);
    float reach=i==0?.125:.075;
    float sn=smoothstep(0.,.018,(reach+(det-.5)*.26-.35*max(-side,0.))-dn*(lit>.5?.9:1.5));
    vec3 snow=mix(mix(cMid,vec3(1.),.35),mix(vec3(1.),cSun,.22),lit);
    snow=mix(snow,mix(cMid,vec3(.8,.88,1.),.35),uNight*.85);
    rock=mix(rock,snow,sn);
    rock+=cSun*sun*.5*exp(-abs(q.y-H)*70.)*exp(-sd*4.);
    rock=mix(rock,cMist,(i==0?0.:.2)+.72*smoothstep(-.02,-.2,q.y));
    col=mix(col,rock,smoothstep(px*1.5,-px*1.5,q.y-H));
  }

  // drifting mist
  float mi=fbm(vec2(p.x*2.4-uTime*.018,p.y*9.));
  col=mix(col,cMist,.75*smoothstep(.3,.75,mi)*smoothstep(-.24,-.15,p.y)*smoothstep(-.02,-.13,p.y));

  // wooded hill
  q=p+m*.035;
  float hy=-.165+.035*sin(q.x*3.1+2.2)+.02*sin(q.x*7.3)+trees(q.x,.62,.013);
  vec3 hc=mix(cLand,cMid,.2);hc=mix(hc,cMist,.4*smoothstep(-.13,-.26,q.y));
  col=mix(col,hc,smoothstep(px*1.2,-px*1.2,q.y-hy));

  // near ground and the gold road
  q=p+m*.055;
  float top=-.215+.018*sin(q.x*2.6-.4);
  float edge=top+trees(q.x+4.,smoothstep(.22,.5,abs(q.x-.12))*.6,.024);
  float inG=smoothstep(px*1.2,-px*1.2,q.y-edge);
  float t=max((top-q.y)/.285,0.);
  float pt=pow(t+.0001,.6);
  vec3 g=mix(mix(cLand,cMid,.16),cLand*.72,smoothstep(0.,1.1,t));
  g=mix(g,g*1.35+cMid*.05,.7*smoothstep(.42,.7,fbm(vec2(q.x*3./(t+.35),pt*7.))));
  float a=5.*pt-.6,c=.05+.23*cos(a);
  float dc=.23*sin(a)*3./.285*pow(t+.02,-.4);
  float d=abs(q.x-c)/sqrt(1.+dc*dc*.55);
  float w=.0035+.082*pow(t,1.35);
  vec3 gold=mix(vec3(.72,.5,.19),vec3(.97,.8,.46),smoothstep(0.,.75,t));
  gold=mix(gold,gold*vec3(1.,.9,.8)+cSun*.12,.5*sun);
  float flow=pow(.5+.5*sin(pt*24.+uTime*1.1),7.);
  gold+=vec3(1.,.82,.5)*flow*.2;
  gold*=1.-.24*smoothstep(.55,1.,d/w)-.1*n2(vec2(q.x*50.,pt*80.));
  gold*=mix(1.,.84,uNight);
  g+=vec3(.9,.62,.25)*(.13+.16*uNight)*exp(-max(d-w,0.)*26./(t+.3));
  if(q.y<top)g=mix(g,gold,smoothstep(px*1.4,-px*1.4,d-w));
  col=mix(col,g,inG);

  // a house beside the road, lights on
  vec2 b=q-vec2(.395,top-.012);
  float wall=step(abs(b.x),.021)*step(0.,b.y)*step(b.y,.021);
  float roof=step(b.y,.038-abs(b.x)*.72)*step(.0195,b.y);
  float ch=step(abs(b.x-.012),.0028)*step(.02,b.y)*step(b.y,.041);
  col=mix(col,cLand*.6,max(wall,max(roof,ch)));
  float win=step(abs(abs(b.x)-.0095),.0042)*step(abs(b.y-.0105),.0048);
  col=mix(col,vec3(1.,.8,.42),win);
  col+=vec3(1.,.62,.22)*(.12+.4*uNight)*exp(-length(b-vec2(0.,.01))*24.);

  // motes of light lifting off the road
  for(int i=0;i<16;i++){
    float fi=float(i),s=h1(fi+3.),u=fract(uTime*(.018+.02*s)+h1(fi*2.7));
    vec2 o=vec2((h1(fi*5.3)-.5)*1.5+.05*sin(uTime*.4+fi*2.),-.46+u*.62)+m*(.03+.05*s);
    float r=length(p-o);
    col+=vec3(1.,.78,.42)*sin(u*3.14159)*(.0000075+.000012*s)/(r*r+.000028)*(.55+.45*sin(uTime*(1.+s)+fi));
  }

  // quiet, darker sky where the headline sits
  vec2 uv=gl_FragCoord.xy/vec2(uH);
  col=mix(col,cTop*.55,uShade*smoothstep(1.15,.35,uv.x)*smoothstep(-.1,.25,uv.y));
  col+=(h2(gl_FragCoord.xy+fract(uTime))-.5)/110.;
  gl_FragColor=vec4(col,1.);
}`;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const P = (top, mid, hor, sun, land, mist, sunY, night) =>
  ({ cTop: hex(top), cMid: hex(mid), cHor: hex(hor), cSun: hex(sun), cLand: hex(land), cMist: hex(mist), sunY, night });

export const LIGHT = {
  dawn:   P('#07224a', '#3f78a8', '#ffc878', '#ffcf70', '#0a2c55', '#f2bd8e', .125, 0),
  day:    P('#1f78b8', '#7dbde3', '#fff1cd', '#ffcb52', '#0a4270', '#d9edf7', .17, 0),
  golden: P('#2a5f92', '#d99a5e', '#ffe09a', '#ffd067', '#3a3a55', '#ffcf8c', .06, 0),
  dusk:   P('#1b2658', '#a45f7c', '#ff9d63', '#ff9a52', '#1c2047', '#d98a83', .0, 0),
  night:  P('#061a35', '#12396b', '#2c6399', '#ffe9b8', '#041328', '#1f4f80', -.6, 1),
};
export function blend(a, b, t) {
  const o = {};
  for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t;
  return o;
}

export class Valley {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl');
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    for (const n of ['uC', 'uM', 'uS', 'uTime', 'uSunY', 'uNight', 'uShade', 'uH', 'cTop', 'cMid', 'cHor', 'cSun', 'cLand', 'cMist'])
      this.u[n] = gl.getUniformLocation(pr, n);
    this.q = Math.min(devicePixelRatio || 1, 1.25);
    this.slow = 0;
  }
  size(w, h, q = Math.min(this.q, Math.sqrt(2.1e6 / (w * h)))) {
    const W = Math.round(w * q), H = Math.round(h * q);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.w = w; this.h = h; this.k = q;
  }
  // cx, cy, unit are CSS pixels (y down): where the scene's centre sits and how tall it is
  draw({ light, cx, cy, unit, time = 0, mx = 0, my = 0, shade = 0, sunY = light.sunY }) {
    const { gl, u, k } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uC, cx * k, (this.h - cy) * k);
    gl.uniform1f(u.uS, unit * k); gl.uniform1f(u.uH, this.canvas.height);
    gl.uniform2f(u.uM, mx, my); gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uSunY, sunY); gl.uniform1f(u.uNight, light.night); gl.uniform1f(u.uShade, shade);
    for (const n of ['cTop', 'cMid', 'cHor', 'cSun', 'cLand', 'cMist']) gl.uniform3fv(u[n], light[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // drop resolution on slower machines instead of dropping frames
  pace(dt) {
    this.slow = dt > 24 && dt < 200 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 24 && this.q > .6) { this.q *= .78; this.slow = 0; }
  }
}
