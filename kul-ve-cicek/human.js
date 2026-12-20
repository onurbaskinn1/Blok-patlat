// ===== İnsan: SDF'den örülen tek parça vücut, kemik ağırlıkları, ters kinematikli yürüyüş =====
const HU={};
{
const L=Math.hypot,mn=Math.min,mx=Math.max,ab=Math.abs;
const smin=(a,b,k)=>{const h=mx(k-ab(a-b),0)/k;return mn(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const cap=(x,y,z,ax,ay,az,bx,by,bz,r0,r1)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz));return L(px-dx*t,py-dy*t,pz-dz*t)-(r0+(r1-r0)*t)};
const ell=(x,y,z,a,b,c)=>{const k=L(x/a,y/b,z/c),g=L(x/a/a,y/b/b,z/c/c);return g<1e-6?-mn(a,b,c):k*(k-1)/g};
const sph=(x,y,z,r)=>L(x,y,z)-r;
// Yüzey ağı (surface nets)
function nets(f,lo,hi,h){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+2),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(1),B=4,id=(i,j,k)=>i+nx*(j+ny*k);
  for(let K=0;K<nz;K+=B)for(let J=0;J<ny;J+=B)for(let I=0;I<nx;I+=B){const d=f(lo[0]+(I+1.5)*h,lo[1]+(J+1.5)*h,lo[2]+(K+1.5)*h);if(ab(d)>h*B*1.5){if(d<0)for(let k=K;k<mn(K+B,nz);k++)for(let j=J;j<mn(J+B,ny);j++)for(let i=I;i<mn(I+B,nx);i++)F[id(i,j,k)]=-1;continue}for(let k=K;k<mn(K+B,nz);k++)for(let j=J;j<mn(J+B,ny);j++)for(let i=I;i<mn(I+B,nx);i++)F[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)}
  const V_=[],Q=new Int32Array(nx*ny*nz).fill(-1),I_=[];const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E_=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=id(i,j,k);let m=0;const v=[F[o],F[o+1],F[o+nx],F[o+nx+1],F[o+nx*ny],F[o+1+nx*ny],F[o+nx+nx*ny],F[o+nx+1+nx*ny]];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,c=0;for(const[a,b]of E_)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=C[a][0]+(C[b][0]-C[a][0])*t;y+=C[a][1]+(C[b][1]-C[a][1])*t;z+=C[a][2]+(C[b][2]-C[a][2])*t;c++}Q[o]=V_.length;V_.push([lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h])}
  const st=[1,nx,nx*ny];for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k),s=F[o]<0;for(let a=0;a<3;a++){if((F[o+st[a]]<0)===s)continue;const u=st[(a+1)%3],w=st[(a+2)%3],q=[Q[o-u-w],Q[o-w],Q[o],Q[o-u]];if(q.some(e=>e<0))continue;if(s)I_.push(q[0],q[1],q[2],q[0],q[2],q[3]);else I_.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
  const e=h*.5,N=V_.map(p=>{for(let r=0;r<2;r++){const[x,y,z]=p,d=f(x,y,z),g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=L(...g)||1;const s=clamp(d,-h*.5,h*.5);if(!r){p[0]-=g[0]/l*s;p[1]-=g[1]/l*s;p[2]-=g[2]/l*s}else return[g[0]/l,g[1]/l,g[2]/l]}});return{V:V_,N,I:I_}}
