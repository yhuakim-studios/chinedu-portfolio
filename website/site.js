{
const $=id=>document.getElementById(id),home=$('home'),about=$('about');
const q=(s,r=document)=>[...r.querySelectorAll(s)],by=id=>document.querySelector(`[data-id="${id}"]`);
const title=document.title,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,G=window.gsap&&window.ScrollTrigger&&!calm;
if(G){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}
const phone=matchMedia('(max-width:1023px)');
let ctx=null,view='',liquid=null;

/* ---------- navigation: #about is its own page, other hashes are homepage sections ---------- */
function goTo(id,smooth){
  const t=id&&id!=='home'&&q(`[data-sec="${id}"]`,home).find(e=>e.offsetParent);
  scrollTo({top:t?t.getBoundingClientRect().top+scrollY:0,behavior:smooth&&!calm?'smooth':'instant'});
}
function show(){
  const id=location.hash.slice(1),v=id==='about'?'about':'home';
  closeMenu();
  if(v===view){goTo(id,true);return}
  view=v;home.hidden=v!=='home';about.hidden=v!=='about';document.title=v==='about'?'About Chinedu':title;
  if(ctx){ctx.revert();ctx=null}
  goTo(id,false);start(v);
}
const menus=[['menu','links'],['menu2','links2']].map(p=>p.map($));
function closeMenu(){menus.forEach(([m,l])=>{l.classList.remove('open');m.setAttribute('aria-expanded','false')})}
menus.forEach(([m,l])=>m.addEventListener('click',()=>m.setAttribute('aria-expanded',l.classList.toggle('open'))));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let busy=false,tt;
function travel(id){ // curtain that sweeps between the two pages
  if(busy)return;
  if(!G){location.hash=id;return}
  busy=true;$('wipe').firstChild.textContent=id==='about'?'My journey':id==='work'?'My work':id==='contact'?'Say hello':'Chinedu';
  gsap.timeline({onComplete(){busy=false}})
    .set('#wipe',{visibility:'visible',clipPath:'ellipse(90% 0% at 50% 100%)'}).set('#wipe b',{yPercent:70,opacity:0,rotate:3})
    .to('#wipe',{clipPath:'ellipse(150% 130% at 50% 100%)',duration:.8,ease:'power3.inOut'})
    .to('#wipe b',{yPercent:0,opacity:1,rotate:0,duration:.6,ease:'power3.out'},'-=.35')
    .add(()=>{location.hash=id},'+=.15').to('#wipe b',{yPercent:-70,opacity:0,duration:.4,ease:'power2.in'},'+=.12')
    .set('#wipe',{clipPath:'ellipse(150% 130% at 50% 0%)'}).to('#wipe',{clipPath:'ellipse(90% 0% at 50% 0%)',duration:.8,ease:'power3.inOut'}).set('#wipe',{visibility:'hidden'});
}
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
addEventListener('click',e=>{
  const s=e.target.closest('[data-soon]');if(s){toast(`The ${s.dataset.soon} case study is coming soon`);return}
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  const id=a.hash.slice(1);
  if((id==='about')!==(view==='about')){e.preventDefault();travel(id)}
  else if(a.hash===location.hash){e.preventDefault();show()}
});
addEventListener('hashchange',show);

/* ---------- motion ---------- */
function split(el){ // wraps words so each can rise from behind a mask; keeps the line breaks
  if(el.dataset.split)return q('.w>span',el);
  el.dataset.split=1;el.setAttribute('aria-label',el.textContent);
  const walk=n=>{for(const c of[...n.childNodes]){
    if(c.nodeType===3){const f=document.createDocumentFragment();
      for(const p of c.data.split(/(\s+)/)){if(!p)continue;if(/^\s+$/.test(p)){f.append(p);continue}
        const o=document.createElement('span'),i=document.createElement('span');o.className='w';o.ariaHidden='true';i.textContent=p;o.append(i);f.append(o)}
      c.replaceWith(f)}else walk(c)}};
  walk(el);return q('.w>span',el);
}
const rise=(els,trigger,o={})=>gsap.from(els,{yPercent:115,rotate:4,duration:1,ease:'power4.out',stagger:.07,...o,scrollTrigger:trigger&&{trigger,start:'top 88%',once:true}});
const on=(trigger,start='top 82%',x={})=>({trigger,start,once:true,...x});
const inBand=(root,a,b)=>q('.t,.b,.i,.tag',root).filter(e=>{const y=parseFloat(e.style.top)*14.4;return y>=a&&y<b});

function start(v){
  if(liquid){liquid.stop();if(v==='home'&&!phone.matches)liquid.go()}
  if(!G)return;
  const root=v==='home'?home:about;
  ctx=gsap.context(()=>{phone.matches?small(root):v==='home'?bigHome():bigAbout()});
  ScrollTrigger.refresh();
}
function small(root){
  const m=root.querySelector('.mob');
  q('h1,h2',m).forEach(h=>gsap.from(h,{y:36,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:h.tagName==='H1'?null:on(h,'top 92%')}));
  q('.job>div,.focus>div,.why>div,.quotes figure,.srow>div',m).forEach(e=>gsap.from(e,{y:50,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:on(e,'top 92%')}));
  q('.job>img,.srow>img',m).forEach((e,i)=>gsap.from(e,{clipPath:i%2?'inset(0 0 0 100% round 20px)':'inset(0 100% 0 0 round 20px)',duration:1.1,ease:'power3.inOut',scrollTrigger:on(e,'top 88%')}));
  q('.mosm img,.trim img',m).forEach((e,i)=>gsap.from(e,{scale:.6,rotate:i%2?12:-12,opacity:0,duration:.9,delay:i%3*.08,ease:'back.out(1.5)',scrollTrigger:on(e,'top 94%')}));
}
function tilt(el,max=9){ // card leans toward the cursor in 3D
  const rx=gsap.quickTo(el,'rotationX',{duration:.5,ease:'power3'}),ry=gsap.quickTo(el,'rotationY',{duration:.5,ease:'power3'});
  gsap.set(el,{transformPerspective:900});
  const mv=e=>{const r=el.getBoundingClientRect();ry(((e.clientX-r.left)/r.width-.5)*max*2);rx(-((e.clientY-r.top)/r.height-.5)*max*2)},out=()=>{rx(0);ry(0)};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerleave',out);
}
function bigHome(){
  const s=home.querySelector('.stage');
  // hero entrance
  const intro=gsap.timeline({defaults:{ease:'power4.out'}});
  intro.from(split(by('1112:2028')),{yPercent:120,rotate:6,duration:1.2,stagger:.07},.15)
    .from('.face',{x:90,opacity:0,rotationY:-28,transformPerspective:1100,duration:1.5},.25)
    .from([by('1112:2009'),by('1112:2011'),by('1112:2030')],{y:28,opacity:0,duration:.9,stagger:.1},.55)
    .from([by('1112:2032'),by('I1112:2032;3:1050'),by('I1112:2032;642:1484')],{y:28,opacity:0,duration:.9},.85)
    .from([by('1112:2034'),by('1112:2053'),by('1112:2055'),by('1112:2058')],{y:20,opacity:0,duration:.8,stagger:.05},1);
  gsap.to(by('1112:2011'),{rotate:22,transformOrigin:'70% 80%',duration:.28,yoyo:true,repeat:7,delay:1.5,ease:'sine.inOut'});
  // portrait drifts with the cursor
  const fx=gsap.quickTo('.face','xPercent',{duration:1,ease:'power3'}),fy=gsap.quickTo('.face','yPercent',{duration:1,ease:'power3'});
  s.addEventListener('pointermove',e=>{if(scrollY<innerHeight&&!intro.isActive()){fx((e.clientX/innerWidth-.5)*-4);fy((e.clientY/innerHeight-.5)*-3)}});
  q('.hd',s).forEach(h=>rise(split(h),h));
  // project cards wipe open, then tilt in 3D
  q('.job',s).forEach((j,i)=>{gsap.from(j,{clipPath:i%2?'inset(0 0 0 100%)':'inset(0 100% 0 0)',duration:1.3,ease:'power4.inOut',scrollTrigger:on(j,'top 78%')});gsap.from(j,{scale:1.12,duration:1.6,ease:'power3.out',scrollTrigger:on(j,'top 78%')});tilt(j)});
  [[1230,1475],[1690,1935],[2150,2395]].forEach(([a,b])=>{const g=inBand(s,a,b).filter(e=>!e.classList.contains('job'));gsap.from(g,{y:46,opacity:0,duration:.9,stagger:.08,ease:'power3.out',scrollTrigger:on(g[0],'top 82%')})});
  // cards carry their contents with them
  q('.card',s).forEach(c=>{
    const x=parseFloat(c.style.left),y=parseFloat(c.style.top),w=parseFloat(c.style.width),h=parseFloat(c.style.height);
    const g=q('.t,.i',s).filter(e=>{const a=parseFloat(e.style.left),b=parseFloat(e.style.top);return a>=x&&a<x+w&&b>=y&&b<y+h});
    gsap.from([c,...g],{y:70,opacity:0,duration:1,ease:'power3.out',delay:x/100*.45,scrollTrigger:on(c,'top 90%')});
  });
  const p=by('759:2089');gsap.from(p,{scale:0,rotate:-40,duration:1.3,ease:'elastic.out(1,.5)',scrollTrigger:on(p,'top 88%')});
  gsap.to(p,{y:-14,duration:1.6,yoyo:true,repeat:-1,ease:'sine.inOut',delay:1.4});
}
function bigAbout(){
  const s=about.querySelector('.stage'),vw=document.documentElement.clientWidth/100,L=e=>parseFloat(e.style.left),T=e=>parseFloat(e.style.top),W=e=>parseFloat(e.style.width),H=e=>parseFloat(e.style.height);
  const mos=q('.mos',s);
  // photos start as one messy pile in the middle, then deal out into the mosaic
  gsap.from(split(s.querySelector('.ttl')),{yPercent:120,rotate:6,duration:1.2,stagger:.1,ease:'power4.out',delay:.2});
  gsap.from(by('745:1899'),{y:34,opacity:0,duration:1.1,delay:.45,ease:'power3.out'});
  const cx=49,cy=82;
  gsap.from(mos,{x:(i,e)=>(cx-L(e)-W(e)/2)*vw,y:(i,e)=>(cy-T(e)-H(e)/2)*vw,rotate:i=>[-14,9,17,-8,4][i],scale:.62,duration:1.5,stagger:.07,ease:'expo.inOut',scrollTrigger:on(mos[0],'top 88%')});
  gsap.from(mos,{opacity:0,duration:.35,scrollTrigger:on(mos[0],'top 88%')});
  mos.forEach(e=>tilt(e,7));
  // the quote lights up word by word as you scroll
  const qu=s.querySelector('.quote'),bar=s.querySelector('.bar1');
  gsap.from(bar,{scaleY:0,transformOrigin:'50% 0%',ease:'none',scrollTrigger:{trigger:bar,start:'top 82%',end:'top 38%',scrub:.4}});
  gsap.from(split(qu),{opacity:.12,stagger:.5,ease:'none',scrollTrigger:{trigger:qu,start:'top 82%',end:'top 38%',scrub:.4}});
  // the story reads itself in
  q('.sub',s).forEach(h=>rise(split(h),h));
  ['I751:1967;745:1899','I751:2013;745:1899'].map(by).forEach(p=>gsap.from(split(p),{opacity:.16,stagger:.05,ease:'none',scrollTrigger:{trigger:p,start:'top 84%',end:'bottom 72%',scrub:.4}}));
  const b=[by('781:1860'),by('I781:1860;3:1050'),by('I781:1860;642:1484')];gsap.from(b,{y:24,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:on(b[0],'top 92%')});
  const tri=q('.tri',s).sort((a,c)=>L(a)-L(c));tri.forEach((e,i)=>{gsap.from(e,{x:(1-i)*29*vw,y:8*vw,rotate:(i-1)*16,opacity:0,duration:1.4,ease:'power4.out',scrollTrigger:on(tri[0],'top 84%')});tilt(e,8)});
  // each hobby: photo wipes open and drifts, pink word types on
  const im=q('.sidei',s),hd=q('.side',s),tx=q('.sidep',s);
  im.forEach((e,i)=>{
    gsap.fromTo(e,{clipPath:i%2?'inset(100% 0 0 0 round 20px)':'inset(0 0 100% 0 round 20px)'},{clipPath:'inset(0% 0 0% 0 round 20px)',duration:1.3,ease:'power4.inOut',scrollTrigger:on(e,'top 76%')});
    gsap.from(e,{scale:.86,rotate:i%2?6:-6,duration:1.5,ease:'power3.out',scrollTrigger:on(e,'top 76%')});tilt(e,9);
    const h=hd[i];rise(split(h),h,{stagger:.09});
    const pink=h.querySelector('i');if(pink)gsap.from(pink,{color:'#fff',duration:1.4,delay:.7,scrollTrigger:on(h,'top 88%')});
    gsap.from(tx[i],{x:-46,opacity:0,duration:1,delay:.2,ease:'power3.out',scrollTrigger:on(tx[i],'top 90%')});
  });
}

/* ---------- liquid hero: the original artwork, rippling around the cursor ---------- */
function makeLiquid(){
  const bg=by('1112:2005');if(!bg||!window.THREE||!window.HERO_TEXTURE||calm)return null;
  let r;try{r=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'})}catch{return null}
  const c=r.domElement;c.id='liquid';c.setAttribute('aria-hidden','true');c.style.opacity=0;c.style.transition='opacity .8s';bg.after(c);
  const N=12,trail=Array.from({length:N},()=>new THREE.Vector3(-9,-9,0)),U={tex:{value:null},t:{value:0},trail:{value:trail},asp:{value:1440/941},ta:{value:1440/810}};
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D tex;uniform float t,asp,ta;uniform vec3 trail[${N}];
  void main(){vec2 p=v;p+=.006*vec2(sin(v.y*7.+t*.55)+sin(v.y*3.-t*.4+v.x*4.),cos(v.x*6.-t*.5)+sin(v.x*4.+t*.35+v.y*5.));
  float glow=0.;for(int i=0;i<${N};i++){vec2 d=(v-trail[i].xy)*vec2(asp,1.);float l=length(d),a=trail[i].z;float ring=sin(l*34.-(1.-a)*9.)*exp(-l*8.)*a;p+=normalize(d+1e-4)*ring*.012/vec2(asp,1.);glow+=exp(-l*l*30.)*a*.09;}
  vec2 q=p;if(ta>asp)q.x=(p.x-.5)*asp/ta+.5;else q.y=(p.y-.5)*ta/asp+.5;
  vec3 k=vec3(texture2D(tex,q+vec2(.0025*glow*8.,0.)).r,texture2D(tex,q).g,texture2D(tex,q-vec2(.0025*glow*8.,0.)).b);
  gl_FragColor=vec4(k*(.22+glow),1.);}`})));
  const size=()=>{const w=bg.offsetWidth;if(w){r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(w,bg.offsetHeight,false)}};
  let raf=0,last=0,k=0;
  addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();if(!raf||e.timeStamp-last<45||e.clientY>b.bottom)return;last=e.timeStamp;trail[k=(k+1)%N].set((e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height,1)});
  addEventListener('resize',size);
  const loop=n=>{raf=requestAnimationFrame(loop);if(scrollY>bg.offsetHeight||document.hidden)return;U.t.value=n/1000;trail.forEach(p=>p.z*=.972);r.render(scene,cam)};
  const im=new Image;im.onload=()=>{const x=new THREE.Texture(im);x.minFilter=THREE.LinearFilter;x.generateMipmaps=false;x.needsUpdate=true;U.tex.value=x;c.style.opacity=1};im.src=window.HERO_TEXTURE;
  return{go(){size();if(!raf)raf=requestAnimationFrame(loop)},stop(){cancelAnimationFrame(raf);raf=0}};
}
try{liquid=makeLiquid()}catch(e){liquid=null}
phone.addEventListener('change',()=>{const v=view;view='';if(ctx){ctx.revert();ctx=null}view=v;start(v)});
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>G&&ScrollTrigger.refresh());
show();
}
