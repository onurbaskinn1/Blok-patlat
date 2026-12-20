// ===== Çizim motoru: saf WebGL2, harici kütüphane yok =====
const E = {};
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
};
const M = {
  id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
  mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  trs(x,y,z,ry=0,s=1,rx=0,rz=0){let m=M.mul(M.mul(M.rotY(ry),M.rotX(rx)),M.rotZ(rz));for(let i=0;i<12;i++)m[i]*=s;m[12]=x;m[13]=y;m[14]=z;return m},
  tr:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
  scale:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
  rotX(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
  rotY(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
  rotZ(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
  persp(f,as,n,fr){const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]},
  ortho(w,n,f){return[1/w,0,0,0,0,1/w,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]},
  look(e,t,u=[0,1,0]){const z=V.norm(V.sub(e,t)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
  // a noktasından b noktasına uzanan silindir (yerel y ekseni 0..1)
  seg(a,b,w=1){const d=V.sub(b,a),y=V.norm(d),h=Math.abs(y[1])>.95?[1,0,0]:[0,1,0],x=V.norm(V.cross(h,y)),z=V.cross(x,y);return[x[0]*w,x[1]*w,x[2]*w,0,d[0],d[1],d[2],0,z[0]*w,z[1]*w,z[2]*w,0,a[0],a[1],a[2],1]},
  pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
  dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
  inv(m){const a=m,o=[];const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];let d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
    o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o}
};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- Ağ (mesh) kurucu ----------
class Geo{
  constructor(){this.v=[];this.i=[]} // pos3 nor3 uv2 col4 mat1
  get n(){return this.v.length/13}
  vert(p,n,u,c=[1,1,1],sw=0,m=0){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2],sw,m);return this.n-1}
  grid(P,uv,w,h,o){ // P: h satır x (w+1) nokta
    const N=P.map(()=>[0,0,0]),id=(y,x)=>y*(w+1)+x,b=this.n;
    for(let y=0;y<h-1;y++)for(let x=0;x<w;x++){const a=id(y,x),c=id(y,x+1),d=id(y+1,x),e=id(y+1,x+1);
      for(const[t,u,v]of[[a,d,c],[c,d,e]]){const n=V.cross(V.sub(P[u],P[t]),V.sub(P[v],P[t]));for(const k of[t,u,v]){N[k][0]+=n[0];N[k][1]+=n[1];N[k][2]+=n[2]}
        this.i.push(b+t,b+u,b+v)}}
    if(o.wrap)for(let y=0;y<h;y++){const s=V.add(N[id(y,0)],N[id(y,w)]);N[id(y,0)]=s;N[id(y,w)]=s}
    P.forEach((p,k)=>this.vert(p,V.norm(V.mul(N[k],-1)),uv[k],o.col||[1,1,1],o.sway?o.sway(p):0,o.mat||0));return this}
  // y ekseni boyunca halkalar: [y, rx, rz, ox, oz]
  loft(R,seg,o={}){const P=[],U=[];let L=0;const us=o.us||1,vs=o.vs||1;
    R.forEach((r,k)=>{if(k)L+=Math.hypot(r[0]-R[k-1][0],r[1]-R[k-1][1]);for(let s=0;s<=seg;s++){const a=s/seg*6.28318,w=o.wob?1+o.wob(a,k):1;P.push([Math.cos(a)*r[1]*w+(r[3]||0),r[0],Math.sin(a)*(r[2]??r[1])*w+(r[4]||0)]);U.push([s/seg*us,L*vs])}});
    return this.grid(P,U,seg,R.length,{...o,wrap:1})}
  tube(pts,rad,seg,o={}){const P=[],U=[];let L=0,pr=null;pts.forEach((p,k)=>{const d=V.norm(V.sub(pts[Math.min(k+1,pts.length-1)],pts[Math.max(k-1,0)]));let x=pr?V.norm(V.sub(pr,V.mul(d,V.dot(pr,d)))):V.norm(V.cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d));pr=x;const z=V.cross(x,d);if(k)L+=V.len(V.sub(p,pts[k-1]));
      for(let s=0;s<=seg;s++){const a=s/seg*6.28318,r=rad[k]*(o.wob?1+o.wob(a,k):1);P.push(V.add(p,V.add(V.mul(x,Math.cos(a)*r),V.mul(z,Math.sin(a)*r))));U.push([s/seg*(o.us||1),L*(o.vs||1)])}});
    return this.grid(P,U,seg,pts.length,{...o,wrap:1})}
  box(x,y,z,o={}){for(const[n,u,v]of[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]]){const b=this.n;for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,1,2].map(k=>(n[k]+u[k]*a+v[k]*c)*[x,y,z][k]/2);this.vert(p,n,[(a+1)/2*(o.us||1),(c+1)/2*(o.vs||1)],o.col,0,o.mat||0)}this.i.push(b,b+1,b+2,b,b+2,b+3)}return this}
  card(c,right,up,nor,layer,tint,sw,u0=0,u1=1){const b=this.n;for(const[a,d]of[[-1,-1],[1,-1],[1,1],[-1,1]])this.vert(V.add(c,V.add(V.mul(right,a),V.mul(up,d))),nor,[a<0?u0:u1,d<0?1:0],tint,sw,layer);this.i.push(b,b+1,b+2,b,b+2,b+3)}
  add(g,m,tint){const b=this.n,v=g.v;for(let k=0;k<v.length;k+=13){const p=M.pt(m,[v[k],v[k+1],v[k+2]]),n=V.norm(M.dir(m,[v[k+3],v[k+4],v[k+5]]));this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],v[k+6],v[k+7],v[k+8]*(tint?tint[0]:1),v[k+9]*(tint?tint[1]:1),v[k+10]*(tint?tint[2]:1),v[k+11],v[k+12])}for(const i of g.i)this.i.push(i+b);return this}
}

// ---------- Gölgelendirici parçaları ----------
const H=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
`;
const COMMON=`
uniform vec3 uCam,uSun,uSunC,uAmbS,uAmbG,uZen,uHor;uniform float uTime,uFogD,uNight,uShOn,uWet,uRain;
uniform mat4 uS0,uS1;uniform sampler2DShadow uSh0,uSh1;uniform vec4 uPL[4];uniform sampler2D uNoise,uMap;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-pow(1.-y,3.2));float s=max(dot(d,uSun),0.);
 c+=uSunC*(pow(s,6.)*.035+pow(s,48.)*.10)*(1.-uRain*.8);return c;}
uniform float uUW;
vec3 fog(vec3 c,vec3 P){if(uUW>.5){float d=length(P-uCam);float s=exp(-d*.075);vec3 wc=mix(uHor,uZen,clamp((P.y-uCam.y)/max(d,.5)*.5+.5,0.,1.));return mix(wc,c*exp(-d*vec3(.10,.02,.012)),s);}vec3 v=P-uCam;float d=length(v);vec3 r=v/max(d,.001);float hf=exp(-max(P.y,0.)*.004);
 float f=1.-exp(-d*uFogD*hf);return mix(c,skyCol(normalize(vec3(r.x,max(r.y,.0)*.4+.04,r.z))),clamp(f,0.,1.));}
float sh1(sampler2DShadow t,mat4 m,vec3 P,float b,float r,out float in_){vec4 q=m*vec4(P,1.);vec3 s=q.xyz*.5+.5;in_=1.-smoothstep(.86,.98,max(max(abs(q.x),abs(q.y)),abs(q.z)));
 if(in_<=0.)return 1.;s.z-=b;float a=0.;float rot=h12(gl_FragCoord.xy)*6.28;mat2 R=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
 a+=texture(t,vec3(s.xy+R*vec2(-.326,-.406)*r,s.z));a+=texture(t,vec3(s.xy+R*vec2(-.84,.07)*r,s.z));a+=texture(t,vec3(s.xy+R*vec2(-.2,.8)*r,s.z));
 a+=texture(t,vec3(s.xy+R*vec2(.96,-.19)*r,s.z));a+=texture(t,vec3(s.xy+R*vec2(.47,-.48)*r,s.z));a+=texture(t,vec3(s.xy+R*vec2(.52,.77)*r,s.z));return a/6.;}
float shadow(vec3 P,vec3 N){if(uShOn<.5)return 1.;float i0,i1;float a=sh1(uSh0,uS0,P+N*.05,.0007,.0007,i0);if(i0>=1.)return a;float b=sh1(uSh1,uS1,P+N*.25,.0012,.0016,i1);b=mix(1.,b,i1);return mix(b,a,i0);}
vec3 lit(vec3 al,vec3 N,vec3 P,float ro,float tr,float ao,float spec){
 vec3 Vw=normalize(uCam-P);float s=shadow(P,N);float nl=dot(N,uSun);
 float d=max(nl,0.);if(tr>0.)d=mix(d,clamp(nl*.5+.5,0.,1.),.55*tr);
 vec3 c=al*(uSunC*d*s+mix(uAmbG,uAmbS,N.y*.5+.5)*ao);
 if(tr>0.){float b=pow(max(dot(-Vw,uSun),0.),3.);c+=al*uSunC*s*b*tr*.7;}
 vec3 Hh=normalize(Vw+uSun);float a=ro*ro,nh=max(dot(N,Hh),0.),q=nh*nh*(a*a-1.)+1.;float D=a*a/(3.14*q*q+1e-5);float F=.04+.96*pow(1.-max(dot(Vw,Hh),0.),5.);
 c+=uSunC*s*max(nl,0.)*min(D*F*.25*spec,4.);
 c+=skyCol(reflect(-Vw,N))*spec*ao*.5*(.03+.5*pow(1.-max(dot(N,Vw),0.),5.))*(1.-ro*.8);
 for(int i=0;i<4;i++){if(uPL[i].w<=0.)continue;vec3 l=uPL[i].xyz-P;float dd=dot(l,l);float w=uPL[i].w/(1.+dd*.55)*smoothstep(260.,0.,dd);c+=al*vec3(1.,.42,.12)*w*(max(dot(N,normalize(l)),0.)*.8+.2);}
 return c;}