// --- iskelet (bağlama duruşu) ---
const A=.72,SA=Math.sin(A),CA=Math.cos(A),SH=[.178,1.372,-.012],UA=.275,FA=.245,HIP=[.092,.905,0],TH=.42,CF=.405;
HU.len={UA,FA,TH,CF,SH,HIP};
const arm=(s,t)=>[s*(SH[0]+SA*t),SH[1]-CA*t,SH[2]];
const bind=[];{const m=(x,y,z,r=0)=>M.mul(M.tr(x,y,z),M.rotZ(r));bind.push(m(0,.95,0),m(0,1.06,0),m(0,1.22,0),m(0,1.43,-.015),m(0,1.515,-.005));for(const s of[1,-1]){bind.push(m(...arm(s,0),s*A),m(...arm(s,UA),s*A),m(...arm(s,UA+FA),s*A))}for(const s of[1,-1])bind.push(m(s*HIP[0],HIP[1],0),m(s*HIP[0],HIP[1]-TH,0),m(s*HIP[0],.08,0),m(s*HIP[0],.02,.125))}
HU.inv=bind.map(M.inv);HU.nb=bind.length;
// kemik parçaları: ağırlık için [a,b]; komşular
const segs=[[[0,.88,0],[0,1.0,0]],[[0,1.04,0],[0,1.16,0]],[[0,1.2,0],[0,1.38,0]],[[0,1.43,-.015],[0,1.5,-.01]],[[0,1.54,0],[0,1.68,0]]];for(const s of[1,-1])segs.push([arm(s,.03),arm(s,UA-.03)],[arm(s,UA+.03),arm(s,UA+FA-.02)],[arm(s,UA+FA+.02),arm(s,UA+FA+.16)]);for(const s of[1,-1])segs.push([[s*HIP[0],.86,0],[s*HIP[0],.52,0]],[[s*HIP[0],.45,0],[s*HIP[0],.13,0]],[[s*HIP[0],.06,-.03],[s*HIP[0],.03,.09]],[[s*HIP[0],.02,.14],[s*HIP[0],.02,.2]]);
const nb=[[1,11,15],[0,2],[1,3,5,8],[2,4],[3],[2,6],[5,7],[6],[2,9],[8,10],[9],[0,12],[11,13],[12,14],[13],[0,16],[15,17],[16,18],[17]];
const wts=(p,k=.03)=>{let b=0,bd=9;const D=segs.map(([a,c],i)=>{const d=cap(p[0],p[1],p[2],a[0],a[1],a[2],c[0],c[1],c[2],0,0);if(d<bd){bd=d;b=i}return d});const r=[[b,1]];for(const j of nb[b])r.push([j,Math.exp(-(D[j]-bd)/k)]);r.sort((a,b)=>b[1]-a[1]);return r.slice(0,4)};
const skirtW=p=>{const t=smooth(.93,.72,p[1])*.82,l=smooth(-.10,.10,p[0]);return[[0,1-t],[11,t*l],[15,t*(1-l)]]};
// --- SDF'ler ---
const wr=(x,y,z,f,a)=>(fbm(x*f+z*f*.8+3,y*f*1.1+x*f*.5+9,3)-.5)*a;
const torso=(x,y,z,o)=>{const q=z*1.28,X=ab(x);let d=cap(X,y,q,0,1.285,.006,.088,1.30,0,.122+o,.113+o);d=smin(d,cap(X,y,q,0,1.08,.004,.05,1.08,0,.112+o,.103+o),.09);d=smin(d,cap(X,y,q,0,.93,-.008,.062,.93,-.008,.122+o,.115+o),.08);d=smin(d,cap(X,y,z,.05,1.405,-.02,.172,1.378,-.012,.047+o,.056+o),.05);return d*.86};
const tunic=(x,y,z)=>{const X=ab(x);let d=torso(x,y,z,.014);
  const an=Math.atan2(z,x),fo=Math.sin(an*9+Math.sin(an*3)*1.4+y*3)*.5+Math.sin(an*17+y*7)*.25;const t=clamp((.99-y)/.30),r=.170+t*.052,q=L(x,z*1.22)-(r+fo*.011*t);let sk=mx(q,y-.985,.685+.012*Math.sin(an*4)-y)*.85;d=smin(d,sk,.025);
  const a=arm(1,.01),b=arm(1,.34);const sl=cap(X,y,z,a[0],a[1],a[2],b[0],b[1]-.012,b[2],.053,.082);const al=(X-SH[0])*SA-(y-SH[1])*CA;d=smin(d,smax(sl,al-.335,.012),.032);
  const cup=cap(X,y,z,...arm(1,.325),...arm(1,.45),.066,.07);d=mx(d,-cup);
  const el=smooth(.14,.06,ab(al-.2))*smooth(.2,.26,X),wa=smooth(.16,.03,ab(y-1.02));
  d+=wr(x,y,z,13,.020)+wr(z+2,y*1.6,x,24,.009)+Math.sin(y*105+x*40+Math.sin(x*30)*2)*.0022*wa+Math.sin(al*95+z*40)*.0028*el;
  d=smax(d,-cap(X,y,z,0,1.50,.05,0,1.325,.178,.060,.018),.01);if(y>1.40)d=mx(d,.064-L(x,z+.012));return d*.8};
