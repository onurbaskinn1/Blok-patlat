'use strict';
// Ses kütüphanesi: her ses, vurulan malzemenin titreşim kipleri + temas gürültüsü olarak hesaplanır (dosya yok).
const SY=(()=>{
let sr=44100;const TAU_=Math.PI*2,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),buf=s=>new Float32Array(Math.ceil(s*sr));
// --- süzgeç (RBJ) ---
const co=(t,f,q)=>{const w=TAU_*Math.min(f,sr*.45)/sr,c=Math.cos(w),a=Math.sin(w)/(2*q),i=1/(1+a);return t==='lp'?[(1-c)/2*i,(1-c)*i,(1-c)/2*i,-2*c*i,(1-a)*i]:t==='hp'?[(1+c)/2*i,-(1+c)*i,(1+c)/2*i,-2*c*i,(1-a)*i]:[a*i,0,-a*i,-2*c*i,(1-a)*i]};
const filt=(d,t,f,q=.7,wrap)=>{const[b0,b1,b2,a1,a2]=co(t,f,q);let x1=0,x2=0,y1=0,y2=0;for(let p=wrap?0:1;p<2;p++)for(let i=0;i<d.length;i++){const x=d[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(p)d[i]=y}return d};
const rms=d=>{let s=0;for(const x of d)s+=x*x;return Math.sqrt(s/d.length)||1};
const norm=(d,p=.9)=>{let m=0;for(const x of d)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<d.length;i++)d[i]*=p/m;return d};
const add=(d,s,t0,a=1)=>{const o=t0*sr|0;for(let i=0;i<s.length&&o+i<d.length;i++)if(o+i>=0)d[o+i]+=s[i]*a};
// sönümlü titreşim kipi; dec = sesin 60 dB sönme süresi
const mode=(d,t0,f,a,dec)=>{const o=t0*sr|0,n=Math.min(d.length-o,dec*1.15*sr|0),w=TAU_*f/sr,k=Math.pow(.001,1/(dec*sr)),at=Math.max(4,sr*.0004);let e=a,p=R(.3);for(let i=0;i<n;i++){d[o+i]+=Math.sin(p)*e*Math.min(1,i/at);p+=w;e*=k}};
const modes=(d,t0,L,a=1,j=.02)=>{for(const[f,g,t]of L)mode(d,t0,f*(1+R(-j,j)),a*g*R(.8,1.2),t)};
// süzülmüş gürültü vuruşu: at yükselme, dur sönme
const hit=(d,t0,dur,a,F,at=.0008)=>{const s=buf(dur+at);for(let i=0;i<s.length;i++)s[i]=R(-1,1);for(const[t,f,q]of F)filt(s,t,f,q);const g=.35/rms(s),A=at*sr,k=Math.pow(.001,1/(dur*sr));let e=1;for(let i=0;i<s.length;i++){s[i]*=g*(i<A?i/A:(e*=k))}add(d,s,t0,a)};
const grains=(d,t0,dur,n,f0,f1,a,q=1.4,len=.006)=>{for(let i=0;i<n;i++){const u=R();hit(d,t0+u*dur,R(len*.5,len*1.6),a*Math.pow(R(),1.8)*(1-u*.6),[['bp',R(f0,f1),q]],.0003)}};
const bub=(d,t0,f,a,dur,up=.7)=>{const o=t0*sr|0,n=Math.min(d.length-o,dur*sr|0);let p=0;for(let i=0;i<n;i++){const u=i/n;p+=TAU_*f*(1+up*u*u)/sr;d[o+i]+=Math.sin(p)*a*Math.min(1,u*18)*Math.pow(1-u,2.2)}};
// yürüyen bant: kılıç, rüzgâr savrulması
const sweep=(d,t0,dur,f,a,q=1.2,env=u=>Math.sin(Math.PI*u)**2)=>{const o=t0*sr|0,n=dur*sr|0;let lo=0,bp=0;for(let i=0;i<n&&o+i<d.length;i++){const u=i/n,F=2*Math.sin(Math.PI*Math.min(f(u),sr*.16)/sr),x=R(-1,1),hp=x-lo-bp/q;bp+=F*hp;lo+=F*bp;d[o+i]+=bp*a*env(u)}};
// ses teli: darbe dizisi + biçimlendirici bantlar
const voice=(d,t0,dur,f0,forms,a,o={})=>{const n=dur*sr|0,s=new Float32Array(n);let p=0,j=0;for(let i=0;i<n;i++){const u=i/n;if(i%90===0)j=R(-1,1)*(o.jit||.02);p+=f0(u)*(1+j)/sr;const x=p%1;s[i]=((x<.3?Math.sin(x/.3*Math.PI):-.18)+R(-1,1)*(o.br||.15))*(o.am?1-o.amd*(.5+.5*Math.sin(TAU_*o.am*i/sr)):1)}const y=new Float32Array(n);for(const[f,q,g]of forms){const c=filt(s.slice(),'bp',f,q);for(let i=0;i<n;i++)y[i]+=c[i]*g}const g=.3/rms(y),env=o.env||(u=>Math.min(1,u*12)*Math.min(1,(1-u)*6));for(let i=0;i<n;i++)y[i]*=g*env(i/n);add(d,y,t0,a)};
// ıslık/uluma: birkaç harmonik
const tone=(d,t0,dur,f0,H,a,o={})=>{const b=t0*sr|0,n=dur*sr|0,env=o.env||(u=>Math.min(1,u*10)*Math.min(1,(1-u)*8));let p=0,nz=0;for(let i=0;i<n&&b+i<d.length;i++){const u=i/n,t=i/sr;p+=TAU_*f0(u)*(1+(o.vib||0)*Math.sin(TAU_*(o.vr||5)*t))/sr;let s=0;for(let h=0;h<H.length;h++)s+=Math.sin(p*(h+1))*H[h];nz+=(R(-1,1)-nz)*.2;d[b+i]+=(s+nz*(o.br||0))*a*env(u)}};
const creak=(d,t0,dur,r0,r1,a,F=[430,790,1260,2150])=>{let t=t0;while(t<t0+dur){const u=(t-t0)/dur,g=a*Math.sin(Math.PI*Math.min(1,u*1.1+.05))*R(.4,1);for(const f of F)mode(d,t,f*R(.97,1.03),g/(1+f/900),.022);t+=1/(r0+(r1-r0)*u)*R(.5,1.7)}};
const echo=(d,t,a,f=1100)=>{const s=filt(d.slice(),'lp',f,.6);add(d,s,t,a);return d};
const crack=(d,t,a)=>{hit(d,t,.007,a,[['hp',900,.7]],.0002);hit(d,t,.028,a*.9,[['bp',R(350,600),.8]],.0004);hit(d,t,.015,a*.7,[['bp',R(1100,2000),.8]],.0002);grains(d,t+.005,.05,7,1800,5200,a*.4)};
// --- tek seferlik sesler ---
const S={
 // balta ağaca: kuru "tok" + lif çatırtısı + yonga
 balta(){const d=buf(.7),k=R(.92,1.1);hit(d,0,.0035,1,[['hp',1400,.7]],.0001);hit(d,0,.085,1.45,[['bp',400*k,.6]],.0004);hit(d,0,.055,1.1,[['bp',900*k,.6]],.0003);hit(d,.0005,.030,.8,[['bp',2000*k,.6]],.0002);hit(d,0,.110,.9,[['lp',200,.6]],.001);modes(d,0,[[287*k,.34,.034],[463*k,.32,.028],[701*k,.26,.022],[1129*k,.18,.016]],.8,.05);grains(d,.010,.07,12,1800,5200,.55,1.1);grains(d,.22,.25,4,1200,2600,.07,1.2,.010);return echo(d,.105,.09)},
 // kazma taşa: keskin "çank" + çelik çınlaması + dökülen kırıntı
 kazma(){const d=buf(.95),k=R(.95,1.06);hit(d,0,.004,1,[['hp',2200,.7]],.0001);hit(d,.0005,.022,.75,[['bp',3100*k,.7]]);hit(d,0,.045,.5,[['bp',1150*k,1]]);modes(d,0,[[2140*k,.15,.085],[2790*k,.13,.08],[3390*k,.14,.075],[4760*k,.12,.065],[6510*k,.09,.05],[8200*k,.05,.04]],.8,.01);hit(d,0,.09,.35,[['bp',3600*k,.6]],.0004);modes(d,0,[[880*k,.5,.03],[1420*k,.4,.022],[150,.4,.06]],.8);grains(d,.06,.42,12,1700,5200,.17,2.5,.007);return echo(d,.12,.10,2200)},
 // taş ağızlı balta taşa: çınlama yok, tok "tak"
 tastas(){const d=buf(.7),k=R(.93,1.08);hit(d,0,.004,.9,[['hp',1800,.7]],.0001);hit(d,0,.03,.75,[['bp',1900*k,.8]]);modes(d,0,[[760*k,.7,.035],[1330*k,.55,.026],[2300*k,.35,.018],[150,.5,.06]]);grains(d,.05,.35,10,1500,4600,.16,2.5,.008);return echo(d,.12,.09,1800)},
 cekic(){const d=buf(.3),k=R(.93,1.08);hit(d,0,.003,.9,[['hp',1600,.7]],.0001);hit(d,0,.050,1.3,[['bp',600*k,.6]],.0003);hit(d,0,.028,.9,[['bp',1600*k,.6]],.0002);hit(d,0,.070,.6,[['lp',230,.6]],.001);modes(d,0,[[391*k,.28,.026],[677*k,.22,.02],[1213*k,.14,.014]],.8,.05);return d},
 ors(){const d=buf(1.5),k=R(.985,1.02),M=[[612,.35,.5],[1184,.55,.95],[1796,.5,.85],[2655,.42,.65],[3490,.3,.5],[4630,.2,.33],[6120,.12,.2]].map(m=>[m[0]*k,m[1],m[2]]);hit(d,0,.004,.9,[['hp',2500,.7]],.0001);modes(d,0,M,.9,.002);mode(d,0,150,.5,.06);hit(d,.17,.003,.2,[['hp',2500,.7]],.0001);modes(d,.17,M,.22,.002);return d},
 testere(){const d=buf(.82);for(const[t,l,f]of[[0,.36,1],[.42,.34,1.14]]){const n=l*sr|0,s=new Float32Array(n);let p=0;for(let i=0;i<n;i++){const u=i/n;p+=(62+50*Math.sin(Math.PI*u))/sr;s[i]=R(-1,1)*Math.pow(1-p%1,3)*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.04)),.6)}const a=filt(s.slice(),'bp',2100*f,.8),b=filt(s.slice(),'bp',820*f,2.2);for(let i=0;i<n;i++)s[i]=a[i]+b[i]*.7;add(d,norm(s,1),t)}return d},
 yontma(){const d=buf(.4);sweep(d,0,.28,u=>1700+1500*u,.8,.9,u=>Math.sin(Math.PI*u));grains(d,.02,.24,16,1800,4200,.4,1.6,.005);return d},
 korluk(){const d=buf(1.5);sweep(d,0,1.4,u=>260+420*Math.sin(Math.PI*u),1.2,.6);grains(d,.1,1.2,14,1500,4500,.15);return d},
 cizirti(){const d=buf(1.3);sweep(d,0,1.3,u=>5200-900*u,.35,.7,u=>Math.min(1,u*8)*(1-u));grains(d,0,1.2,70,2800,7500,.45,1.5,.003);return d},
 kaynama(){const d=buf(1.3);for(let i=0;i<34;i++)bub(d,R(1.15),R(260,760),R(.1,.4),R(.03,.08),.5);filt(d,'lp',1600);return d},
 // ağaç devrilirken: liflerin kopması, hızlanan gıcırtı, yaprak uğultusu
 devrilme(){const d=buf(2.1);creak(d,.05,1.5,16,62,.5,[210,390,640,1150]);for(const t of[0,.28,.55,.78,.95,1.1,1.22])crack(d,t+R(.05),R(.35,.8));sweep(d,.7,1.35,u=>1400+2400*u,.45,.5,u=>u*u*(1-u*.4));return d},
 yikilma(){const d=buf(1.7);mode(d,0,47,1,.5);mode(d,.01,66,.8,.4);hit(d,0,.28,1,[['lp',170,.7]],.004);hit(d,.01,.9,.5,[['bp',2500,.4]],.02);hit(d,.03,.5,.35,[['bp',900,.6]],.02);for(let i=0;i<9;i++)crack(d,R(.4)**1.3,R(.15,.5));grains(d,.2,1.1,60,2000,5500,.12);return d},
 // adımlar
 a_cim(){const d=buf(.26);hit(d,.005,.1,.42,[['bp',2500,.5]],.022);hit(d,.07,.09,.26,[['bp',3700,.6]],.02);hit(d,0,.05,.8,[['lp',150,.8]],.004);grains(d,0,.16,14,2000,6000,.16);return d},
 a_kum(){const d=buf(.28);grains(d,0,.17,90,700,3200,.5,.9,.005);hit(d,0,.09,.6,[['lp',420,.7]],.01);hit(d,.02,.13,.25,[['bp',1600,.5]],.03);return d},
 a_yol(){const d=buf(.24);grains(d,0,.13,34,1300,5200,.62,1.3,.005);hit(d,0,.04,.9,[['lp',210,.8]],.002);hit(d,.02,.07,.2,[['bp',2400,.6]],.012);return d},
 a_tas(){const d=buf(.2);hit(d,0,.009,.8,[['bp',1500,.9]],.0006);modes(d,0,[[310,.6,.03],[720,.35,.02]]);hit(d,.012,.06,.18,[['hp',2600,.7]],.012);hit(d,.075,.007,.3,[['bp',1900,.9]]);return d},
 a_tahta(){const d=buf(.34),k=R(.92,1.08);hit(d,0,.045,1.1,[['lp',230,.8]],.002);hit(d,0,.028,.8,[['bp',420*k,.9]],.0012);hit(d,0,.008,.3,[['bp',1300,.8]],.0004);hit(d,.085,.022,.45,[['bp',520*k,.9]],.001);if(R()<.3)creak(d,.06,.2,45,30,.07);return d},
 a_su(){const d=buf(.5);hit(d,0,.2,.6,[['bp',1000,.5]],.015);hit(d,.02,.14,.22,[['hp',3000,.6]],.02);for(let i=0;i<9;i++)bub(d,R(.05,.36),R(380,1100),R(.08,.3),R(.02,.05));return d},
 inis(){const d=buf(.3);hit(d,0,.1,1,[['lp',130,.8]],.003);mode(d,0,62,.8,.12);hit(d,.005,.12,.3,[['bp',1500,.5]],.01);return d},
 sicra(){const d=buf(1.1);hit(d,0,.5,.8,[['bp',1150,.4]],.008);hit(d,.01,.3,.4,[['hp',3000,.6]],.01);hit(d,0,.14,.7,[['lp',260,.7]],.004);for(let i=0;i<28;i++)bub(d,.08+R(.85)*R(),R(300,1250),R(.06,.35),R(.025,.07));grains(d,.2,.7,30,2500,6500,.10);return d},
 plop(){const d=buf(.45);bub(d,0,340,1,.11,1.6);bub(d,.07,620,.5,.07,1.2);hit(d,0,.07,.3,[['bp',1600,.6]]);for(let i=0;i<5;i++)bub(d,R(.1,.35),R(700,1500),R(.05,.2),.03);return d},
 kulac(){const d=buf(.75);sweep(d,0,.6,u=>700+500*Math.sin(Math.PI*u),.8,.5);for(let i=0;i<14;i++)bub(d,R(.1,.6),R(350,950),R(.05,.22),R(.03,.06));return d},
 kurek(){const d=buf(.95);creak(d,0,.2,38,55,.22,[260,470,820]);hit(d,.16,.12,.4,[['bp',800,.6]],.01);sweep(d,.2,.6,u=>520+420*Math.sin(Math.PI*u),.9,.5);for(let i=0;i<12;i++)bub(d,R(.2,.85),R(300,900),R(.05,.22),R(.03,.06));return d},
 icme(){const d=buf(.95);for(const t of[0,.34,.66]){bub(d,t+.06,R(170,200),.9,.10,.9);hit(d,t+.05,.05,.25,[['lp',500,.8]],.01);hit(d,t,.06,.12,[['bp',2600,.8]],.02)}return d},
 yeme(){const d=buf(.95);for(const t of[0,.3,.58]){grains(d,t,.09,22,700,3200,.7*(1-t*.5),1.2,.006);hit(d,t,.05,.35,[['lp',500,.7]],.004)}return d},
 // toplama
 yaprak(){const d=buf(.34);for(let i=0;i<5;i++)hit(d,R(.16),R(.04,.09),R(.2,.55),[['bp',R(2300,4600),.6]],.012);hit(d,.13,.005,.5,[['bp',1700,1]]);return d},
 dal(){const d=buf(.3);for(const t of[0,R(.05,.08),R(.12,.16)]){const a=R(.5,1);hit(d,t,.014,a,[['bp',R(700,950),.9]],.0003);hit(d,t,.007,a*.7,[['bp',R(1900,2600),.9]],.0002)}hit(d,0,.05,.14,[['bp',2500,.6]],.01);return d},
 tas(){const d=buf(.3);for(const t of[0,R(.06,.09),R(.14,.18)]){const a=R(.4,1);hit(d,t,.005,a*.7,[['hp',1700,.7]],.0002);modes(d,t,[[R(1500,1900),.6,.022],[R(2600,3200),.4,.016],[R(4100,4900),.2,.01]],a)}return d},
 kabuk(){const d=buf(.25);for(const t of[0,R(.05,.09)])modes(d,t,[[2750,.6,.03],[4300,.5,.024],[6400,.3,.014]],R(.5,.9));return d},
 camur(){const d=buf(.4);hit(d,0,.14,.8,[['bp',420,.8]],.02);bub(d,.12,230,.6,.08,1.4);hit(d,.16,.09,.3,[['bp',1200,.7]],.01);grains(d,0,.2,14,500,1600,.25);return d},
 kumas(){const d=buf(.26);hit(d,0,.09,.5,[['bp',1500,.5]],.025);hit(d,.08,.1,.35,[['bp',2600,.6]],.03);return d},
 kazima(){const d=buf(.4);sweep(d,0,.16,u=>2400+900*u,.8,1.2);sweep(d,.18,.17,u=>2700+900*u,.8,1.2);grains(d,0,.34,16,2200,4800,.25);return d},
 tik(){const d=buf(.09);modes(d,0,[[1180,.8,.03],[1890,.4,.02]]);hit(d,0,.003,.25,[['hp',2000,.7]]);return d},
 // iki yumuşak tahta çan
 tamam(){const d=buf(1.2);for(const[t,f,a]of[[0,587,.8],[.15,880,.7]]){modes(d,t,[[f,1,.75],[f*3.93,.18,.18],[f*9.2,.05,.05]],a,0);hit(d,t,.004,.06,[['bp',1500,.8]])}return d},
 // silahlar
 yay(){const d=buf(.4);hit(d,0,.04,1.2,[['bp',210,1.2]],.001);hit(d,0,.02,.6,[['bp',560,1]],.0005);hit(d,0,.005,.6,[['bp',1600,.8]]);sweep(d,.01,.2,u=>2600-1500*u,.6,1,u=>(1-u)**2);return d},
 okyere(){const d=buf(.35);hit(d,0,.04,1,[['lp',260,.8]],.001);hit(d,0,.035,.5,[['bp',1100,.7]]);for(let i=0;i<5;i++)mode(d,.01+i*.024,190,.22*Math.pow(.65,i),.03);return d},
 oket(){const d=buf(.25);hit(d,0,.07,1,[['lp',210,.8]],.001);hit(d,0,.045,.5,[['bp',650,.8]]);hit(d,.004,.02,.2,[['bp',2000,.8]]);return d},
 savur(){const d=buf(.3);sweep(d,0,.26,u=>500+1700*Math.sin(Math.PI*Math.min(1,u*1.15)),1,1.6);return d},
 darbe(){const d=buf(.3);hit(d,0,.1,1,[['lp',170,.8]],.001);mode(d,0,72,.8,.12);hit(d,0,.05,.4,[['bp',850,.7]]);hit(d,.02,.09,.18,[['bp',2000,.5]],.02);return d},
 // olta
 firlat(){const d=buf(.95);sweep(d,0,.24,u=>700+2200*u,1,1.5);for(let t=.2,v=.011;t<.85;t+=v,v*=1.045)mode(d,t,R(2500,2900),.22*(1-t),.010);sweep(d,.22,.6,u=>3600-1400*u,.16,1.5,u=>1-u);return d},
 makara(){const d=buf(.34);for(let t=0;t<.32;t+=.027){hit(d,t,.003,.5,[['bp',3000,1]],.0002);mode(d,t,R(1750,1900),.4,.012)}return d},
 // kapı
 kapiac(){const d=buf(1.05);modes(d,0,[[1350,.5,.03],[2250,.3,.02]]);hit(d,0,.005,.4,[['bp',1800,.8]]);creak(d,.10,.75,30,58,.42,[340,610,1010,1720]);return d},
 kapikapa(){const d=buf(.95);creak(d,0,.42,52,36,.30,[340,610,1010,1720]);const t=.46;hit(d,t,.06,1.5,[['lp',260,.8]],.001);hit(d,t,.035,1,[['bp',480,.8]],.0005);hit(d,t,.012,.6,[['bp',1100,.7]]);modes(d,t+.07,[[1350,.45,.03],[2250,.25,.02]]);return d},
 // hayvanlar
 uluma(){const d=buf(4.2),k=R(.92,1.08);tone(d,0,3.1,u=>k*(u<.16?260+240*Math.sin(u/.16*1.57):u<.75?500+26*Math.sin(u*9):500-170*((u-.75)/.25)**1.4),[1,.34,.20,.07],.5,{vib:.006,vr:5.2,br:.10,env:u=>Math.min(1,u*5)*Math.min(1,(1-u)*4)});echo(d,.33,.30,900);echo(d,.61,.16,700);return d},
 hirlama(){const d=buf(1.1);voice(d,0,1.05,u=>74+16*Math.sin(u*5),[[320,2.2,1],[820,2.5,.6],[1650,2.5,.28]],1,{jit:.12,br:.35,am:27,amd:.55});return d},
 isirik(){const d=buf(.5);voice(d,0,.32,u=>135-40*u,[[480,2,1],[1150,2.2,.8],[2300,2,.4]],1,{jit:.16,br:.5,am:33,amd:.5});hit(d,.26,.006,.6,[['bp',1900,.8]]);return d},
 inleme(){const d=buf(.4);tone(d,0,.24,u=>980-480*u,[1,.5,.25],.7,{br:.2,vib:.02,vr:22});return d},
 homurtu(){const d=buf(.75);for(const[t,l]of[[0,.2],[.3,.26]])voice(d,t,l,u=>92-18*u,[[280,2,1],[700,2.4,.7],[1500,2.5,.3]],.9,{jit:.14,br:.45});return d},
 ciyak(){const d=buf(.75);voice(d,0,.65,u=>430+260*Math.sin(u*4)-160*u,[[1250,2.2,1],[2650,2.5,.8],[3600,2.5,.4]],1,{jit:.07,br:.25});return d},
 geyik(){const d=buf(.5);voice(d,0,.22,u=>390-130*u,[[850,1.8,1],[1700,2,.7],[2900,2,.3]],1,{jit:.06,br:.6});return echo(d,.14,.18,1500)},
 tavsan(){const d=buf(.35);for(const t of[0,.14])tone(d,t,.10,u=>2350-600*u,[1,.4,.15],.5,{br:.15});return d},
 kanat(){const d=buf(1.3),n=1.2*sr|0,s=new Float32Array(n);for(let i=0;i<n;i++){const t=i/sr;s[i]=R(-1,1)*Math.pow(.5+.5*Math.sin(TAU_*(15-3*t)*t),3)*Math.min(1,t*20)*Math.pow(1-i/n,1.2)}const a=filt(s.slice(),'bp',750,.6),b=filt(s,'bp',2400,.7);for(let i=0;i<n;i++)a[i]+=b[i]*.4;add(d,norm(a,.7),0);for(const t of[0,.16])voice(d,t,.11,u=>720-120*u,[[1300,2,1],[2500,2,.7]],.7,{br:.3,jit:.05});return d},
 // kuşlar
 k_otlegen(){const d=buf(2.2),f=R(1180,1420);tone(d,0,.85,()=>f,[1,.04],.5,{env:u=>u*u*Math.min(1,(1-u)*14)});const t=.92;tone(d,t,.10,u=>2100+1500*u,[1,.05],.6);tone(d,t+.13,.09,u=>3700-1300*u,[1,.05],.6);tone(d,t+.25,.20,u=>2300+900*Math.sin(u*3),[1,.05],.6);return d},
 k_bastankara(){const d=buf(1.5),f=R(3900,4500);for(let i=0;i<3;i++){tone(d,i*.42,.09,()=>f,[1],.45);tone(d,i*.42+.13,.17,()=>f*.79,[1],.45)}return d},
 k_serce(){const d=buf(1.2);let t=0;for(let i=0,n=3+R(4)|0;i<n;i++){const f=R(2900,4300),g=R(.75,1.3);tone(d,t,.07,u=>f*(1+(g-1)*u)+260*Math.sin(u*9),[1,.1],.45);t+=R(.12,.22)}return d},
 k_kumru(){const d=buf(2.2);for(const[t,l,f]of[[0,.28,470],[.36,.62,520],[1.1,.26,470],[1.46,.5,455]])tone(d,t,l,u=>f*(1+.03*Math.sin(u*3)),[1,.12],.5,{vib:.012,vr:17});return d},
 k_karga(){const d=buf(1.7);for(const t of[0,.55,1.1])voice(d,t,.34,u=>540-70*u,[[1150,2.4,1],[1750,2.6,.9],[2900,2.5,.35]],.8,{jit:.05,br:.45});return d},
 k_marti(){const d=buf(1.9);let t=0;for(const l of[.42,.26,.24,.22,.2]){tone(d,t,l,u=>1050+520*Math.sin(Math.min(1,u*1.5)*2.4),[1,.55,.35,.16],.35,{br:.15});t+=l+.07}return d},
 k_baykus(){const d=buf(2.6);for(const[t,l]of[[0,.5],[.85,.16],[1.07,.16],[1.4,.75]])tone(d,t,l,u=>372+10*Math.sin(u*3),[1,.10,.03],.5,{vib:.008,vr:8});return d}
};
S.k_otlegen.n=2;
// --- kesintisiz döngüler ---
const ns=n=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=R(-1,1);return d},band=(n,F,a)=>{const d=ns(n);for(const[t,f,q]of F)filt(d,t,f,q,1);const g=a/rms(d);for(let i=0;i<n;i++)d[i]*=g;return d};
const wrapAdd=(d,s,t0)=>{const o=t0*sr|0;for(let i=0;i<s.length;i++)d[(o+i)%d.length]+=s[i]};
const L={
 ruzgar(){const n=12*sr|0,a=band(n,[['lp',330,.6],['hp',60,.6]],.16),b=band(n,[['bp',620,1.4]],.05);for(let i=0;i<n;i++){const t=i/n*TAU_,g=.55+.28*Math.sin(t*2+1)+.17*Math.sin(t*5);a[i]=a[i]*g+b[i]*g*g}return a},
 yapraklar(){const n=10*sr|0,a=band(n,[['bp',3300,.5]],.10);for(let i=0;i<n;i++){const t=i/n*TAU_;a[i]*=.35+.65*Math.pow(.5+.5*Math.sin(t*3+Math.sin(t*2)*1.3),2)}return a},
 deniz(){const n=17*sr|0,lo=band(n,[['lp',330,.6]],.17),mi=band(n,[['bp',950,.5]],.15),hi=band(n,[['hp',2600,.6]],.07),o=new Float32Array(n);const W=[[0,5.9,1],[5.4,6.4,.75],[11.3,6.6,.9]];for(const[t0,l,a]of W){const m=l*sr|0,b=t0*sr|0;for(let i=0;i<m;i++){const u=i/m,j=(b+i)%n,r=u<.34?Math.pow(u/.34,2.2):Math.pow(1-(u-.34)/.66,1.7),f=u<.36?Math.pow(u/.36,5):Math.pow(1-(u-.36)/.64,1.3);o[j]+=a*(lo[j]*r+mi[j]*r*r+hi[j]*f)}}for(let i=0;i<n;i++)o[i]+=lo[i]*.16;return o},
 dere(){const n=8*sr|0,o=band(n,[['bp',700,.5]],.045),h=band(n,[['bp',2300,.6]],.018);for(let i=0;i<n;i++)o[i]+=h[i];for(let k=0;k<720;k++){const s=new Float32Array(R(.015,.05)*sr|0);bub(s,0,R(320,1700)*(R()<.2?1.5:1),Math.pow(R(),2.4)*.20,s.length/sr,R(.2,1.1));wrapAdd(o,s,R(8))}return o},
 selale(){const n=7*sr|0,a=band(n,[['lp',900,.5]],.13),b=band(n,[['bp',2400,.4]],.08);for(let i=0;i<n;i++)a[i]+=b[i];return a},
 ates(){const n=9*sr|0,o=band(n,[['lp',190,.7]],.07),h=band(n,[['bp',700,.5]],.015);for(let i=0;i<n;i++){const t=i/n*TAU_;o[i]=o[i]*(.75+.25*Math.sin(t*7)*Math.sin(t*3))+h[i]}for(let k=0;k<110;k++){const s=buf(.03),a=Math.pow(R(),3.2)*.85+.02;hit(s,0,R(.002,.009),a,[['bp',R(1100,4200),1.1]],.0002);if(a>.3)modes(s,0,[[R(500,900),.5,.02]],a);wrapAdd(o,s,R(9))}return o},
 yagmur(){const n=6*sr|0,o=band(n,[['bp',4200,.4]],.05),l=band(n,[['bp',1200,.5]],.02);for(let i=0;i<n;i++)o[i]+=l[i];for(let k=0;k<1500;k++){const s=buf(.008);hit(s,0,R(.0015,.004),Math.pow(R(),2)*.22,[['bp',R(1500,6000),1.3]],.0002);wrapAdd(o,s,R(6))}return o},
 cirit(){const n=8*sr|0,o=new Float32Array(n);for(const[f,per,a,ph]of[[4350,.8,.055,0],[4820,1,.035,.4],[3900,1.333,.028,.9]])for(let t=ph;t<8+ph-.001;t+=per)for(let k=0;k<3;k++){const b=((t+k*.045)%8)*sr|0,m=.034*sr|0;for(let i=0;i<m;i++){const u=i/m;o[(b+i)%n]+=Math.sin(TAU_*f*i/sr)*a*Math.sin(Math.PI*u)*(.7+.3*Math.sin(u*40))}}return o},
 sualti(){const n=8*sr|0,o=band(n,[['lp',170,.7]],.16);for(let k=0;k<26;k++){const s=buf(.12);bub(s,0,R(160,420),R(.02,.10),.11,.9);wrapAdd(o,s,R(8))}return o}
};
return{S,L,sr:x=>{sr=x},norm,names:Object.keys(S),loops:Object.keys(L)}})();
if(typeof module!=='undefined')module.exports=SY;