`;
const VIN=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in float aM;
layout(location=5)in vec4 r0;layout(location=6)in vec4 r1;layout(location=7)in vec4 r2;layout(location=8)in vec4 aT;
uniform mat4 uVP;uniform float uT,uWind;
vec3 wpos(){vec4 p=vec4(aP,1.);vec3 w=vec3(dot(r0,p),dot(r1,p),dot(r2,p));if(aC.a>0.){float t=uT*1.3+r0.w*.35+r2.w*.27;w.xz+=aC.a*uWind*(vec2(sin(t),cos(t*.8))*.10+vec2(sin(t*3.1+w.x*2.+w.y),cos(t*2.7+w.z*2.))*.035);w.y+=aC.a*uWind*sin(t*2.3+w.x*1.7)*.02;}return w;}
`;
const VS_OBJ=H+VIN+`out vec3 vP,vN,vO,vB;out vec2 vU;out vec4 vC;flat out float vM;out vec4 vT;
void main(){vB=aN;vP=wpos();vN=normalize(vec3(dot(r0.xyz,aN),dot(r1.xyz,aN),dot(r2.xyz,aN)));vU=aU;vC=aC;vM=aM;vT=aT;vO=aP*length(r0.xyz)+vec3(r0.w,0.,r2.w)*.37;gl_Position=uVP*vec4(vP,1.);}`;
const VS_SK=H+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aB;layout(location=4)in vec4 aW;uniform mat4 uVP,uBn[19];out vec3 vP,vN,vO,vB;out vec2 vU;out vec4 vC;flat out float vM;out vec4 vT;
void main(){mat4 m=uBn[int(aB.x)]*aW.x+uBn[int(aB.y)]*aW.y+uBn[int(aB.z)]*aW.z+uBn[int(aB.w)]*aW.w;vP=(m*vec4(aP,1.)).xyz;vN=normalize(mat3(m)*aN);vO=aP;vB=aN;vU=vec2(0.);vC=vec4(aC.rgb,0.);vM=aC.a;vT=vec4(1.,1.,1.,0.);gl_Position=uVP*vec4(vP,1.);}`;
const FS_OBJ=H+COMMON+`uniform float uSk;in vec3 vB;in vec3 vP,vN,vO;in vec2 vU;in vec4 vC;flat in float vM;in vec4 vT;out vec4 o;uniform sampler2DArray uTex,uNrm;uniform vec4 uTg;
void main(){vec3 N=normalize(vN);vec4 t;vec3 nm;float L=floor(vM+.5);bool fur=L>9.5;if(fur)L-=10.;
 if(vT.a<-.5&&fract((gl_FragCoord.x+gl_FragCoord.y)*.25)<.5)discard;
 if(L==4.&&uTg.w>.5){vec3 cp=vP-uCam,ax=uTg.xyz-uCam;float q=dot(cp,ax)/dot(ax,ax);if(q<.9){float r=length(cp-ax*q);if(smoothstep(.35,1.3,r)<.02+.96*h12(gl_FragCoord.xy))discard;}}
 if(uSk>.5){float k=fur?7.:L==7.?4.6:L==8.?3.5:L==4.?5.:1.6;vec3 b=pow(abs(normalize(vB)),vec3(6.));b/=b.x+b.y+b.z;vec3 q=vO*k;t=texture(uTex,vec3(q.zy,L))*b.x+texture(uTex,vec3(q.xz,L))*b.y+texture(uTex,vec3(q.xy,L))*b.z;t.rgb*=t.rgb;if(L==8.)t.rgb=mix(vec3(.78),t.rgb,.4);if(fur){t.rgb=vec3(.30+.48*t.a);}vec3 dx=dFdx(vP),dy=dFdy(vP);float ha=dFdx(t.a),hb=dFdy(t.a);vec3 r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);float am=(L==7.?.0022:L==8.?.0012:.005)/(1.+length(uCam-vP)*.5);N=normalize(abs(de)*N-sign(de)*(ha*r1+hb*r2)*am);t.rgb*=vC.rgb;}
 else if(L==2.){vec3 b=pow(abs(N),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vO*.55;t=texture(uTex,vec3(q.zy,L))*b.x+texture(uTex,vec3(q.xz,L))*b.y+texture(uTex,vec3(q.xy,L))*b.z;
  vec3 n1=texture(uNrm,vec3(q.zy,L)).xyz*2.-1.,n2=texture(uNrm,vec3(q.xz,L)).xyz*2.-1.,n3=texture(uNrm,vec3(q.xy,L)).xyz*2.-1.;N=normalize(N+vec3(0.,n1.y,n1.x)*b.x*.8+vec3(n2.x,0.,n2.y)*b.y*.8+vec3(n3.x,n3.y,0.)*b.z*.8);
  {vec3 q3=q*3.7;float a3=texture(uTex,vec3(q3.zy,L)).a*b.x+texture(uTex,vec3(q3.xz,L)).a*b.y+texture(uTex,vec3(q3.xy,L)).a*b.z;vec3 m1=texture(uNrm,vec3(q3.zy,L)).xyz*2.-1.,m2=texture(uNrm,vec3(q3.xz,L)).xyz*2.-1.,m3=texture(uNrm,vec3(q3.xy,L)).xyz*2.-1.;float nk=smoothstep(22.,4.,length(uCam-vP));N=normalize(N+(vec3(0.,m1.y,m1.x)*b.x+vec3(m2.x,0.,m2.y)*b.y+vec3(m3.x,m3.y,0.)*b.z)*.55*nk);t.a=mix(t.a,t.a*.55+a3*.45,nk);t.rgb*=mix(1.,.72+a3*.5,nk);}t.rgb*=t.rgb;t.rgb*=.70+.6*texture(uNoise,vO.xz*.21+vO.y*.13).g;float mo=smoothstep(.45,.85,N.y+texture(uNoise,vP.xz*.11).r*.7-.35)*vC.g;t.rgb=mix(t.rgb,vec3(.052,.068,.020)*(.35+1.1*t.a),mo*.70);float base=smoothstep(0.,.5,vP.y-textureLod(uMap,(vP.xz+256.5)/513.,0.).r);t.rgb*=mix(.45,1.,base);t.rgb*=vec3(vC.r*.74);}
 else{t=texture(uTex,vec3(vU,L));if(L==4.||L==6.||L==5.){float d2=texture(uTex,vec3(vU*3.1,L)).a;float nk=smoothstep(9.,1.5,length(uCam-vP));t.rgb*=mix(1.,.72+d2*.55,nk);t.a=mix(t.a,t.a*.6+d2*.4,nk);}t.rgb*=t.rgb;nm=texture(uNrm,vec3(vU,L)).xyz*2.-1.;vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 T=dx*uy.y-dy*ux.y,B=dy*ux.x-dx*uy.x;float m=max(dot(T,T),dot(B,B));if(m>1e-16){float im=inversesqrt(m);N=normalize(N+(T*im*nm.x+B*im*nm.y)*.9);}t.rgb*=vC.rgb;}
 if(!gl_FrontFacing)N=-N;
 vec3 al=t.rgb*vT.rgb;float ro=L==2.?.75:L==8.?.46:.85;ro=mix(ro,.35,uWet*.7);al*=1.-uWet*.3;
 vec3 c=lit(al,N,vP,ro,0.,mix(.45,1.,t.a),L==8.?.6:.7);if(vT.a>0.)c+=vT.rgb*vT.a*(.4+t.a);if(uSk>.5&&L==8.){float nl=dot(N,uSun);c+=al*vec3(1.,.32,.18)*uSunC*(smoothstep(-.45,.35,nl)-max(nl,0.))*.22;}if(uSk>.5&&(L==7.||L==5.)){float f=pow(1.-max(dot(N,normalize(uCam-vP)),0.),3.);c+=al*(uAmbS+uSunC*.12)*f*.9;}
 o=vec4(fog(c,vP),1.);}`;
const FS_LEAF=H+COMMON+`in vec3 vP,vN,vO;in vec2 vU;in vec4 vC;flat in float vM;in vec4 vT;out vec4 o;uniform sampler2DArray uLeaf;uniform float uA2C;uniform vec4 uTg;
void main(){vec4 t=texture(uLeaf,vec3(vU,vM));vec2 du=dFdx(vU*512.),dv=dFdy(vU*512.);float lod=max(0.,.5*log2(max(dot(du,du),dot(dv,dv))));
 vec3 fnn=normalize(cross(dFdx(vP),dFdy(vP)));float a=t.a*(1.+lod*.28)*smoothstep(.03,.22,abs(dot(fnn,normalize(uCam-vP))));{vec3 cp=vP-uCam;a*=smoothstep(.6,2.2,length(cp));if(uTg.w>.5){vec3 ax=uTg.xyz-uCam;float q=dot(cp,ax)/dot(ax,ax);if(q<.97){float r=length(cp-ax*q);a*=smoothstep(.5,1.,r/(1.9*max(q,.25)+.5));}}}if(uA2C>.5){a=clamp((a-.45)/max(fwidth(a),.0001)+.5,0.,1.);if(a<.05)discard;}else if(a<.45)discard;
 vec3 gn=dot(fnn,vN)<0.?-fnn:fnn;vec3 N=normalize(vN+gn*.45+(t.rgb-.35)*.25);float lu=dot(t.rgb,vec3(.33));vec3 al=t.rgb*vC.rgb*vT.rgb*(.72+lu*.5);vec3 c=lit(al,N,vP,.7,1.,vC.a*.0+clamp(.55+N.y*.35,.35,1.),.35);c+=al*uSunC*vec3(.15,.13,.12);o=vec4(fog(c,vP),a);}`;
const VS_SH=H+VIN+`out vec2 vU;flat out float vM;void main(){vU=aU;vM=aM;gl_Position=uVP*vec4(wpos(),1.);}`;
const VS_SKS=H+`layout(location=0)in vec3 aP;layout(location=3)in vec4 aB;layout(location=4)in vec4 aW;uniform mat4 uVP,uBn[19];out vec2 vU;flat out float vM;void main(){vU=vec2(0.);vM=0.;mat4 m=uBn[int(aB.x)]*aW.x+uBn[int(aB.y)]*aW.y+uBn[int(aB.z)]*aW.z+uBn[int(aB.w)]*aW.w;gl_Position=uVP*m*vec4(aP,1.);}`;
const FS_SH=H+`in vec2 vU;flat in float vM;uniform sampler2DArray uLeaf;uniform float uCut;void main(){if(uCut>.5&&texture(uLeaf,vec3(vU,vM)).a<.35)discard;}`;
const VS_TER=H+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`;
const FS_TER=H+COMMON+`in vec3 vP,vN;out vec4 o;uniform sampler2DArray uTex,uNrm;uniform sampler2D uMask;uniform float uFar;
vec4 tx(float l,vec2 u){vec4 t=texture(uTex,vec3(u,l));t.rgb*=t.rgb;return t;}
void main(){vec3 N=normalize(vN);vec2 u=vP.xz;vec3 n0=texture(uNoise,u*.013).rgb,n1=texture(uNoise,u*.09).rgb;vec3 c;float ao=1.,ro=.9,sp=.4;
 if(uFar>.5){float n=texture(uNoise,u*.0011).r,m=texture(uNoise,u*.009).r,k=texture(uNoise,u*.04).g;vec3 fo=mix(vec3(.030,.052,.022),vec3(.085,.105,.045),smoothstep(.35,.7,m))*(.5+k);
  fo=mix(fo,vec3(.22,.20,.17)*(.6+k*.6),smoothstep(.42,.65,1.-N.y)*.5);float alpine=smoothstep(150.,250.,vP.y);vec3 ash=mix(vec3(.10,.095,.11),vec3(.16,.14,.15),m);fo=mix(fo,ash,alpine);
  float sn=smoothstep(395.,470.,vP.y+(n-.5)*260.+(m-.5)*170.+(N.y-.8)*160.);fo=mix(fo,vec3(.86,.89,.95),sn);float tr=texture(uNoise,u*.11).b,tr2=texture(uNoise,u*.27).r;fo*=mix(.45+1.1*tr*.7+.5*tr2,1.,max(alpine,sn));N=normalize(N+vec3(m-.5+(tr-.5)*.9*(1.-alpine),0.,k-.5+(tr2-.5)*.9*(1.-alpine))*.6);c=lit(fo,N,vP,.9,0.,1.,.1);o=vec4(fog(c,vP),1.);return;}
 vec4 mk=texture(uMask,(u+256.5)/513.);float dist=length(vP-uCam);float far=smoothstep(14.,50.,dist);
 vec4 g=mix(tx(0.,u*.42),tx(0.,u*.11+.3),.35+far*.3);vec4 d=tx(3.,u*.36),s=tx(1.,u*.4);vec3 b=pow(abs(N),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vP*.16;vec4 r=tx(2.,q.zy)*b.x+tx(2.,q.xz)*b.y+tx(2.,q.xy)*b.z;vec4 r2=tx(2.,vP.xz*.5);vec3 q2=vP*.47;r.rgb*=.5+1.*(texture(uTex,vec3(q2.zy,2.)).a*b.x+texture(uTex,vec3(q2.xz,2.)).a*b.y+texture(uTex,vec3(q2.xy,2.)).a*b.z);
 vec3 gc=g.rgb*mix(vec3(.46,.60,.42),vec3(.70,.70,.50),smoothstep(.3,.78,n0.r));gc*=.62+.5*n1.g;
 float nr=smoothstep(16.,2.5,dist);if(nr>.0){vec4 g2=texture(uTex,vec3(u*1.9,0.)),d2=texture(uTex,vec3(u*1.7,3.)),s2=texture(uTex,vec3(u*2.1,1.));g.rgb*=mix(1.,.55+g2.a*.95,nr);d.rgb*=mix(1.,.55+d2.a*1.0,nr);s.rgb*=mix(1.,.6+s2.a*.8,nr);d.a=mix(d.a,d.a*.6+d2.a*.4,nr);}r.rgb*=.80+.40*texture(uTex,vec3(vP.xz*.9+vP.y*.7,2.)).a;
 float wd=mk.r*1.35+(d.a-.5)*.5+(n1.r-.5)*.8;float kd=smoothstep(.34,.62,wd);kd=max(kd,smoothstep(.63,.78,n1.b*.6+n0.g*.5+(d.a-.5)*.2)*.45);
 float ws=smoothstep(2.3,1.15,vP.y+(n1.r-.5)*1.6+(g.a-.5)*.5);float st=1.-N.y;float wr=smoothstep(.20,.34,st+(r.a-.5)*.16+(n1.g-.5)*.10);
 vec3 al=mix(gc,d.rgb,kd);al=mix(al,s.rgb,ws*(1.-mk.a));al=mix(al,mix(r.rgb*vec3(.47,.46,.45)*(.75+.5*n0.b),gc*.62,smoothstep(.52,.66,n1.r*.6+n0.g*.35+N.y*.30-.22+(r.a-.5)*.25)*.75),wr);al=mix(al,d.rgb*.62+r2.rgb*.12,mk.a*(1.-wr)*.85);
 if(mk.g>.02){vec2 pc=u*13.;vec2 ic=floor(pc);float hp=h12(ic);vec2 jf=fract(pc)-.5-(vec2(h12(ic+7.),h12(ic+13.))-.5)*.6;float ra=hp*6.28;jf=mat2(cos(ra),sin(ra),-sin(ra),cos(ra))*jf;float pe=step(1.-mk.g*.55,hp)*smoothstep(.30,.22,length(jf*vec2(1.,1.5)));al=mix(al,vec3(.70,.43,.49)*(.8+.3*h12(ic+3.)),pe*smoothstep(34.,9.,dist));al=mix(al,vec3(.42,.26,.27),mk.g*.30*smoothstep(9.,34.,dist));}
 float wet=max(smoothstep(.75,.15,vP.y),mk.a*.6);al*=1.-wet*.45;ro=mix(.92,.35,wet*(1.-wr*.5));sp=mix(.35,.9,wet);
 vec3 nm=mix(texture(uNrm,vec3(u*.42,0.)).xyz,texture(uNrm,vec3(u*.36,3.)).xyz,kd);nm=mix(nm,texture(uNrm,vec3(u*.4,1.)).xyz,ws);nm=mix(nm,texture(uNrm,vec3(b.x>.5?q.zy:b.y>.5?q.xz:q.xy,2.)).xyz,wr);nm=nm*2.-1.;
 N=normalize(N+vec3(nm.x,0.,nm.y)*mix(.9,.35,far));ao=mix(1.,.55,mk.b)*mix(.6,1.,mix(g.a,r.a,wr));
 ro=mix(ro,.4,uWet*.6);al*=1.-uWet*.28;c=lit(al,N,vP,ro,0.,ao,sp);if(vP.y<-.05){vec2 q=vP.xz*.16;float c1=texture(uNoise,q+uTime*.011).r,c2=texture(uNoise,q*1.31-uTime*.014).g;float ca=pow(clamp(1.-abs(c1-c2)*5.5,0.,1.),4.);c+=al*uSunC*ca*1.1*smoothstep(-.05,-.5,vP.y)*exp(vP.y*.22)*max(uSun.y,0.);}o=vec4(fog(c,vP),1.);}`;