const skinB=(x,y,z)=>{const X=ab(x);let d=torso(x,y,z,-.016);d=mx(d,(1.37-z*1.15-y)*.65);d=mx(d,(X-.088)*.8);d=smin(d,cap(x,y,z,0,1.37,-.025,0,1.56,-.014,.058,.052),.05);d=smin(d,cap(X,y,z,.012,1.418,.062,.1,1.43,.02,.006,.006),.02);
  d=smin(d,cap(X,y,z,.018,1.42,.045,.048,1.56,-.02,.010,.012),.02);
  let h=ell(x,y-1.645,z+.012,.074,.096,.094);h=smin(h,ell(x,y-1.595,z-.028,.058,.080,.064),.04);h=smin(h,cap(X,y,z,.050,1.578,-.004,.010,1.530,.064,.018,.017),.03);h=smin(h,sph(X-.041,y-1.602,z-.060,.016),.028);
  h=smin(h,cap(X,y,z,.044,1.643,.066,.012,1.641,.084,.008,.008),.016);h=smax(h,-sph(X-.031,y-1.6235,z-.098,.0165),.014);h=smin(h,cap(x,y,z,0,1.638,.086,0,1.6035,.106,.0065,.0105),.012);h=smin(h,sph(X-.0105,y-1.5985,z-.096,.0075),.007);h=mx(h,-sph(X-.006,y-1.592,z-.104,.0035));
  h=smin(h,cap(X,y,z,0,1.5715,.0905,.019,1.568,.079,.0058,.0035),.007);h=smin(h,cap(X,y,z,0,1.5605,.0895,.016,1.562,.080,.0066,.0035),.006);
  const s=sph(X-.031,y-1.6235,z-.0725,.0158);h=smin(h,mn(mx(s,1.6245-y),mx(s,y-1.6188)),.004);const e=ell(X-.077,y-1.612,z+.006,.009,.029,.018);h=smin(h,mx(e,-ell(X-.086,y-1.613,z-.0,.006,.018,.009)),.008);
  return smin(d,h,.022)};
const hair=(x,y,z)=>{const an=Math.atan2(x,z+.02);let d=ell(x,y-1.648,z+.014,.083,.103,.104);const s=Math.sin(an*46+y*60+Math.sin(y*40))*.0016+Math.sin(an*19+y*25)*.002;d+=s;const ln=1.676+.012*Math.cos(x*38)-ab(x)*.28;d=smax(d,-smax(-(z-.026),y-ln,.01),.008);d=smax(d,-mx(ab(z+.004)-.022,y-1.64),.006);d=smax(d,1.545-y,.01);d=smin(d,ell(x,y-1.716,z+.104,.026,.023,.026)+s,.018);return d};
const armL=(x,y,z)=>{let d=cap(x,y,z,...arm(1,.24),...arm(1,.34),.041,.044);d=smin(d,cap(x,y,z,...arm(1,.34),...arm(1,UA+FA-.01),.041,.026),.03);const al=(x-SH[0])*SA-(y-SH[1])*CA,u=(x-SH[0])*CA+(y-SH[1])*SA,w=z-SH[2],t=al-(UA+FA);
  // el: al boyunca t, avuç normali -u, başparmak +w
  let h=ell(t-.048,u-.002,w,.054,.0165,.039);for(let i=0;i<4;i++){const w0=.028-i*.0185,l=[.034,.039,.036,.028][i],b0=.088-ab(i-1.2)*.004,c=[.62,.66,.72,.80][i];let t1=b0+Math.cos(c)*l,u1=-Math.sin(c)*l,t2=t1+Math.cos(c+1.15)*l*.72,u2=u1-Math.sin(c+1.15)*l*.72,t3=t2+Math.cos(c+2.1)*l*.5,u3=u2-Math.sin(c+2.1)*l*.5;let f=cap(t,u,w,b0-.012,.001,w0,t1,u1,w0,.0098,.0088);f=mn(f,cap(t,u,w,t1,u1,w0,t2,u2,w0*.97,.0088,.0078));f=mn(f,cap(t,u,w,t2,u2,w0*.97,t3,u3,w0*.95,.0078,.007));h=smin(h,f,.006)}
  let th=cap(t,u,w,.018,-.004,.024,.048,-.018,.050,.0135,.0105);th=mn(th,cap(t,u,w,.048,-.018,.050,.076,-.034,.040,.0105,.008));h=smin(h,th,.012);return smin(d,h,.022)};
