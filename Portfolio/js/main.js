const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

const FONT_BASE = 16, BASE_W = 1920, COEF = 0.6666;
function applyAdaptiveGrid(){
  const w = window.innerWidth;
  const reduction = ((BASE_W - w) / BASE_W) * 100 * COEF;
  const size = FONT_BASE - (FONT_BASE * reduction) / 100;
  if (size > FONT_BASE) document.documentElement.style.fontSize = size + "px";
  else document.documentElement.style.removeProperty("font-size"); // let the vw queries drive
}
applyAdaptiveGrid();
addEventListener("resize", applyAdaptiveGrid);

let loading=!reduced;
function lockScroll(){
 const lock=loading||$('header').classList.contains('open');
 root.classList.toggle('lock',lock);
 if(window.lenis) lock?lenis.stop():lenis.start();
}
if(loading){
 scrollTo(0,0);lockScroll();
 const start=performance.now(),loader=$('#loader');
 function tick(t){
 const progress=Math.min(1,Math.max(0,(t-start)/2000));
 $('#count').textContent=Math.round(progress*100);
 if(loader.classList.contains('fade'))return;
 if(progress<1)return requestAnimationFrame(tick);
 loader.classList.add('fade');
 setTimeout(()=>loader.classList.add('wipe'),500);
 setTimeout(()=>{loading=false;lockScroll();loader.style.pointerEvents='none';loader.setAttribute('aria-hidden','true')},1150)
 }
 requestAnimationFrame(tick);
 setTimeout(()=>tick(start+2000),2000)
}
const burger=$('#burger');
function menu(open){$('header').classList.toggle('open',open);burger.setAttribute('aria-expanded',open);lockScroll()}
burger.onclick=()=>menu(burger.getAttribute('aria-expanded')!=='true');
all('header li').forEach((el,i)=>el.style.setProperty('--delay',120+i*75+'ms'));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
matchMedia('(min-width:768px)').onchange=()=>menu(false);
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 e.preventDefault();menu(false);const target=$(a.hash);
 if(window.lenis)lenis.scrollTo(target);else target.scrollIntoView({behavior:reduced?'instant':'smooth'})
});
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('in-view');observer.unobserve(target)}
}));
function timing(el,delay,time,y){
 el.style.cssText+=';--delay:'+delay+'ms;--time:'+time+'ms;--y:'+y;
}
function unit(str,d,t,y){
 const span=document.createElement('span');span.className='unit';span.textContent=str;timing(span,d,t,y);return span
}
all('h1>span').forEach((line,i)=>line.replaceChildren(...Array.from(line.textContent,(c,j)=>unit(c,2500+i*240+j*52,900,'100%'))));
function fitName(){
 const el=$('h1');el.style.fontSize='';
 const size=parseFloat(getComputedStyle(el).fontSize);
 const max=innerWidth*(innerWidth<640?.91:.55);
 const width=Math.max(...Array.from(el.children,line=>Array.from(line.children,c=>c.getBoundingClientRect().width).reduce((a,b)=>a+b,0)));
 if(width>max)el.style.fontSize=size*max/width+'px'
}
fitName();document.fonts.ready.then(fitName);addEventListener('resize',fitName);
const roles=$('.intro h2');
roles.replaceChildren(...roles.textContent.split(' ').map((w,i)=>unit(w,2700+i*80,760,'110%')));
$('#top').classList.add('in-view');
function reveal(el,d=0,t=520,y='16px'){
 timing(el,d,t,y);el.classList.add('rise');observer.observe(el)
}
reveal($('.intro p'),2900);reveal($('.cue'),3400);
all('small+h2').forEach(h=>{
 const words=h.textContent.split(' ');h.replaceChildren();
 words.forEach(w=>h.append(unit(w,0,880,'110%'),' '));
 const layout=()=>{let last=-1,line=-1;for(const word of h.children){
 if(last!==word.offsetTop){line++;last=word.offsetTop}
 word.style.setProperty('--delay',line*90+'ms')
 }};
 new ResizeObserver(layout).observe(h);layout();observer.observe(h)
});
all('.lead').forEach(el=>reveal(el));
all('#about li').forEach((el,i)=>reveal(el,i*90,560,'32px'));
all('dl div').forEach((el,i)=>reveal(el,i*110,560,'32px'));
all('article').forEach((el,i)=>reveal(el,i%2*120,620,'60px'));

observer.observe($('blockquote'));
const buttons=all('#experience button');
function selectVoice(btn){
 if(btn.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));
 const quote=$('blockquote p'),name=btn.querySelector('b').textContent;
 quote.replaceChildren();quote.style.setProperty('--curve','cubic-bezier(.165,.84,.44,1)');
 btn.dataset.quote.split(' ').forEach((w,i)=>quote.append(unit(w,i*22,520,'18px'),' '));
 $('blockquote footer').textContent=name+' — '+btn.querySelector('b + div').textContent;

}
buttons.forEach(b=>b.onclick=b.onfocus=b.onmouseenter=()=>selectVoice(b));selectVoice(buttons[0]);
all('article figure').forEach((fig,i)=>{
 const media=fig.querySelector('img,video'),id='water'+i;
 if(media){
 fig.insertAdjacentHTML('beforeend','<i></i>');
 const placeholder=document.createElement('span');fig.prepend(placeholder);
 const status=()=>{const failed=media.complete&&!media.naturalWidth;media.style.visibility=failed?'hidden':'visible';placeholder.textContent=failed?fig.getAttribute('aria-label'):''};
 media.onload=media.onerror=status;status()
 }
 if(reduced)return;
 fig.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute"><defs><filter id="'+id+'"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="2" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="1"/></filter></defs></svg>');
 media.style.filter='url(#'+id+')';
 const noise=fig.querySelector('feTurbulence'),map=fig.querySelector('feDisplacementMap');
 let x=0,v=0,frame,last;
 function spring(goal){
 cancelAnimationFrame(frame);last=performance.now();
 function step(now){
 const dt=Math.min(.032,(now-last)/1000);last=now;
 v+=(140*(goal-x)-13*v)*dt;x+=v*dt;
 if(Math.abs(goal-x)+Math.abs(v)<.003){x=goal;v=0}else frame=requestAnimationFrame(step);
 map.setAttribute('scale',1+x*(27));noise.setAttribute('baseFrequency',.009+.013*x)
 }
 frame=requestAnimationFrame(step)
 }
 fig.onpointerenter=e=>{if(innerWidth>768&&e.pointerType==='mouse')spring(1)};
 fig.onpointerleave=()=>spring(0)
});