const VS_GR=H+`layout(location=0)in vec4 aB;uniform mat4 uVP;uniform vec3 uC,uFoot;uniform float uT,uWind,uSp,uR,uSd,uR0;uniform vec4 uPlt[10];uniform int uN;uniform sampler2D uMap,uMask,uNoise;out vec3 vP,vN,vK;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ivec2 c=ivec2(gl_InstanceID%uN,gl_InstanceID/uN)-uN/2;vec2 cell=floor(uC.xz/uSp)+vec2(c);float a=h12(cell+uSd),b=h12(cell+71.3+uSd),e=h12(cell+19.7+uSd);vec2 p=(cell+vec2(a,b))*uSp;
 vec2 uv=(p+256.5)/513.;float h=textureLod(uMap,uv,0.).r,den=textureLod(uMap,uv,0.).g;vec4 mk=textureLod(uMask,uv,0.);vec3 n=textureLod(uNoise,p*.013,0.).rgb,n1=textureLod(uNoise,p*.09,0.).rgb;
 float d=length(p-uC.xz);float k=den*(1.-smoothstep(uR*.6,uR,d))*smoothstep(.75,.35,mk.r*1.2+(n1.r-.5)*.8);for(int i=0;i<10;i++)if(uPlt[i].z>0.)k*=smoothstep(uPlt[i].z,uPlt[i].z+.12,length(p-uPlt[i].xy));k*=step(e,.25+k);float tall=smoothstep(.55,.8,n1.g+(e-.5)*.4);k*=uR0>0.?smoothstep(uR0*.7,uR0,d)*.35+.65:1.;float H=(.085+.095*b+.24*tall*a)*k;
 if(k<.05){gl_Position=vec4(0.,0.,-9.,1.);return;}
 float bl=aB.w,an=a*6.28+bl*2.4,r=(.03+.15*fract(bl*.618+b))*(1.+tall*.3);vec2 o=vec2(cos(an),sin(an))*r;vec2 sd=vec2(-sin(an+1.),cos(an+1.));float t=aB.y;float ln=(.25+.6*fract(bl*.37+a))*H;
 vec2 w=vec2(sin(uT*1.5+p.x*.5+p.y*.3),cos(uT*1.2+p.y*.45))*.06+vec2(sin(uT*4.+p.x*3.+bl))*.018;vec2 q=p+o+sd*aB.x*(.012+.008*tall)*(1.+d*.05)+(normalize(o)*ln+w*uWind*H*4.)*t*t;
 vec2 ft=p-uFoot.xz;float fd=length(ft);q+=ft/max(fd,.01)*smoothstep(.5,.1,fd)*.20*t;float y=h+H*t*(.75+.35*fract(bl*.71+a));vP=vec3(q.x,y-.015,q.y);vN=normalize(vec3(o.x*2.+sd.x*aB.x*.35,1.1,o.y*2.+sd.y*aB.x*.35));
 vec3 col=mix(vec3(.040,.053,.019),vec3(.086,.088,.038),smoothstep(.3,.72,n.r)*.7+.3*fract(bl*.43+e));col=mix(col,vec3(.17,.15,.075),step(.86,fract(bl*.83+b))*.75);vK=col*(.38+.95*t)*(.8+.4*n1.g);gl_Position=uVP*vec4(vP,1.);}`;
