/* The Global Infracom mark: the animation, and Metatron's Cube you can open by hand.
   The animation is Brian's own (GI Mark in Motion, concept D, October 2026), with a longer look at the cube. */
(function () {
const NS='http://www.w3.org/2000/svg',GOLD='#F4C468',HOT='#FFF3D6';
const TAU=Math.PI*2,DEG=Math.PI/180;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const lerp=(a,b,u)=>a+(b-a)*u;
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const eo=x=>1-Math.pow(1-x,3);
const back=x=>{if(x<=0)return 0;const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const frac=x=>((x%1)+1)%1;
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}

/* Spec geometry: 120 viewBox, flat-top hexagon r38 at C(60,60) */
const C=[60,60];
const hexPt=(r,k)=>[60+r*Math.cos(k*Math.PI/3),60+r*Math.sin(k*Math.PI/3)];
const V=[0,1,2,3,4,5].map(k=>hexPt(38,k));
const I=[0,1,2,3,4,5].map(k=>hexPt(19,k));
const G_D='M79 27.09 L41 27.09 L22 60 L41 92.91 L79 92.91 L98 60 L72 60';
const poly=pts=>'M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' L')+' Z';

function drawP(e,p,rev,op){e.style.strokeDasharray='1 2';e.style.strokeDashoffset=rev?(p-1):(1-p);e.style.opacity=p>.003?(op==null?1:op):0;}
function cometAt(e,u,len,op){e.style.strokeDasharray=len+' 3';e.style.strokeDashoffset=-(u-len);e.style.opacity=op;}
function mixCol(u){const a=[243,239,229],b=[244,196,104];return `rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],u))).join(',')})`;}

function makeStage(host,id,label){
  const svg=el('svg',{viewBox:window.innerWidth<700?'95 -30 210 285':'0 0 400 225',role:'img','aria-label':label,preserveAspectRatio:'xMidYMid slice'});
  const defs=el('defs',null,svg);
  const bg=el('radialGradient',{id:id+'bg',cx:'50%',cy:'44%',r:'72%'},defs);
  [['0','#132B50'],['.5','#0B1B33'],['1','#060D1B']].forEach(([o,c])=>el('stop',{offset:o,'stop-color':c},bg));
  const fd=el('radialGradient',{id:id+'fd',cx:'50%',cy:'45%',r:'55%'},defs);
  el('stop',{offset:'0','stop-color':'#fff','stop-opacity':'1'},fd);el('stop',{offset:'1','stop-color':'#fff','stop-opacity':'0'},fd);
  const mk=el('mask',{id:id+'mk'},defs);el('rect',{width:400,height:225,fill:`url(#${id}fd)`},mk);
  const pat=el('pattern',{id:id+'gr',width:16,height:16,patternUnits:'userSpaceOnUse'},defs);
  el('path',{d:'M16 0H0V16',fill:'none',stroke:GOLD,'stroke-width':.35},pat);
  const gl=el('filter',{id:id+'gl',filterUnits:'userSpaceOnUse',x:-300,y:-300,width:900,height:900},defs);
  el('feGaussianBlur',{stdDeviation:1.6},gl);
  const sf=el('filter',{id:id+'sf',filterUnits:'userSpaceOnUse',x:-300,y:-300,width:900,height:900},defs);
  el('feGaussianBlur',{stdDeviation:5},sf);
  el('rect',{x:-200,y:-200,width:800,height:700,fill:'#0b1b33'},svg);
  el('rect',{width:400,height:225,fill:`url(#${id}gr)`,mask:`url(#${id}mk)`,opacity:.09},svg);
  const world=el('g',null,svg),mark=el('g',null,svg);
  const wg=el('g',null,svg);
  const a=el('text',{x:200,y:157,'text-anchor':'middle',class:'wm wm-a'},wg);a.textContent='GLOBAL';
  const b=el('text',{x:200,y:168.4,'text-anchor':'middle',class:'wm wm-b'},wg);b.textContent='INFRACOM';
  host.appendChild(svg);
  return {svg,defs,world,mark,wm:{a,b},id};
}
function setMark(S,cx,cy,s){S.mark.setAttribute('transform',`translate(${cx} ${cy}) scale(${s}) translate(-60 -60)`);}
function renderWM(W,t,t0){
  const pa=eo(seg(t,t0,t0+1)),pb=eo(seg(t,t0+.18,t0+1.18));
  const la=lerp(.75,.3,pa),lb=lerp(.5,.185,pb);
  W.a.style.letterSpacing=la+'em';W.a.setAttribute('x',(200+la*9/2).toFixed(2));W.a.style.opacity=pa;
  W.b.style.letterSpacing=lb+'em';W.b.setAttribute('x',(200+lb*11.7/2).toFixed(2));W.b.style.opacity=pb;
}
function buildMark(g,id){
  const M={};
  const web=el('g',{fill:'none',stroke:GOLD,'stroke-width':.9,'stroke-linecap':'round','stroke-linejoin':'round'},g);
  M.hexA=el('path',{d:poly([V[0],V[2],V[4]]),pathLength:1},web);
  M.hexB=el('path',{d:poly([V[1],V[3],V[5]]),pathLength:1},web);
  M.inner=el('path',{d:poly(I),pathLength:1},web);
  M.anti=[1,3,5].map(k=>{const a=hexPt(10,k);return el('line',{x1:a[0],y1:a[1],x2:V[k][0],y2:V[k][1],pathLength:1},web);});
  const st=el('g',{fill:'none',stroke:GOLD,'stroke-width':2,'stroke-linecap':'round'},g);
  M.struts=[2,4].map(k=>{const a=hexPt(10,k);return el('line',{x1:a[0],y1:a[1],x2:V[k][0],y2:V[k][1],pathLength:1},st);});
  const gAttr={d:G_D,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',pathLength:1};
  M.gGlow=el('path',{...gAttr,stroke:GOLD,'stroke-width':5,filter:`url(#${id}gl)`},g);
  M.G=el('path',{...gAttr,stroke:GOLD,'stroke-width':3.2},g);
  M.comet=el('path',{...gAttr,stroke:HOT,'stroke-width':3.4,filter:`url(#${id}gl)`},g);
  M.nodes=V.map(p=>el('circle',{cx:p[0],cy:p[1],r:3.4,fill:GOLD},g));
  M.halo=el('circle',{cx:60,cy:60,r:8.5,fill:'none',stroke:GOLD,'stroke-width':.6},g);
  M.ring=el('circle',{cx:60,cy:60,r:8.5,fill:'none',stroke:GOLD,'stroke-width':1,pathLength:1,transform:'rotate(-90 60 60)'},g);
  M.bGlow=el('circle',{cx:60,cy:60,r:7,fill:GOLD,filter:`url(#${id}sf)`},g);
  M.bindu=el('circle',{cx:60,cy:60,r:4.6,fill:GOLD},g);
  M.comet.style.opacity=0;M.halo.style.opacity=0;M.bGlow.style.opacity=0;
  return M;
}
/* Idle state after the intro: a data packet runs the G, the bindu breathes */
function idle(M,tau,period){
  const u=(tau%period)/1.5;
  if(u<1)cometAt(M.comet,lerp(0,1.07,eio(u)),.07,Math.sin(Math.PI*u)*.95);else M.comet.style.opacity=0;
  const h=((tau+period/2)%period)/1.6;
  if(h<1){M.halo.setAttribute('r',8.5+eo(h)*12);M.halo.style.opacity=(1-h)*.5;}else M.halo.style.opacity=0;
}

/* ---------- D · Earth to Cube ---------- */
function VD(host){
  const S=makeStage(host,'d','A globe tilts to its pole, its sites become the 13 nodes of Metatron’s Cube, and the cube resolves into the Global Infracom mark');
  const D=6.8;
  const sh=el('radialGradient',{id:'dsh',cx:'42%',cy:'36%',r:'70%'},S.defs);
  el('stop',{offset:'0','stop-color':'#1E3E70','stop-opacity':'.55'},sh);el('stop',{offset:'1','stop-color':'#0B1B33','stop-opacity':'0'},sh);
  const g=S.mark;
  const globe=el('g',null,g);
  el('circle',{cx:60,cy:60,r:38,fill:'url(#dsh)'},globe);
  const ll=(lat,lon)=>{const p=lat*DEG,l=lon*DEG;return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)];};
  const N=72,lines=[];
  const backG=el('g',{fill:'none',stroke:GOLD,'stroke-width':.4},globe),frontG=el('g',{fill:'none',stroke:GOLD,'stroke-width':.5,'stroke-linecap':'round'},globe);
  [0,30,60,90,120,150].forEach(L=>{const e=[Math.sin(L*DEG),0,Math.cos(L*DEG)],v=[];for(let i=0;i<=N;i++){const u=i/N*TAU;v.push([Math.cos(u)*e[0],Math.sin(u),Math.cos(u)*e[2]]);}lines.push({v,keep:L%60===30});});
  [-60,-30,0,30,60].forEach(f=>{const v=[];for(let i=0;i<=N;i++)v.push(ll(f,i/N*360));lines.push({v,keep:f===0||f===60});});
  lines.forEach(L=>{L.b=el('path',null,backG);L.f=el('path',null,frontG);});
  el('circle',{cx:60,cy:60,r:38,fill:'none',stroke:GOLD,'stroke-width':.7,opacity:.55},globe);
  // sites: 0 pole, 1..6 sixtieth parallel, 7..12 equator; seen from the pole these are exactly the cube's 13 nodes
  const sites=[ll(90,0)];
  for(let j=0;j<6;j++)sites.push(ll(60,90-60*j));
  for(let j=0;j<6;j++)sites.push(ll(0,90-60*j));
  [[38,-97],[-15,-50],[47,12],[2,104],[-26,134],[25,55],[35,139],[-34,18],[64,-20]].forEach(([a,b])=>sites.push(ll(a,b)));
  const arcG=el('g',{fill:'none',stroke:GOLD,'stroke-width':.6,'stroke-linecap':'round'},globe);
  const arcs=[[13,14],[14,20],[15,16],[16,19],[17,19],[18,13],[19,21],[15,21],[2,15],[8,17],[11,13],[5,20],[16,18],[9,14]].map(([i,j],n)=>{
    const a=sites[i],b=sites[j],w=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),S2=Math.sin(w)||1;
    const at=u=>{const s1=Math.sin((1-u)*w)/S2,s2=Math.sin(u*w)/S2,h=1+.17*Math.sin(Math.PI*u);return [(s1*a[0]+s2*b[0])*h,(s1*a[1]+s2*b[1])*h,(s1*a[2]+s2*b[2])*h];};
    const smp=[];for(let i=0;i<=28;i++)smp.push(at(i/28));
    return {at,smp,a0:.3+n*.1,off:n*.29,e:el('path',null,arcG),p:el('circle',{r:1.1,fill:HOT},globe)};
  });
  const siteDots=sites.map((_,k)=>el('circle',{r:k===0?1.6:1.4,fill:k<13?GOLD:'#F3EFE5'},globe));
  // the cube
  const nodes=[C,...I,...V];
  const fol=nodes.map(p=>el('circle',{cx:p[0],cy:p[1],r:9.5,fill:'none',stroke:GOLD,'stroke-width':.45,pathLength:1,transform:`rotate(-90 ${p[0]} ${p[1]})`},g));
  const pairs=[];
  for(let i=0;i<13;i++)for(let j=i+1;j<13;j++){const a=nodes[i],b=nodes[j];pairs.push({a,b,len:Math.hypot(a[0]-b[0],a[1]-b[1])});}
  pairs.sort((p,q)=>p.len-q.len);
  const net=el('g',{stroke:GOLD,'stroke-width':.5,'stroke-linecap':'round'},g);
  pairs.forEach(p=>p.e=el('line',{x1:p.a[0],y1:p.a[1],x2:p.b[0],y2:p.b[1],pathLength:1},net));
  const pk=[5,12,20,31,40,47,55,63,70,77].map((pi,m)=>({pr:pairs[pi],off:m*.137,dir:m%2,e:el('circle',{r:1.1,fill:HOT},g)}));
  const shock=el('circle',{cx:60,cy:60,r:8.5,fill:'none',stroke:GOLD,'stroke-width':.8},g);
  const M=buildMark(g,'d');
  const innerDots=I.map(p=>el('circle',{cx:p[0],cy:p[1],r:1.4,fill:GOLD},g));
  // the cube gets three seconds of its own before it lets the G out
  const HOLD=3,AT=4.62;
  function render(real){
    const t=real<AT?real:real<AT+HOLD?AT:real-HOLD;
    const tt=Math.min(t,D);
    const tilt=lerp(16,90,eio(seg(tt,1.9,3.4)))*DEG,spin=-150*Math.pow(1-seg(tt,0,3.4),2)*DEG;
    const zs=eio(seg(tt,2.3,3.6));setMark(S,200,lerp(108,96,zs),lerp(2.05,1.3,zs));
    const cs=Math.cos(spin),ss=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
    const P3=v=>{const x=v[0]*cs+v[2]*ss,z=-v[0]*ss+v[2]*cs,y=v[1],y2=y*ct-z*st,z2=y*st+z*ct;return [60+38*x,60-38*y2,z2];};
    const out=seg(tt,3.4,3.95),hand=seg(tt,3.35,3.7);
    globe.style.opacity=eo(seg(tt,0,.6))*(1-out);
    if(out<1){
      const fade=1-seg(tt,2.0,2.9);
      lines.forEach(L=>{
        let f='',b='',pf=false,pb=false;
        for(const v of L.v){const p=P3(v),c=p[0].toFixed(2)+' '+p[1].toFixed(2);if(p[2]>=0){f+=(pf?'L':'M')+c;pf=true;pb=false;}else{b+=(pb?'L':'M')+c;pb=true;pf=false;}}
        L.f.setAttribute('d',f);L.b.setAttribute('d',b);
        const k=L.keep?1:fade;L.f.style.opacity=.42*k;L.b.style.opacity=.1*k*fade;
      });
      const aOut=1-seg(tt,2.0,2.7);
      const visible=p=>p[2]>=0||Math.hypot(p[0]-60,p[1]-60)>38;
      arcs.forEach(A=>{
        const pd=eio(seg(tt,A.a0,A.a0+.5));let d='',on=false;
        if(pd>0&&aOut>0)for(let i=0;i<A.smp.length;i++){if(i/(A.smp.length-1)>pd+1e-6)break;const p=P3(A.smp[i]);if(visible(p)){d+=(on?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2);on=true;}else on=false;}
        A.e.setAttribute('d',d);A.e.style.opacity=.75*aOut;
        if(pd>=1&&aOut>0){const p=P3(A.at(frac((tt-A.a0-.5)*.85+A.off)));A.p.setAttribute('cx',p[0]);A.p.setAttribute('cy',p[1]);A.p.style.opacity=visible(p)?aOut:0;}else A.p.style.opacity=0;
      });
      siteDots.forEach((c,k)=>{const p=P3(sites[k]);c.setAttribute('cx',p[0].toFixed(2));c.setAttribute('cy',p[1].toFixed(2));c.style.opacity=smooth(-.08,.1,p[2])*(k<13?1:1-seg(tt,2.2,2.9));});
    }
    // cube
    const cubeOut=1-seg(tt,4.7,5.4);
    fol.forEach((c,k)=>drawP(c,eio(seg(tt,3.45+k*.04,3.95+k*.04)),false,.62*cubeOut));
    pairs.forEach((p,n)=>{const a=3.5+n*.008;drawP(p.e,eio(seg(tt,a,a+.4)),false,.85*cubeOut);});
    const pkOp=smooth(3.9,4.1,tt)*(1-smooth(4.7,5.0,tt));
    pk.forEach(o=>{let u=frac((real-3.9)*.8+o.off);if(o.dir)u=1-u;o.e.setAttribute('cx',lerp(o.pr.a[0],o.pr.b[0],u));o.e.setAttribute('cy',lerp(o.pr.a[1],o.pr.b[1],u));o.e.style.opacity=pkOp;});
    // nodes: globe sites hand off to cube nodes, then resolve to the mark
    const grow=seg(tt,3.4,3.8),rv=eio(seg(tt,4.8,5.3));
    const nr=lerp(1.4,2,grow);
    M.nodes.forEach(n=>{n.setAttribute('r',lerp(nr,3.4,rv).toFixed(2));n.style.opacity=hand;});
    innerDots.forEach(c=>{c.setAttribute('r',(nr*(1-eio(seg(tt,4.8,5.2)))).toFixed(2));c.style.opacity=hand;});
    M.bindu.setAttribute('r',(tt<5.6?lerp(1.6,2,grow):lerp(2,4.6,back(seg(tt,5.6,5.9)))).toFixed(2));M.bindu.style.opacity=hand;
    // the mark
    const wo=.5*eio(seg(tt,4.6,5.3));
    [M.hexA,M.hexB,M.inner,...M.anti].forEach(e=>drawP(e,1,false,wo));
    M.struts.forEach((e,i)=>drawP(e,eio(seg(tt,4.8+i*.08,5.25+i*.08)),false,.6));
    const pg=eio(seg(tt,4.75,5.6));
    drawP(M.G,pg,false,1);drawP(M.gGlow,pg,false,.75*(1-seg(tt,5.65,6.4)));
    cometAt(M.comet,pg,.08,(pg>0&&pg<1)?1:0);
    drawP(M.ring,eio(seg(tt,5.6,6.0)),false,1);
    const fl=smooth(5.55,5.68,tt)*(1-smooth(5.7,6.5,tt));M.bGlow.setAttribute('r',7+fl*6);M.bGlow.style.opacity=fl;
    const sd=seg(tt,5.6,6.6);shock.setAttribute('r',8.5+eo(sd)*40);shock.style.opacity=(sd>0&&sd<1)?(1-sd)*.45:0;
    M.halo.style.opacity=0;
    renderWM(S.wm,tt,5.8);
    if(t>D)idle(M,t-D,3.4);
  }
  return {D:D+HOLD,render};
}