const pants=(x,y,z)=>{const X=ab(x);let d=cap(X,y,z*1.02,HIP[0],.90,-.005,HIP[0],.52,.004,.086,.066);d=smin(d,cap(X,y,z,HIP[0],.52,.0,HIP[0],.415,-.008,.066,.070),.03);if(y<.84)d=smax(d,.010-X,.012);d=smin(d,cap(X,y,z*1.1,0,.91,-.01,.055,.91,-.01,.112,.11),.04);d=mx(d,y-.99);d=smax(d,.395-y,.02);return(d+wr(x,y,z,15,.018)+Math.sin(y*75+X*30+z*25)*.0024*smooth(.2,.02,ab(y-.49)))*.82};
const calf=(x,y,z)=>{const X=ab(x)-HIP[0];let d=cap(X,y,z,0,.47,-.002,0,.33,-.014,.050,.055);d=smin(d,cap(X,y,z,0,.33,-.014,0,.11,0,.053,.036),.03);const an=Math.atan2(X,z);const p=((y*19+an/6.283)%1+1)%1;d-=.004*smooth(0,.25,p)*(1-p*.6);return mx(d,y-.47,.095-y)*.9};
const foot=(x,y,z)=>{const X=ab(x)-HIP[0];let d=cap(X,y,z,0,.13,-.002,0,.075,-.006,.033,.034);d=smin(d,cap(X,y,z,0,.045,-.034,0,.044,-.02,.028,.030),.025);d=smin(d,cap(X,y,z*1,0,.058,.02,.0,.036,.118,.031,.023),.03);d=smin(d,cap(X,y,z,-.018,.032,.11,.018,.03,.105,.021,.018),.02);for(let i=0;i<5;i++){const w=-.027+i*.0135,l=.172-i*.0085;d=smin(d,cap(X,y,z,w,.03,.12,w*1.05,.024,l,.0095,i?.0075:.0105),.005)}return mx(d,.013-y)};
const sandal=(x,y,z)=>{const X=ab(x)-HIP[0];const w=.043+.008*Math.sin((z+.06)*14);let s=mx(L(mx(ab(X+.001)-w+.012,0),mx(ab(z-.058)-.118,0))-.014,ab(y-.008)-.0085);s+=Math.sin(z*210)*.0009;const f=foot(x,y,z);const st=mx(ab(f-.002)-.0035,mn(ab(z-.088+X*.9)-.005,ab(z-.088-X*.9)-.005,ab(y-.078-z*.2)-.0055,mx(ab(z+.0)-.005,y-.08)));return mn(s,st)};
const sash=(x,y,z)=>{let d=ab(torso(x,y,z,.040))-.008;d=mx(d,ab(y-1.0-z*.12)-.036)+Math.sin(y*210)*.0012;d=smin(d,ell(x-.05,y-1.012,z-.118,.026,.022,.018),.012);d=mn(d,cap(x,y,z,.045,1.0,.125,.028,.83,.150,.013,.018),cap(x,y,z,.058,1.0,.125,.085,.86,.142,.013,.017));return d*.85};
const strap=(x,y,z)=>{const X=ab(x);return mn(cap(X,y,z,.088,1.665,.0,.064,1.56,.028,.0032,.0032),cap(X,y,z,.064,1.56,.028,0,1.517,.052,.0032,.0032))};
// --- örgü ---
const build=(f,lo,hi,h,mat,col,w)=>{const g=nets(f,lo,hi,h),v=new Float32Array(g.V.length*20);g.V.forEach((p,i)=>{const n=g.N[i],c=col(p,n),o=i*20;let W_=w(p);let s=0;for(const q of W_)s+=q[1];v.set([p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],c[3]??mat,0,0,0,0,0,0,0,0],o);W_.forEach((q,k)=>{v[o+10+k]=q[0];v[o+14+k]=q[1]/s})});return{v,i:g.I}};
const join=a=>{let n=0,m=0;for(const g of a){n+=g.v.length;m+=g.i.length}const v=new Float32Array(n),i=new Uint32Array(m);let o=0,q=0;for(const g of a){v.set(g.v,o);for(const k of g.i)i[q++]=k+o/20;o+=g.v.length}return{v,i}};
const mir=(g,map)=>{const v=g.v.slice();for(let o=0;o<v.length;o+=20){v[o]*=-1;v[o+3]*=-1;for(let k=0;k<4;k++)v[o+10+k]=map(v[o+10+k])}const i=[];for(let k=0;k<g.i.length;k+=3)i.push(g.i[k],g.i[k+2],g.i[k+1]);return{v,i}};
HU.sdf={cap,ell,sph,smin,smax,nets};HU.mk=build;HU.join=join;
HU.build=()=>{const SK=[.40,.255,.175];
  const face=(p,n)=>{const[x,y,z]=p,X=ab(x);let c=[...SK];const t=(a,k)=>{c=V.lerp(c,a,clamp(k))};if(y>1.5){t([.56,.25,.165],smooth(.03,.008,L(X-.044,y-1.598,z-.07))*.45);t([.55,.24,.16],smooth(.02,.005,L(x,y-1.602,z-.11))*.4);t([.40,.14,.105],smooth(.0075,.003,mx(ab(y-1.5655)-.003,ab(x)*.28,0))*(z>.078&&X<.024?.8:0));t([.12,.05,.04],(z>.08&&X<.02)?smooth(.0026,.0006,ab(y-1.5663))*.8:0);const be=smooth(1.585,1.558,y)*smooth(-.005,.03,z)*smooth(.012,.022,L(X*.7,y-1.566))+smooth(.007,.002,ab(y-1.583))*(X<.026&&z>.07?1:0);t([.085,.06,.05],be*.60*(.75+.5*fbm(x*160,y*160,2)));t([.05,.035,.03],smooth(.0065,.003,ab(y-1.6465-X*.07+(X>.04?(X-.04)*.5:0)))*(X>.011&&X<.052&&z>.05?.92:0));t([.28,.13,.09],smooth(.006,.001,L(X-.031,y-1.6235)-.014)*.35)}else t([.42,.23,.14],.3);const q=.92+.16*fbm(x*70,y*70+z*50,3);return c.map(v=>v*q)};
  const N=(x,y,z,f=9)=>fbm(x*f+z*f+5,y*f+2,4);
  const P=[];
  P.push(build(tunic,[-.56,.66,-.22],[.56,1.46,.22],.0132,7,(p,n)=>{const[x,y,z]=p,X=ab(x),al=(X-SH[0])*SA-(y-SH[1])*CA;let c=V.mul([.085,.125,.215],.80+.42*N(x,y,z));const vl=ab(X-mx(0,(y-1.30)*.42)-.006);if(z>.03&&y>1.0&&y<1.45&&x>-.2){const ln=x-(y-1.06)*.26+.01;if(y<1.31&&ab(ln)<.010)c=V.mul(c,.45)}if(z>0&&y>1.29&&y<1.46&&L(X-.0,0)<.075&&cap(X,y,z,0,1.50,.05,0,1.325,.178,.060,.018)<.024)c=[.42,.39,.33];if((al>.318&&X>.27)||(y<.70&&n[1]<-.6))c=V.mul(c,.35);const hem=smooth(.74,.69,y);c=V.lerp(c,[.16,.13,.10],hem*.5*N(z,x,y,22));return c},p=>p[1]<.96&&ab(p[0])<.3?skirtW(p):wts(p,.035)));
  P.push(build(pants,[-.24,.38,-.16],[.24,1.0,.16],.0145,7,(p)=>V.mul([.115,.105,.098],.7+.6*N(...p)),p=>wts(p,.035)));
  P.push(build(sash,[-.2,.80,-.2],[.2,1.06,.19],.0095,7,p=>V.mul([.40,.275,.15],.75+.5*N(...p,20)),p=>p[1]<.955?[[0,.7],[p[0]>0?11:15,.3]]:wts(p,.04)));
  P.push(build(skinB,[-.15,1.30,-.13],[.15,1.765,.135],.0054,8,face,p=>p[1]>1.56?[[4,1]]:wts(p,.022)));
  P.push(build(hair,[-.1,1.53,-.15],[.1,1.765,.1],.0075,4,p=>V.mul([.20,.165,.15],.7+.7*N(p[0],p[1],p[2],60)),()=>[[4,1]]));
  P.push(build(strap,[-.1,1.5,-.02],[.1,1.68,.07],.0042,5,()=>[.75,.6,.4],()=>[[4,1]]));
  const al=build(armL,[.3,.82,-.07],[.62,1.24,.08],.0066,8,(p,n)=>V.mul(SK,.86+.22*N(...p,40)),p=>wts(p,.02));P.push(al,mir(al,b=>b>=5&&b<8?b+3:b));
  P.push(build(calf,[-.17,.08,-.09],[.17,.48,.08],.0095,7,(p)=>V.mul([.43,.385,.30],.55+.7*N(...p,14)),p=>wts(p,.03)));
  P.push(build(foot,[-.15,.0,-.08],[.15,.14,.2],.0078,8,p=>V.mul([.42,.24,.15],.8+.3*N(...p,40)),p=>wts(p,.018)));
  P.push(build(sandal,[-.16,-.012,-.09],[.16,.12,.2],.0066,5,p=>V.mul([1.0,.82,.56],.8+.4*N(...p,30)),p=>wts(p,.018)));
  // gözler
  for(const s of[1,-1]){const g=nets((x,y,z)=>sph(x-s*.031,y-1.6235,z-.0725,.0146),[s*.031-.02,1.60,.05],[s*.031+.02,1.645,.093],.0032);const v=new Float32Array(g.V.length*20);g.V.forEach((p,i)=>{const n=g.N[i],d=L(p[0]-s*.031,p[1]-1.6235),c=d<.0036?[.01,.01,.01]:d<.0074?[.085,.045,.025]:[.40,.365,.34];v.set([...p,...n,...c,8,4,0,0,0,1,0,0,0],i*20)});P.push({v,i:g.I})}
  return join(P)};
}
// --- duruş ---
const frame=(o,y,zh)=>{y=V.norm(y);let x=V.norm(V.cross(y,zh));const z=V.cross(x,y);return[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,o[0],o[1],o[2],1]};
const ik2=(a,t,l1,l2,pole)=>{let d=V.sub(t,a),L=V.len(d);const m=(l1+l2)*.9985;if(L>m){t=V.add(a,V.mul(d,m/L));d=V.sub(t,a);L=m}L=Math.max(L,Math.abs(l1-l2)+.02);const u=V.norm(d),k=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k));let p=V.norm(V.sub(pole,V.mul(u,V.dot(pole,u))));return{j:V.add(a,V.add(V.mul(u,k),V.mul(p,h))),e:t,p}};
// ayak: zemindeki düz bilek z'si + eğim -> bilek konumu (parmak kökü ya da topuk etrafında döner)
const ankle=(x,z,y,pt)=>{const c=Math.cos(pt),s=Math.sin(pt),b=pt>0?[.066,-.125]:[.07,.045];const dy=c*b[0]-s*b[1],dz=s*b[0]+c*b[1];return[x,y+.08-b[0]+dy,z-b[1]+dz]};
HU.gait=(ph,v)=>{const r=smooth(2.1,3.7,v),d=lerp(.62,.36,r),tr=lerp(.50+.17*v,.86,r),o={};const C=HU.cyc(v);const leg=u=>{u=((u%1)+1)%1;if(u<d){const s=u/d;return{z:lerp(.43,-.57,s)*tr,y:0,p:s<.16?lerp(-.30*(1-r*.6),0,s/.16):s>.55?Math.pow((s-.55)/.45,1.5)*lerp(.75,.95,r):0}}const s=(u-d)/(1-d),e=s*s*(3-2*s);return{z:lerp(-.57,.43,lerp(s,e,.55))*tr,y:Math.pow(Math.sin(Math.PI*Math.pow(s,.72)),1.3)*lerp(.075,.30,r),p:s<.5?lerp(lerp(.75,.95,r),.25,s*2):lerp(.25,-.30*(1-r*.6),(s-.5)*2)}};o.l=leg(ph);o.r=leg(ph+.5);o.run=r;const mid=d*.5;o.bob=Math.cos(2*TAU*(ph-mid))*lerp(.016,-.034,r);o.sway=Math.cos(TAU*(ph-mid))*lerp(.022,.008,r);o.yaw=Math.cos(TAU*(ph-.02));o.arm=Math.cos(TAU*(ph+.04));return o};
HU.cyc=v=>{const r=smooth(2.1,3.7,v);return lerp((.50+.17*v)/.62,.86/.36+(v-3.7)*.2,r)};
HU.solve=(root,q,gy)=>{const{UA,FA,TH,CF,SH,HIP}=HU.len,B=[];let pel=M.mul(root,M.mul(M.tr(q.hx,q.hy+.05,q.hz),M.mul(M.rotY(q.py),M.mul(M.rotX(q.rx+q.ln*.25),M.rotZ(q.rl)))));
  const sp=M.mul(pel,M.mul(M.tr(0,.11,0),M.mul(M.rotY(q.tw*.4-q.py*.6),M.mul(M.rotX(q.ln*.35),M.rotZ(-q.rl*.7)))));const ch=M.mul(sp,M.mul(M.tr(0,.16,0),M.mul(M.rotY(q.tw*.6-q.py*.8),M.mul(M.rotX(q.ln*.40),M.rotZ(-q.rl*.5)))));const nk=M.mul(ch,M.mul(M.tr(0,.21,-.015),M.mul(M.rotX(-q.ln*.45+q.hd*.4),M.rotY(-q.tw*.35+q.hy2*.4))));const hd=M.mul(nk,M.mul(M.tr(0,.085,.01),M.mul(M.rotX(-q.ln*.40+q.hd*.6),M.rotY(-q.tw*.35+q.hy2*.6))));
  B[0]=pel;B[1]=sp;B[2]=ch;B[3]=nk;B[4]=hd;const arm=(s,sh,ab,el,tw)=>{const u=M.mul(ch,M.mul(M.tr(s*SH[0],SH[1]-1.22,SH[2]),M.mul(M.rotX(sh),M.mul(M.rotZ(s*ab),M.rotY(-s*tw)))));const f=M.mul(u,M.mul(M.tr(0,-UA,0),M.rotX(el)));return[u,f,M.mul(f,M.mul(M.tr(0,-FA,0),M.rotX(el*.06)))]};
  [B[5],B[6],B[7]]=arm(1,q.al,q.sl,q.el,q.ut);[B[8],B[9],B[10]]=arm(-1,q.ar,q.sr,q.er,q.ut);
  const rf=M.dir(root,[0,0,1]);for(const[s,k,f]of[[1,11,q.fl],[-1,15,q.fr]]){const hp=M.pt(pel,[s*HIP[0],-.045,0]);let t;let a=ankle(s*f[0],f[2],f[1],f[3]);if(q.lg>.01){const b=[s*f[0],-.83,f[2]*.3+.02];const w=M.pt(pel,b),r=M.pt(root,a);t=V.lerp(r,w,q.lg)}else{t=M.pt(root,a);t[1]+=gy?gy(t[0],t[2])-root[13]:0}
    const pole=V.norm(V.add(q.lg>.5?M.dir(pel,[0,0,1]):rf,V.mul(M.dir(root,[s,0,0]),.10+(q.kn||0))));const g=ik2(hp,t,TH,CF,pole);B[k]=frame(hp,V.sub(hp,g.j),g.p);B[k+1]=frame(g.j,V.sub(g.j,g.e),g.p);const ft=q.lg>.5?M.mul(M.mul(pel,M.rotY(s*.35)),M.rotX(.35)):M.mul(root,M.mul(M.rotY(s*.10),M.rotX(f[3])));const F=[...ft];F[12]=g.e[0];F[13]=g.e[1];F[14]=g.e[2];B[k+2]=F;B[k+3]=M.mul(F,M.mul(M.tr(0,-.06,.125),M.rotX(-Math.max(0,f[3])*.85)))}
  return B};
// sol eli bir noktaya uzat
HU.reach=(B,k,t,w,s)=>{const{UA,FA}=HU.len,a=[B[k][12],B[k][13],B[k][14]],cur=M.pt(B[k+2],[0,-.05,0]);t=V.lerp(cur,t,w);const d=V.sub(t,a),l=V.len(d);t=V.sub(t,V.mul(d,.05/l));const pole=V.add(M.dir(B[2],[s*.6,-1,-.35]),[0,0,0]),g=ik2(a,t,UA,FA,pole);const fz=V.mul(g.p,-1);B[k]=frame(a,V.sub(a,g.j),fz);B[k+1]=frame(g.j,V.sub(g.j,g.e),fz);const h=[...B[k+1]];h[12]=g.e[0];h[13]=g.e[1];h[14]=g.e[2];B[k+2]=h};
HU.pal=B=>{const o=new Float32Array(16*HU.nb);B.forEach((m,i)=>o.set(M.mul(m,HU.inv[i]),i*16));return o};