const FS_GR=H+COMMON+`in vec3 vP,vN,vK;out vec4 o;void main(){o=vec4(fog(lit(vK,normalize(vN),vP,.65,.8,.9,.25),vP),1.);}`;
const VS_WA=H+`invariant gl_Position;layout(location=0)in vec3 aP;layout(location=1)in vec4 aF;uniform mat4 uVP;uniform float uT;out vec3 vP;out vec4 vF;void main(){vec3 p=aP;if(aF.w<.5)p.y+=(sin(p.x*.11+uT*.9)+sin(p.z*.13-uT*.7+p.x*.05))*.045;vP=p;vF=aF;gl_Position=uVP*vec4(p,1.);}`;
const FS_WA=H+COMMON+`in vec3 vP;in vec4 vF;out vec4 o;uniform sampler2D uScn,uDpt;uniform mat4 uVP;uniform vec2 uRes,uNF;uniform int uSS;
float lz(vec2 u){float z=texture(uDpt,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
vec4 ssr(vec3 P,vec3 R){float t=.25,pt=0.;for(int i=0;i<uSS;i++){vec3 q=P+R*t;vec4 c=uVP*vec4(q,1.);if(c.w<.1)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=lz(u);if(d<c.w-.02&&d>c.w-(t-pt)*1.6-.4){float a=pt,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;c=uVP*vec4(P+R*m,1.);u=c.xy/c.w*.5+.5;if(lz(u)<c.w)b=m;else a=m;}vec2 e=min(u,1.-u);return vec4(min(texture(uScn,u).rgb,vec3(6.)),smoothstep(0.,.10,e.x)*smoothstep(0.,.12,e.y));}pt=t;t*=1.24;t+=.06;}return vec4(0.);}

void main(){vec2 m=(vP.xz+256.5)/513.;float g=-14.;if(all(greaterThan(m,vec2(.003)))&&all(lessThan(m,vec2(.997))))g=texture(uMap,m).r;float D=vP.y-g;bool riv=vF.w>.5;if(D<=.0)discard;if(uUW>.5){vec3 V0=normalize(vP-uCam);float d0=length(vP-uCam);vec3 a=texture(uNoise,vP.xz*.05+uTime*.012).rgb,b=texture(uNoise,vP.xz*.17-uTime*.02).rgb;vec2 n=(a.rg-.5)*.7+(b.gb-.5)*.6;float w=smoothstep(.55,.82,V0.y+(n.x+n.y)*.35);vec3 up=skyCol(normalize(vec3(V0.x+n.x*.6,max(V0.y,.2),V0.z+n.y*.6)));vec3 c=mix(uHor*1.1+uSunC*vec3(.02,.06,.07)*pow(clamp(1.-abs(a.r-b.g)*3.,0.,1.),3.),uSunC*vec3(.35,.5,.5)+uZen,w);o=vec4(mix(uHor,c,exp(-d0*.07)),1.);return;}
 float dist=length(vP-uCam);vec3 N;float foam=0.;vec3 Vw=normalize(uCam-vP);
 if(riv){vec2 u=vec2(vF.x,vF.y);float sp=vF.z;float t=uTime;vec2 f=vec2(0.,-t*(.35+sp*.35));float fall=smoothstep(1.2,3.,sp);
  vec3 a=texture(uNoise,u*vec2(.16,.07)+f*.10).rgb,b=texture(uNoise,u*vec2(.33,.17)+f*.21+.37).rgb,c=texture(uNoise,u*vec2(.8,.42)+f*.44).rgb;vec2 n=(a.rg+b.gb+c.br*.8-1.4);float kn=1./(1.+dist*.05);N=normalize(vec3(n.x*.55*kn,1.,n.y*.55*kn));
  float st=texture(uNoise,u*vec2(.5,.16)+f*.11).r*.6+texture(uNoise,u*vec2(1.2,.42)+f*.28).g*.4;
  float turb=clamp((sp-.45)*.55+smoothstep(.55,.0,D)*.75+smoothstep(.55,.8,texture(uNoise,u*vec2(.13,.05)+f*.03).r)*.45,0.,1.);vec3 r1=1.-abs(2.*texture(uNoise,u*vec2(.62,.26)+f*.30+n*.03).rgb-1.),r2=1.-abs(2.*texture(uNoise,u*vec2(1.7,.75)+f*.62).rgb-1.);float rg=r1.r*r1.g*.6+r2.r*r2.b*.5+(st-.5)*.2;foam=smoothstep(1.02-turb*.55,1.22-turb*.45,rg)*.85;float gl=(r1.g*.5+r2.g*.5-.6);float fs=texture(uNoise,u*vec2(.5,.035)+vec2(0.,-t*.42)).r*.55+texture(uNoise,u*vec2(1.7,.06)+vec2(.3,-t*.6)).g*.5;N=normalize(N+vec3(gl*.35*kn,0.,0.));foam=mix(foam,(.12+.88*smoothstep(.22,.82,fs+(c.r-.5)*.35))*smoothstep(0.,.5,1.-abs(u.x)/3.6+(fs-.5)*.9),fall);D=mix(D,max(D,.6)*smoothstep(0.,.3,1.-abs(u.x)/3.6+(fs-.5)*.9),fall);}
 else{vec2 u=vP.xz;float t=uTime;vec3 a=texture(uNoise,u*.021+vec2(t*.008,t*.005)).rgb,b=texture(uNoise,u*.063-vec2(t*.013,-t*.010)).rgb,c=texture(uNoise,u*.21+vec2(-t*.03,t*.022)).rgb,e=texture(uNoise,u*.0035+t*.0007).rgb;float k=1./(1.+dist*.010);vec2 n=(a.rg-.5)*.55+(b.gb-.5)*.7*k+(c.rb-.5)*.6*k;N=normalize(vec3(n.x*.75,1.,n.y*.75));
  float sw=sin(D*2.6+uTime*.75+(a.r-.5)*5.);float lace=texture(uNoise,u*.16+vec2(t*.01,0.)).g*.55+texture(uNoise,u*.47).r*.45;foam=smoothstep(1.7,.0,D)*smoothstep(.35,1.,sw)*smoothstep(.38,.6,lace);foam=max(foam,smoothstep(.28,.02,D)*smoothstep(.3,.55,lace));foam=max(foam,smoothstep(.72,.95,a.r*.6+b.g*.5)*smoothstep(.45,.7,lace)*.4);}
 float s=shadow(vP,vec3(0.,1.,0.));vec3 tint=riv?mix(vec3(.040,.066,.056),vec3(.010,.030,.036),smoothstep(.1,1.1,D)):mix(vec3(.030,.115,.115),vec3(.005,.026,.044),smoothstep(.4,6.,D));
 vec3 body=tint*(uSunC*(.25+.5*max(uSun.y,0.))*mix(.4,1.,s)+uAmbS*1.1);float fr=.02+.98*pow(1.-max(dot(N,Vw),0.),5.);vec3 R=reflect(-Vw,N);R.y=abs(R.y);vec3 rf=skyCol(R);vec3 Rs=reflect(-Vw,normalize(mix(vec3(0.,1.,0.),N,riv?.45:.30)));Rs.y=abs(Rs.y);vec4 sr=uSS>0&&dist<260.?ssr(vP,Rs):vec4(0.);rf=mix(rf,sr.rgb,sr.a);
 vec3 hh=normalize(Vw+uSun);float spc=pow(max(dot(N,hh),0.),420.)*9.*s;
 vec2 sc=gl_FragCoord.xy/uRes;vec2 of=N.xz*clamp(D,0.,1.2)*.10/(1.+dist*.12);vec2 su=clamp(sc+of,.002,.998);if(lz(su)<lz(sc)*.0+1./gl_FragCoord.w-.05)su=sc;vec3 rr=texture(uScn,su).rgb;
 float pa=D/max(Vw.y,.22);vec3 tr=exp(-pa*(riv?vec3(1.15,.52,.48):vec3(.75,.20,.15)));if(dist>1400.)tr=vec3(0.);
 vec3 c=fog(body*(1.-tr)+vec3(0.),vP)*(1.-fr)+rr*tr*(1.-fr)+fog(rf,vP)*fr;c+=uSunC*spc*(1.-uNight*.5);
 for(int i=0;i<4;i++){if(uPL[i].w<=0.)continue;vec3 l=uPL[i].xyz-vP;c+=vec3(1.,.42,.12)*uPL[i].w*pow(max(dot(N,normalize(Vw+normalize(l))),0.),60.)*.6/(1.+dot(l,l)*.05);}
 vec3 fc=(riv&&vF.z>2.?.30+.62*foam*foam:1.)*(uSunC*.30*mix(.35,1.,s)*max(uSun.y+.25,0.)+uAmbS*.8)*vec3(.9,.95,.97);c=mix(c,fog(fc,vP),foam*smoothstep(0.,.05,D));o=vec4(c,1.);}`;