/* Drag to open the cube: 0 is thirteen circles and seventy-eight lines, 1 is the mark */
function cube(host){
  const svg=el('svg',{viewBox:'2 2 116 116',role:'img','aria-label':'Metatron’s Cube: thirteen circles joined by seventy-eight lines, opening into a G'},host);
  const defs=el('defs',null,svg),gl=el('filter',{id:'xgl',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs);el('feGaussianBlur',{stdDeviation:1.6},gl);
  const sf=el('filter',{id:'xsf',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs);el('feGaussianBlur',{stdDeviation:4},sf);
  const g=el('g',null,svg),nodes=[C,...I,...V],pairs=[];
  const rings=nodes.map(p=>el('circle',{cx:p[0],cy:p[1],r:9.5,fill:'none',stroke:GOLD,'stroke-width':.5,pathLength:1,transform:`rotate(-90 ${p[0]} ${p[1]})`},g));
  for(let i=0;i<13;i++)for(let j=i+1;j<13;j++)pairs.push(el('line',{x1:nodes[i][0],y1:nodes[i][1],x2:nodes[j][0],y2:nodes[j][1],stroke:GOLD,'stroke-width':.42,'stroke-linecap':'round',pathLength:1},g));
  const M=buildMark(g,'x'),dots=I.map(p=>el('circle',{cx:p[0],cy:p[1],r:1.9,fill:GOLD},g));
  function set(u){
    const o=1-seg(u,.1,.7),k=eio(seg(u,.25,.95));
    rings.forEach((r,i)=>drawP(r,1-seg(u,i*.03,.5+i*.03),false,.75*o));
    pairs.forEach((p,i)=>drawP(p,1-eio(seg(u,.05+(i*37%78)/78*.35,.35+(i*37%78)/78*.45)),false,.8));
    [M.hexA,M.hexB,M.inner,...M.anti].forEach(e=>drawP(e,1,false,.5*k));M.struts.forEach(e=>drawP(e,k,false,.6));
    drawP(M.G,k,false,1);drawP(M.gGlow,k,false,.6*k*(1-seg(u,.95,1)));cometAt(M.comet,k,.08,k>0&&k<1?1:0);
    M.nodes.forEach(n=>n.setAttribute('r',lerp(1.9,3.4,k)));dots.forEach(d=>d.setAttribute('r',1.9*(1-k)));
    M.bindu.setAttribute('r',lerp(1.9,4.6,k));drawP(M.ring,eio(seg(u,.7,1)),false,1);
  }
  set(0);return {set};
}
window.GI={film:VD,cube};
})();