const FS_WZ=H+`in vec3 vP;uniform sampler2D uMap;void main(){vec2 m=(vP.xz+256.5)/513.;if(all(greaterThan(m,vec2(.003)))&&all(lessThan(m,vec2(.997)))&&texture(uMap,m).r>=vP.y)discard;}`;
const VS_FS=H+`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,uZ,1.);}`.replace('out vec2 vU;','out vec2 vU;uniform float uZ;');
const FS_SKY=H+COMMON+`in vec2 vU;out vec4 o;uniform mat4 uIVP;
void main(){vec4 a=uIVP*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);if(uUW>.5){o=vec4(mix(uHor,uZen,clamp(d.y*.5+.5,0.,1.)),1.);return;}vec3 c=skyCol(d);float s=max(dot(d,uSun),0.);c+=uSunC*smoothstep(.99965,.9998,s)*(uNight>.5?1.8:9.)*(1.-uRain);
 if(uNight>.02&&d.y>0.){vec2 q=d.xz/(d.y+.35)*70.;vec2 i=floor(q);float h=h12(i);float st=step(.965,h)*smoothstep(.32,.0,length(fract(q)-.5-(vec2(h12(i+3.),h12(i+9.))-.5)*.5));c+=vec3(.8,.9,1.)*st*uNight*(.35+.5*h12(i+5.))*(.7+.3*sin(uTime*2.+h*90.))*smoothstep(0.,.25,d.y)*.8;}
 if(d.y>.005){vec2 p=d.xz/(d.y+.16);vec2 w=vec2(uTime*.0012,uTime*.0005);float n=texture(uNoise,p*.085+w).r*.58+texture(uNoise,p*.22+w*1.6).g*.27+texture(uNoise,p*.6+w*2.2).b*.15;vec2 l=uSun.xz*.028;float n2=texture(uNoise,(p+l*3.)*.085+w).r*.58+texture(uNoise,(p+l*3.)*.22+w*1.6).g*.27+texture(uNoise,p*.6+w*2.2).b*.15;
  float cv=smoothstep(.505-uRain*.28,.68-uRain*.2,n);float sh=clamp(.62+(n-n2)*5.-(n-.5)*.9,0.15,1.);vec3 cc=uSunC*.30*sh*(1.-uRain*.55)+uAmbS*1.0*(1.-uRain*.35)+uHor*.18;cc+=uSunC*pow(s,10.)*.25*(1.-cv);c=mix(c,cc,cv*smoothstep(.01,.13,d.y)*.93);}
 o=vec4(c,1.);}`;
const VS_PT=H+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;layout(location=3)in vec4 aK;uniform mat4 uVP;uniform vec3 uRt,uUp;out vec2 vU;out vec4 vC;out vec3 vP;flat out float vK;
void main(){vU=aQ;vC=aC;vK=aK.x;float c=cos(aK.y),s=sin(aK.y);vec2 q=mat2(c,s,-s,c)*aQ;vec3 r=uRt,u=uUp;if(aK.x>3.5&&aK.x<4.5){u=vec3(0.,1.,0.);q=aQ*vec2(.018,1.);}if(aK.x>2.5&&aK.x<3.5)q.x*=.35+.65*abs(sin(aK.z));vP=aP.xyz+(r*q.x+u*q.y)*aP.w;gl_Position=uVP*vec4(vP,1.);}`;
const FS_PT=H+COMMON+`in vec2 vU;in vec4 vC;in vec3 vP;flat in float vK;out vec4 o;
void main(){float r=length(vU);vec3 c=vC.rgb;float a=vC.a;vec3 l=uSunC*.28+uAmbS*.8;
 if(vK<.5){float n=texture(uNoise,vU*.16+vC.rg*3.+vec2(0.,-uTime*.9)).r;float y=vU.y*.5+.5;float w=mix(.75,.12,y);a*=smoothstep(w,w*.25,abs(vU.x)+(n-.5)*.9*y)*smoothstep(1.,.55,y+(n-.5)*.5)*smoothstep(0.,.12,y);c=mix(vec3(5.,1.15,.12),vec3(7.,3.6,.8),smoothstep(.6,0.,abs(vU.x)*2.+y*.7))*vC.r;o=vec4(c*a,a*.25);return;}
 if(vK<1.5){float n=texture(uNoise,vU*.14+vC.b*7.+uTime*.015).r;a*=smoothstep(1.,.1,r+(n-.5)*1.2);c*=l;vec3 f=fog(c,vP);o=vec4(f*a,a);return;}
 if(vK<2.5){a*=smoothstep(1.,0.,r);o=vec4(c*a,0.);return;}
 if(vK<3.5){float w=sqrt(max(0.,1.-vU.y*vU.y))*.62*(1.-.25*vU.y);if(abs(vU.x)>w||(vU.y>.75&&abs(vU.x)<(vU.y-.75)*.9))discard;c*=l*(.8+.35*vU.y);o=vec4(fog(c,vP),1.)*a;return;}
 if(vK<4.5){a*=smoothstep(1.,.2,abs(vU.y))*smoothstep(1.,.3,abs(vU.x));o=vec4(c*l*a,a);return;}
 a*=smoothstep(1.,.65,r)*smoothstep(.35,.8,r);o=vec4(c*l*a,a*.7);}`;
// Doku üretimi
const FS_GEN=H+`in vec2 vU;out vec4 o;uniform float uL;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 u,vec2 P,int n,float s){float a=.5,r=0.,w=0.;for(int i=0;i<n;i++){r+=a*vn(u*P+s,P);w+=a;a*=.54;P*=2.;s+=17.;}return r/w;}
vec2 wor(vec2 u,vec2 P,float s){vec2 p=u*P,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P)+s;vec2 d=g+vec2(h1(c),h1(c+31.7))-f;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(vec2(a,b));}
void main(){vec2 u=vU;vec3 c=vec3(.2);float h=.5;
 if(uL<-1.5){o=vec4(fb(u,vec2(4.),7,0.),fb(u,vec2(5.),7,50.),fb(u,vec2(6.),7,90.),1.);o.rgb=clamp((o.rgb-.5)*1.5+.5,0.,1.);return;}
 float f1=fb(u,vec2(6.),6,1.),f2=fb(u,vec2(24.),5,7.),f3=fb(u,vec2(90.),3,3.);
 if(uL<.5){float bl=fb(u,vec2(60.,160.),3,5.)*.5+fb(u.yx,vec2(70.,170.),3,9.)*.5;vec2 w=wor(u,vec2(38.),2.);h=clamp(bl*1.2-.1+(f2-.5)*.6,0.,1.);c=mix(vec3(.045,.052,.018),vec3(.135,.135,.052),smoothstep(.3,.72,h));c=mix(c,vec3(.20,.165,.085),smoothstep(.55,.75,f1)*.5*h);c*=.75+.5*smoothstep(0.,.5,w.x);}
 else if(uL<1.5){h=f3*.5+.25+.3*(f1-.5)+.15*sin((u.y*9.+f1*1.6)*6.283);c=mix(vec3(.25,.195,.125),vec3(.43,.35,.245),h)*(.8+.4*f3);vec2 w=wor(u,vec2(40.),1.);float sg=smoothstep(.13,.05,w.x+(f3-.5)*.12);c=mix(c,mix(vec3(.60,.54,.45),vec3(.27,.22,.18),step(.5,h1(floor(u*40.)))),sg*.55);h+=sg*.12;}
 else if(uL<2.5){vec2 w=wor(u+(f2-.5)*.05,vec2(5.),4.),w2=wor(u+(f2-.5)*.03,vec2(13.),8.);float cr=smoothstep(0.,.07,w.y-w.x),cr2=smoothstep(0.,.10,w2.y-w2.x);h=clamp((.35*f1+.4*f2+.3*f3)*mix(.45,1.,cr)*mix(.78,1.,cr2)+.1,0.,1.);c=mix(vec3(.085,.082,.080),vec3(.31,.30,.285),h);c=mix(c,vec3(.25,.215,.16),smoothstep(.55,.7,f1)*.4);c=mix(c,vec3(.36,.37,.33),smoothstep(.64,.72,fb(u,vec2(14.),5,44.))*.55);}
 else if(uL<3.5){vec2 w=wor(u,vec2(30.),3.);vec2 w9=wor(u+(f2-.5)*.035,vec2(17.),9.);float sz=.10+.22*h1(floor(u*17.)+3.);float p=smoothstep(sz+.05,sz,w9.x)*.8+smoothstep(.2,.1,w.x)*.35;h=clamp(f2*.6+f3*.4+p*.3-.1,0.,1.);c=mix(vec3(.070,.052,.034),vec3(.185,.140,.092),h);c=mix(c,vec3(.17,.155,.135),p*.45);}
 else if(uL<4.5){float r=fb(u+vec2((f1-.5)*.08,0.),vec2(14.,4.),5,2.);float k=abs(r-.5)*2.;vec2 w=wor(u+vec2((f2-.5)*.08,0.),vec2(9.,4.),6.);h=clamp(smoothstep(0.,.4,w.y-w.x)*.6+k*.3+f3*.3,0.,1.);c=mix(vec3(.075,.055,.044),vec3(.34,.265,.21),h);c=mix(c,vec3(.16,.17,.12),smoothstep(.6,.7,f1)*.35);}
 else if(uL<5.5){float s=fb(u,vec2(110.,5.),4,2.),s2=fb(u+vec2(.01*sin(u.y*6.28*3.),0.),vec2(50.,3.),4,8.);h=clamp(s*.75+s2*.5-.12,0.,1.);c=mix(vec3(.075,.052,.027),vec3(.40,.30,.16),h);c=mix(c,vec3(.17,.15,.12),smoothstep(.5,.75,f1)*.5);c*=.75+.5*smoothstep(0.,.25,fract(u.y*4.+s2*.3));}
 else if(uL<6.5){float s=fb(u+vec2((f1-.5)*.04,0.),vec2(30.,3.),5,2.);h=clamp(s*.8+f3*.25,0.,1.);c=mix(vec3(.10,.062,.034),vec3(.33,.225,.13),h);c*=mix(.5,1.,smoothstep(.28,.38,s));}
 else if(uL<7.5){vec2 q=u*90.;float a=abs(sin(q.x*3.1416)),b=abs(sin(q.y*3.1416));float k=mod(floor(q.x)+floor(q.y),2.);h=mix(a,b,k)*.7+f3*.3;c=vec3(.75)*(.6+.5*h)*(.75+.5*f1);}
 else if(uL<8.5){h=.5+(f3-.5)*.12;c=vec3(.8)*(.9+.2*f2);}
 else{vec2 q=u*vec2(22.,22.);float k=mod(floor(q.x)+floor(q.y),2.);vec2 f=fract(q)-.5;float a=k<.5?sqrt(max(0.,1.-f.x*f.x*3.6)):sqrt(max(0.,1.-f.y*f.y*3.6));float l=k<.5?vn(q*vec2(6.,1.),vec2(132.,22.)):vn(q*vec2(1.,6.),vec2(22.,132.));h=clamp(a*.8+(l-.5)*.3,0.,1.);c=mix(vec3(.09,.06,.03),vec3(.47,.35,.19),h)*(.75+.5*f1);}
 o=vec4(sqrt(clamp(c,0.,1.)),h);}`;
const FS_NRM=H+`in vec2 vU;out vec4 o;uniform sampler2DArray uTex;uniform float uL;void main(){vec2 e=vec2(1./512.,0.);float a=texture(uTex,vec3(vU-e,uL)).a,b=texture(uTex,vec3(vU+e,uL)).a,c=texture(uTex,vec3(vU-e.yx,uL)).a,d=texture(uTex,vec3(vU+e.yx,uL)).a;vec3 n=normalize(vec3((a-b)*2.2,(c-d)*2.2,1.));o=vec4(n*.5+.5,1.);}`;
const FS_AO=H+`in vec2 vU;out vec4 o;uniform sampler2D uD;uniform mat4 uIP,uP;uniform vec2 uPx;
vec3 vp(vec2 u){u=(floor(u/uPx)+.5)*uPx;float z=texture(uD,u).r;vec4 p=uIP*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec2 c0=(floor(vU/uPx)+.5)*uPx;vec3 p=vp(c0);if(-p.z>160.){o=vec4(1.);return;}vec3 r=vp(c0+vec2(uPx.x,0.))-p,l=p-vp(c0-vec2(uPx.x,0.)),t=vp(c0+vec2(0.,uPx.y))-p,b=p-vp(c0-vec2(0.,uPx.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b;vec3 n=normalize(cross(dx,dy));
 float a=0.;float R=.55+(-p.z)*.02;float sr=R*uP[1][1]*.5/(-p.z);float ph=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;float as=uPx.y/uPx.x;
 for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float g=ph+f*15.7;vec2 q=c0+vec2(cos(g)/as,sin(g))*f*sr;vec3 v=vp(q)-p;float d=length(v);a+=max(dot(n,v/max(d,.001))-.09,0.)*smoothstep(R*1.6,R*.3,d);}
 o=vec4(clamp(1.-a*.30,0.,1.));}`;
const FS_DN=H+`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;void main(){vec3 c=texture(uA,vU).rgb*4.;c+=texture(uA,vU+uPx*vec2(1,1)).rgb+texture(uA,vU+uPx*vec2(-1,1)).rgb+texture(uA,vU+uPx*vec2(1,-1)).rgb+texture(uA,vU-uPx).rgb;o=vec4(min(c/8.,vec3(40.)),1.);}`;
const FS_UP=H+`in vec2 vU;out vec4 o;uniform sampler2D uA,uB;uniform vec2 uPx;void main(){vec3 c=vec3(0.);c+=texture(uA,vU+uPx*vec2(1,0)).rgb+texture(uA,vU-uPx*vec2(1,0)).rgb+texture(uA,vU+uPx*vec2(0,1)).rgb+texture(uA,vU-uPx*vec2(0,1)).rgb;c=c*2.+texture(uA,vU+uPx*.7).rgb+texture(uA,vU-uPx*.7).rgb+texture(uA,vU+uPx*vec2(.7,-.7)).rgb+texture(uA,vU+uPx*vec2(-.7,.7)).rgb;o=vec4(mix(texture(uB,vU).rgb,c/12.,.62),1.);}`;
const FS_FIN=H+`in vec2 vU;out vec4 o;uniform sampler2D uA,uB,uC,uAO,uD;uniform vec2 uPx;uniform vec3 uSunS;uniform float uTime,uDof,uFocus,uFade,uAOn,uExp,uNight,uCine,uHurt;uniform vec2 uNF;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float lz(vec2 u){float z=texture(uD,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
void main(){vec3 c=texture(uA,vU).rgb;
 vec3 q=(texture(uA,vU+uPx*vec2(1,0)).rgb+texture(uA,vU-uPx*vec2(1,0)).rgb+texture(uA,vU+uPx*vec2(0,1)).rgb+texture(uA,vU-uPx*vec2(0,1)).rgb)*.25;vec3 cc=c/(1.+c),qq=q/(1.+q);cc=max(cc+(cc-qq)*.35,0.);c=cc/max(1.-cc,.02);
 float z=lz(vU);if(uAOn>.5){float a=0.;for(int i=0;i<4;i++)a+=texture(uAO,vU+uPx*2.*(vec2(i&1,i>>1)*2.-1.)).r;a*=.25;c*=mix(a,1.,smoothstep(40.,150.,z));}
 vec3 bl=texture(uB,vU).rgb;if(uDof>0.){float k=clamp(abs(z-uFocus)/uFocus*1.4-.25,0.,1.)*uDof;k*=z<uFocus?1.:.75;c=mix(c,texture(uC,vU).rgb,clamp(k*1.6,0.,1.));c=mix(c,bl,clamp(k-.6,0.,1.)*.5);}
 c=mix(c,bl,.075);
 if(uSunS.z>0.){vec2 d=(uSunS.xy-vU)/14.;vec2 u=vU;vec3 r=vec3(0.);for(int i=0;i<14;i++){u+=d;vec3 s=texture(uC,clamp(u,0.,1.)).rgb;r+=max(s-1.1,0.)*step(400.,lz(clamp(u,0.,1.)));}c+=min(r/14.,vec3(1.2))*.22*uSunS.z;}
 c*=uExp;c=aces(c*.85);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.92-uNight*.15);c=mix(c,c*c*(3.-2.*c),.34);c=mix(c,c*vec3(1.03,1.,.95)+vec3(.0,.004,.012)*(1.-l),.8);c+=vec3(-.01,.0,.03)*uNight*(1.-l);
 vec2 v=vU-.5;c*=1.-dot(v,v)*(.26+uCine*.5);c=mix(c,vec3(.35,.02,.0)*l*1.6,uHurt*smoothstep(.1,.6,dot(v,v)*1.6));float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.98,78.23)))*43758.5);c+=(g-.5)*(.010+uCine*.014);o=vec4(c*uFade,1.);}`;

const FS_AA=H+`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=textureLod(uA,vU,0.).rgb;float M=L(m),a=L(textureLod(uA,vU+uPx*vec2(-.5,-.5),0.).rgb),b=L(textureLod(uA,vU+uPx*vec2(.5,-.5),0.).rgb),c=L(textureLod(uA,vU+uPx*vec2(-.5,.5),0.).rgb),d=L(textureLod(uA,vU+uPx*vec2(.5,.5),0.).rgb);
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.035,hi*.10)){o=vec4(m,1.);return;}
 vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.0078),k=1./(min(abs(D.x),abs(D.y))+r);D=clamp(D*k,-8.,8.)*uPx;
 vec3 A=.5*(textureLod(uA,vU+D*(1./3.-.5),0.).rgb+textureLod(uA,vU+D*(2./3.-.5),0.).rgb),B=A*.5+.25*(textureLod(uA,vU-D*.5,0.).rgb+textureLod(uA,vU+D*.5,0.).rgb);float l=L(B);o=vec4(l<lo||l>hi?A:B,1.);}`;
// kenar yönünü izleyen büyütme (EASU yöntemi) + hafif keskinleştirme
const FS_UPS=H+`in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uSz;
vec3 T(ivec2 p){return texelFetch(uA,clamp(p,ivec2(0),ivec2(uSz)-1),0).rgb;}float L(vec3 c){return c.b*.5+c.r*.5+c.g;}
void S(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){float x=d-b,y=e-a;float lx=max(abs(d-c),abs(c-b)),ly=max(abs(e-c),abs(c-a));dir+=vec2(x,y)*w;lx=clamp(abs(x)/max(lx,1e-4),0.,1.);ly=clamp(abs(y)/max(ly,1e-4),0.,1.);len+=(lx*lx+ly*ly)*w;}
void P(inout vec3 C,inout float W,vec2 f,vec2 dir,vec2 l2,float lob,float clp,vec3 c){vec2 v=vec2(dot(f,dir),dot(f,vec2(-dir.y,dir.x)))*l2;float d=min(dot(v,v),clp),B=.4*d-1.,A=lob*d-1.;B*=B;A*=A;float w=(1.5625*B-.5625)*A;C+=c*w;W+=w;}
void main(){vec2 p=vU*uSz-.5,f=floor(p);p-=f;ivec2 i=ivec2(f);vec3 b=T(i+ivec2(0,-1)),c=T(i+ivec2(1,-1)),e=T(i+ivec2(-1,0)),F=T(i),g=T(i+ivec2(1,0)),h=T(i+ivec2(2,0)),I=T(i+ivec2(-1,1)),j=T(i+ivec2(0,1)),k=T(i+ivec2(1,1)),l=T(i+ivec2(2,1)),n=T(i+ivec2(0,2)),q=T(i+ivec2(1,2));
 float lb=L(b),lc=L(c),le=L(e),lf=L(F),lg=L(g),lh=L(h),li=L(I),lj=L(j),lk=L(k),ll=L(l),ln=L(n),lo=L(q);vec2 dir=vec2(0.);float len=0.;
 S(dir,len,(1.-p.x)*(1.-p.y),lb,le,lf,lg,lj);S(dir,len,p.x*(1.-p.y),lc,lf,lg,lh,lk);S(dir,len,(1.-p.x)*p.y,lf,li,lj,lk,ln);S(dir,len,p.x*p.y,lg,lj,lk,ll,lo);
 float r=dot(dir,dir);if(r<3e-5)dir=vec2(1.,0.);else dir/=sqrt(r);len*=.5;len*=len;float st=1./max(abs(dir.x),abs(dir.y));vec2 l2=vec2(1.+(st-1.)*len,1.-.5*len);float lob=.5-.29*len,clp=1./lob;vec3 C=vec3(0.);float W=0.;
 P(C,W,vec2(0,-1)-p,dir,l2,lob,clp,b);P(C,W,vec2(1,-1)-p,dir,l2,lob,clp,c);P(C,W,vec2(-1,0)-p,dir,l2,lob,clp,e);P(C,W,-p,dir,l2,lob,clp,F);P(C,W,vec2(1,0)-p,dir,l2,lob,clp,g);P(C,W,vec2(2,0)-p,dir,l2,lob,clp,h);P(C,W,vec2(-1,1)-p,dir,l2,lob,clp,I);P(C,W,vec2(0,1)-p,dir,l2,lob,clp,j);P(C,W,vec2(1,1)-p,dir,l2,lob,clp,k);P(C,W,vec2(2,1)-p,dir,l2,lob,clp,l);P(C,W,vec2(0,2)-p,dir,l2,lob,clp,n);P(C,W,vec2(1,2)-p,dir,l2,lob,clp,q);
 vec3 mn=min(min(F,g),min(j,k)),mx=max(max(F,g),max(j,k));C/=W;vec3 bl=(b+c+e+h+I+l+n+q)*.125;C+=(C-bl)*.16;vec3 m=(mx-mn)*.10;o=vec4(clamp(C,mn-m,mx+m),1.);}`;

// ---------- GL ----------
E.init=function(cv){
  const gl=E.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__test});
  if(!gl)return false;
  E.cv=cv;E.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');
  const an=gl.getExtension('EXT_texture_filter_anisotropic');E.an=an;
  E.prog=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h)+'\n'+s.slice(0,0));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
    const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');U[k]=[gl.getUniformLocation(p,a.name),a.type]}return{p,U}};
  E.use=(P,u)=>{gl.useProgram(P.p);E.cur=P;E.set(u)};
  E.set=u=>{for(const k in u){const l=E.cur.U[k];if(!l)continue;const v=u[k],t=l[1];
    if(t===gl.FLOAT)gl.uniform1f(l[0],v);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l[0],v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l[0],v);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l[0],v);else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l[0],false,v);else gl.uniform1i(l[0],v)}};
  E.bind=(u,t,k=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(k,t)};
  E.tex=(w,h,fi,f,ty,fl,d=null,wr=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,fi,w,h,0,f,ty,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t};
  E.empty=gl.createVertexArray();
  E.fs=()=>{gl.bindVertexArray(E.empty);gl.drawArrays(gl.TRIANGLES,0,3)};
  const P=E.P={};P.gen=E.prog(VS_FS,FS_GEN);P.nrm=E.prog(VS_FS,FS_NRM);
  const S=512,NL=10,arr=(lv,fmt)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,fmt,S,S,lv);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4);return t};
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,S,S);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  E.tx=arr(NL,gl.RGBA8);E.nr=arr(NL,gl.RGBA8);
  E.use(P.gen,{uZ:0});for(let l=0;l<NL;l++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,E.tx,0,l);E.set({uL:l});E.fs()}
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,E.tx);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  E.use(P.nrm,{uZ:0,uTex:0});E.bind(0,E.tx,gl.TEXTURE_2D_ARRAY);for(let l=0;l<NL;l++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,E.nr,0,l);E.set({uL:l});E.fs()}
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,E.nr);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  E.noise=E.tex(512,512,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR,null,gl.REPEAT);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,E.noise,0);E.use(P.gen,{uZ:0,uL:-2});E.fs();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,E.noise);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  E.arr=arr;
  E.mkProgs();
  // gölge haritaları
  E.sh=[2048,1024].map(s=>{const t=E.tex(s,s,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return{t,f,s,m:M.id()}});
  // parçacık
  E.pmax=1400;E.pd=new Float32Array(E.pmax*12);E.pv=gl.createVertexArray();gl.bindVertexArray(E.pv);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);E.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,E.pb);gl.bufferData(gl.ARRAY_BUFFER,E.pd.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1)}
  // çim öbeği
  E.gv=gl.createVertexArray();gl.bindVertexArray(E.gv);const gd=[],gi=[];for(let b=0;b<7;b++){const k=b*5;gd.push(-1,0,0,b,1,0,0,b,-.8,.45,0,b,.8,.45,0,b,0,1,0,b);gi.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}const gb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gd),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);const ge=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ge);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(gi),gl.STATIC_DRAW);E.gc=gi.length;
  gl.bindVertexArray(null);return true;
};
E.mkProgs=function(){const P=E.P;P.obj=E.prog(VS_OBJ,FS_OBJ);P.sk=E.prog(VS_SK,FS_OBJ);P.sks=E.prog(VS_SKS,FS_SH);P.leaf=E.prog(VS_OBJ,FS_LEAF);P.sh=E.prog(VS_SH,FS_SH);P.ter=E.prog(VS_TER,FS_TER);P.gr=E.prog(VS_GR,FS_GR);P.wa=E.prog(VS_WA,FS_WA);P.wz=E.prog(VS_WA,FS_WZ);P.sky=E.prog(VS_FS,FS_SKY);P.pt=E.prog(VS_PT,FS_PT);P.ao=E.prog(VS_FS,FS_AO);P.dn=E.prog(VS_FS,FS_DN);P.up=E.prog(VS_FS,FS_UP);P.fin=E.prog(VS_FS,FS_FIN);P.aa=E.prog(VS_FS,FS_AA);P.ups=E.prog(VS_FS,FS_UPS)};
// Geo -> GPU; leaf: yaprak dokusu kullanır
E.mesh=function(g,leaf=false,cap=64){const gl=E.gl,m={leaf,n:g.i.length,list:[],slist:[],cap:0};let r=0;for(let i=0;i<g.v.length;i+=13)r=Math.max(r,Math.hypot(g.v[i],g.v[i+1],g.v[i+2]));m.r=r;
  const vb=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);const ib=gl.createBuffer();
  m.vao=[0,1].map(()=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);let o=0;[3,3,2,4,1].forEach((c,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,52,o);o+=c*4});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<4;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(5+i,1)}return{a,b,cap:0}});
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);gl.bindVertexArray(null);E.meshes.push(m);return m};
E.time=0;E.wind=1;E.meshes=[];E.bones=null;
E.mkSkin=function(g){const gl=E.gl,a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g.v,gl.STATIC_DRAW);let o=0;[3,3,4,4,4].forEach((c,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,80,o);o+=c*4});const i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.i,gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:g.i.length}};
E.skin=g=>{E.sk=E.mkSkin(g)};E.sks=[];
E.drawSk=k=>{const gl=E.gl;gl.bindVertexArray(k.a);gl.drawElements(gl.TRIANGLES,k.n,gl.UNSIGNED_INT,0);E.tris+=k.n/3};
E.inst=(m,t=[1,1,1,0])=>new Float32Array([m[0],m[4],m[8],m[12],m[1],m[5],m[9],m[13],m[2],m[6],m[10],m[14],t[0],t[1],t[2],t[3]||0]);
E.pushS=(mesh,mat,t)=>{mesh.slist.push(E.inst(mat,t))};
E.push=(mesh,mat,t)=>{const i=E.inst(mat,t);mesh.list.push(i);mesh.slist.push(i)};
const tmpI=new Float32Array(16*4096);
E.drawMesh=function(m,list,k){if(!list.length)return;const gl=E.gl,v=m.vao[k];const n=Math.min(list.length,4096);for(let i=0;i<n;i++)tmpI.set(list[i],i*16);gl.bindVertexArray(v.a);gl.bindBuffer(gl.ARRAY_BUFFER,v.b);if(v.cap<n){v.cap=n*2;gl.bufferData(gl.ARRAY_BUFFER,v.cap*64,gl.DYNAMIC_DRAW)}gl.bufferSubData(gl.ARRAY_BUFFER,0,tmpI,0,n*16);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,n);E.tris+=m.n/3*n};
E.resize=function(w,h,msaa,cw=w,ch=h){const gl=E.gl;if(E.cv.width!==cw||E.cv.height!==ch){E.cv.width=cw;E.cv.height=ch}E.cw=cw;E.ch=ch;if(E.w===w&&E.h===h&&E.ms===msaa)return;E.w=w;E.h=h;E.ms=msaa;
  if(E.T){for(const k of E.T.tx)gl.deleteTexture(k);for(const k of E.T.fb)gl.deleteFramebuffer(k);for(const k of E.T.rb)gl.deleteRenderbuffer(k)}
  const T=E.T={tx:[],fb:[],rb:[]},CF=E.hdr?gl.RGBA16F:gl.RGBA8,CT=E.hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
  const tgt=(w,h,fi,f,ty,fl=gl.LINEAR)=>{const t=E.tex(w,h,fi,f,ty,fl),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);T.tx.push(t);T.fb.push(b);return{t,b,w,h}};
  T.col=tgt(w,h,CF,gl.RGBA,CT);T.dep=E.tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);T.tx.push(T.dep);gl.bindFramebuffer(gl.FRAMEBUFFER,T.col.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,T.dep,0);
  T.cp=tgt(w,h,CF,gl.RGBA,CT);T.dp=E.tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);T.tx.push(T.dp);gl.bindFramebuffer(gl.FRAMEBUFFER,T.cp.b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,T.dp,0);
  if(msaa){const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();T.fb.push(f);T.rb.push(c,d);const sm=Math.min(4,gl.getInternalformatParameter(gl.RENDERBUFFER,CF,gl.SAMPLES)[0]||0);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,CF,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE&&sm>1)T.ms=f}
  T.f1=tgt(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);T.f2=tgt(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);T.ao=tgt(w>>1,h>>1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);T.bl=[];let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);T.bl.push(tgt(a,b,CF,gl.RGBA,CT))}T.ub=T.bl.slice(0,4).map(x=>tgt(x.w,x.h,CF,gl.RGBA,CT))};
E.frustum=m=>{const p=[];for(const[s,r]of[[1,0],[-1,0],[1,1],[-1,1],[1,2],[-1,2]]){const v=[m[3]+s*m[r],m[7]+s*m[4+r],m[11]+s*m[8+r],m[15]+s*m[12+r]],l=Math.hypot(v[0],v[1],v[2]);p.push(v.map(x=>x/l))}return p};
E.inF=(F,x,y,z,r)=>{for(const p of F)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
E.shadowMat=function(i,c,sun,ext){const s=E.sh[i],d=160,up=Math.abs(sun[1])>.95?[0,0,1]:[0,1,0];let v=M.look(V.mul(sun,d),[0,0,0],up);const q=M.pt(v,c),px=2*ext/s.s;const ox=Math.round(q[0]/px)*px,oy=Math.round(q[1]/px)*px;v[12]-=ox;v[13]-=oy;v[14]-=q[2]+d;s.m=M.mul(M.ortho(ext,1,d*2),v);return s};
E.shadowPass=function(i){const gl=E.gl,s=E.sh[i];gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,s.s,s.s);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.disable(gl.CULL_FACE);E.use(E.P.sh,{uVP:s.m,uT:E.time,uWind:E.wind,uLeaf:2});E.bind(2,E.leafTx,gl.TEXTURE_2D_ARRAY);for(const m of E.meshes){if(!m.slist.length)continue;E.set({uCut:m.leaf?1:0});E.drawMesh(m,m.slist,1)}if(E.sks.length){E.use(E.P.sks,{uVP:s.m,uLeaf:2,uCut:0});for(const k of E.sks)if(!k.mo&&(i===1||k.d<30)){E.set({uBn:k.bones});E.drawSk(k.sk)}}gl.disable(gl.POLYGON_OFFSET_FILL)};
E.common=function(env,cam){const gl=E.gl;E.bind(0,E.sh[0].t);E.bind(1,E.sh[1].t);E.bind(2,E.leafTx,gl.TEXTURE_2D_ARRAY);E.bind(3,E.tx,gl.TEXTURE_2D_ARRAY);E.bind(4,E.nr,gl.TEXTURE_2D_ARRAY);E.bind(5,E.noise);E.bind(6,E.mapTx);E.bind(7,E.maskTx);
  return{uSh0:0,uSh1:1,uLeaf:2,uTex:3,uNrm:4,uNoise:5,uMap:6,uMask:7,uS0:E.sh[0].m,uS1:E.sh[1].m,uCam:cam.pos,uVP:cam.vp,uSun:env.sun,uSunC:env.sunC,uAmbS:env.ambS,uAmbG:env.ambG,uZen:env.zen,uHor:env.hor,uTime:E.time,uUW:env.uw?1:0,uT:E.time,uFogD:env.fog,uNight:env.night,uRain:env.rain,uWet:env.wet,uShOn:1,uWind:E.wind,uPL:env.pl}};
E.render=function(env,cam,q,world){const gl=E.gl,T=E.T,P=E.P,U=E.common(env,cam);E.tris=0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms||T.col.b);gl.viewport(0,0,E.w,E.h);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);E.use(P.obj,{...U,uTg:cam.tg||[0,0,0,0]});for(const m of E.meshes)if(!m.leaf)E.drawMesh(m,m.list,0);if(E.sks.length){E.use(P.sk,{...U,uSk:1,uTg:[0,0,0,0]});for(const k of E.sks){if(k.so)continue;E.set({uBn:k.bones});E.drawSk(k.sk)}}
  E.use(P.ter,{...U,uFar:0});gl.bindVertexArray(world.ter.vao);for(const c of world.ter.ch)if(E.inF(cam.F,c.x,c.y,c.z,c.r)){gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_INT,c.o*4);E.tris+=c.n/3}
  E.set({uFar:1});gl.bindVertexArray(world.far.vao);gl.drawElements(gl.TRIANGLES,world.far.n,gl.UNSIGNED_INT,0);
  if(q.grass){const g=q.grass;E.use(P.gr,{...U,uC:cam.gc,uFoot:cam.foot,uPlt:cam.plt||new Float32Array(40),uSp:g.sp,uN:g.n,uR:g.n*g.sp*.5,uSd:0,uR0:0});gl.bindVertexArray(E.gv);gl.drawElementsInstanced(gl.TRIANGLES,E.gc,gl.UNSIGNED_SHORT,0,g.n*g.n);if(g.m){E.set({uC:cam.gn,uSp:.17,uN:g.m,uR:g.m*.085,uSd:31.7});gl.drawElementsInstanced(gl.TRIANGLES,E.gc,gl.UNSIGNED_SHORT,0,g.m*g.m)}E.tris+=(g.n*g.n+(g.m||0)**2)*21}
  if(T.ms)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);E.use(P.leaf,{...U,uA2C:T.ms?1:0,uTg:cam.tg||[0,0,0,0]});for(const m of E.meshes)if(m.leaf)E.drawMesh(m,m.list,0);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.depthMask(false);E.use(P.sky,{...U,uZ:.99999,uIVP:cam.ivp});E.fs();
  if(T.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.col.b);gl.blitFramebuffer(0,0,E.w,E.h,0,0,E.w,E.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.depthMask(true);gl.blitFramebuffer(0,0,E.w,E.h,0,0,E.w,E.h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);if(gl.invalidateFramebuffer)gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
  gl.depthMask(true);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.col.b);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.cp.b);gl.blitFramebuffer(0,0,E.w,E.h,0,0,E.w,E.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,T.col.b);E.bind(8,T.cp.t);E.bind(9,T.dp);gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(world.water.vao);gl.colorMask(false,false,false,false);E.use(P.wz,U);gl.drawElements(gl.TRIANGLES,world.water.n,gl.UNSIGNED_INT,0);gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL);gl.depthMask(false);E.use(P.wa,{...U,uScn:8,uDpt:9,uRes:[E.w,E.h],uNF:[cam.n,cam.f],uSS:q.ss});gl.drawElements(gl.TRIANGLES,world.water.n,gl.UNSIGNED_INT,0);gl.depthFunc(gl.LEQUAL);
  if(E.pn){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);E.use(P.pt,{...U,uRt:cam.rt,uUp:cam.up});gl.bindVertexArray(E.pv);gl.bindBuffer(gl.ARRAY_BUFFER,E.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,E.pd,0,E.pn*12);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,E.pn)}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  const to=(t)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.b:null);gl.viewport(0,0,t?t.w:E.w,t?t.h:E.h)};
  if(q.ao){to(T.ao);E.bind(0,T.dep);E.use(P.ao,{uZ:0,uD:0,uP:cam.p,uIP:cam.ip,uPx:[1/E.w,1/E.h]});E.fs()}
  E.use(P.dn,{uZ:0,uA:0});let s=T.col;for(const b of T.bl){to(b);E.bind(0,s.t);E.set({uPx:[.75/s.w,.75/s.h]});E.fs();s=b}
  E.use(P.up,{uZ:0,uA:0,uB:1});let u=T.bl[4];for(let i=3;i>=0;i--){to(T.ub[i]);E.bind(0,u.t);E.bind(1,T.bl[i].t);E.set({uPx:[1/u.w,1/u.h]});E.fs();u=T.ub[i]}
  to(T.f1);E.bind(0,T.col.t);E.bind(1,T.ub[0].t);E.bind(2,T.bl[1].t);E.bind(3,T.ao.t);E.bind(4,T.dep);
  E.use(P.fin,{uZ:0,uA:0,uB:1,uC:2,uAO:3,uD:4,uPx:[1/E.w,1/E.h],uSunS:cam.ss,uTime:E.time,uDof:cam.dof||0,uFocus:cam.focus||10,uFade:cam.fade??1,uAOn:q.ao?1:0,uExp:env.exp,uNight:env.night,uCine:cam.cine||0,uHurt:cam.hurt||0,uNF:[cam.n,cam.f]});E.fs();
  const up=E.cw>E.w*1.02;to(up?T.f2:null);if(!up)gl.viewport(0,0,E.cw,E.ch);E.bind(0,T.f1.t);E.use(P.aa,{uZ:0,uA:0,uPx:[1/E.w,1/E.h]});E.fs();if(up){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,E.cw,E.ch);E.bind(0,T.f2.t);E.use(P.ups,{uZ:0,uA:0,uSz:[E.w,E.h]});E.fs()}
};
// 3B eşya ikonu
E.icon=function(parts,o={}){const gl=E.gl,s=384;if(!E.ic){const t=E.tex(s,s,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR),r=gl.createRenderbuffer(),f=gl.createFramebuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,s,s);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);E.ic=f}
  gl.bindFramebuffer(gl.FRAMEBUFFER,E.ic);gl.viewport(0,0,s,s);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const cp=[0,20,30],v=M.look(cp,[0,0,0]),vp=M.mul(M.ortho(o.ext||1,1,90),v);const U={...E.common({sun:V.norm([.5,.8,.6]),sunC:[1.7,1.6,1.4],ambS:[.75,.8,.9],ambG:[.4,.36,.3],zen:[.3,.4,.5],hor:[.6,.6,.6],fog:0,night:0,rain:0,wet:0,pl:new Float32Array(16)},{pos:cp,vp}),uShOn:0};
  for(const[m,mt,t]of parts){E.use(m.leaf?E.P.leaf:E.P.obj,{...U,uA2C:0});E.drawMesh(m,[E.inst(mt,t)],0)}
  const d=new Uint8Array(s*s*4);gl.readPixels(0,0,s,s,gl.RGBA,gl.UNSIGNED_BYTE,d);const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),im=x.createImageData(s,s);for(let y=0;y<s;y++)for(let i=0;i<s;i++){const a=(y*s+i)*4,b=((s-1-y)*s+i)*4;for(let k=0;k<3;k++)im.data[b+k]=Math.min(255,Math.pow(d[a+k]/255*1.9,.4545)*255+14);im.data[b+3]=d[a+3]>8?255:0}x.putImageData(im,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const z=document.createElement('canvas');z.width=z.height=192;const y=z.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,192,192);return z.toDataURL()};
