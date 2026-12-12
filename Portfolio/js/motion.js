(() => {
  const clamp = x => Math.max(0, Math.min(x,1));
  const tau = 2*Math.PI, sin=Math.sin, cos=Math.cos;
  const accent='#ff492b', mouse={x:0,y:0};
  const visible = new Set();
  const watch = new IntersectionObserver(entries => entries.forEach(e => {
    if(e.isIntersecting) visible.add(e.target);
    else visible.delete(e.target);
    if(reduced) draw(0);
  }));
  const canvases = [...all('canvas')];
  const [sky,orb,world] = canvases;
  function resize(){
    for(const el of canvases){
      const ratio=Math.min(devicePixelRatio,2);
      el.width=Math.round(el.clientWidth*ratio);
      el.height=Math.round(el.clientHeight*ratio);
      el.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
    }
    scrollEffects();
    draw(performance.now());
  }
  function dot(ctx,x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  const sparks=Array.from({length:76},()=>[Math.random(),Math.random(),Math.random()]);
  function particles(t){
    const c=sky.getContext('2d'),w=sky.clientWidth,h=sky.clientHeight;
    c.clearRect(0,0,w,h);
    for(const [x,y,z] of sparks){
      dot(c,x*w+mouse.x*z*32+sin(t+x*30)*7,((y+t*.012*(1+z))%1)*h+mouse.y*z*16,.6+z*1.6,'rgba(255,85,46,'+(.12+z*.58)+')');
    }
  }

  // Rotate points on a unit sphere and project them onto the canvas.
  function globe(canvas,angle,tilt,contact,t){
    const w=canvas.clientWidth,r=w*.39,c=canvas.getContext('2d');
    c.clearRect(0,0,w,w);
    function point(lon,lat){
      const a=lon+angle,x=sin(a)*cos(lat),y=-sin(lat),z=cos(a)*cos(lat);
      return [w/2+r*x,w/2+r*(y*cos(tilt)+z*sin(tilt)),z*cos(tilt)-y*sin(tilt)];
    }
    c.strokeStyle=contact?'#ff684953':'#f6e5db24';c.lineWidth=.85;
    c.beginPath();
    for(let j=0;j<36;j++){
      let down=false;
      for(let i=0;i<=96;i++){
        const p=j<24?point(j*tau/24,(i/96-.5)*Math.PI):point(i*tau/96,(j-30)*Math.PI/12);
        if(p[2]<0){down=false;continue}
        if(down)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);
        down=true;
      }
    }
    c.stroke();c.beginPath();c.arc(w/2,w/2,r,0,tau);c.stroke();
    if(!contact)return;
    const [x,y]=point(0,.303);
    for(const [lon,lat] of [[-.95,.84],[.45,.04],[.99,.61],[-.85,-.38],[.8,-.55]]){
      const [u,v,z]=point(lon,lat);if(z<0)continue;
      const cx=(x+u)/2,cy=Math.min(y,v)-r*.36;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,u,v);c.strokeStyle='#ff5738ac';c.stroke();
      dot(c,u,v,2,accent);
      const q=(t*.28+lat+1)%1,k=1-q;
      dot(c,k*k*x+2*k*q*cx+q*q*u,k*k*y+2*k*q*cy+q*q*v,2,'#fff');
    }
    dot(c,x,y,11+3*sin(t*3),'#ff492b55');dot(c,x,y,5,accent);dot(c,x,y,2,'white');
  }

  const skills=[...all('.sphere button')];
  const descriptions=[
    'Classes, collections and exception handling for backend logic.',
    'REST endpoints and service layers for Java applications.',
    'Reusable components and state for interactive interfaces.',
    'Browser events, canvas graphics and the motion on this page.',
    'Relational tables, constraints and SQL queries.',
    'Version control and sharing project source code.',
    'Learning to package applications in containers.',
    'Data preparation and image classification experiments.',
    'Semantic structure for accessible web pages.',
    'Responsive layouts, transitions and 3D transforms.'
  ];
  let angle=0,paused=reduced,hover=false,focused=false,velocity=0;
  function choose(i){
    skills.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('.toolInfo h3').textContent=skills[i].ariaLabel;
    $('.toolInfo p').textContent=descriptions[i];
  }
  skills.forEach((b,i)=>{
    b.onclick=b.onfocus=()=>choose(i);
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;choose(i)}};
    b.onpointerleave=()=>hover=false;
    b.onfocusin=()=>focused=true;
    b.onblur=()=>focused=false;
  });
  choose(0);
  const sphere=$('.sphere');
  sphere.onfocusin=()=>focused=true;
  sphere.onfocusout=()=>focused=false;
  sphere.onpointermove=e=>velocity=(e.clientX-sphere.getBoundingClientRect().left)/sphere.clientWidth-.5;
  sphere.onpointerleave=()=>velocity=0;
  $('#spin').hidden=reduced;
  $('#spin').onclick=()=>{
    paused=!paused;$('#spin').textContent=paused?'Resume rotation':'Pause rotation';
  };
  function layoutSkills(){
    const w=orb.clientWidth;
    skills.forEach((b,i)=>{
      const lon=angle+tau*i/5+(i>=5?.62:0),z=cos(lon),scale=.85+z*.22;
      const x=w*(.5+.39*sin(lon)),y=w*((i<5?.28:.72)+.135*z);
      b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+scale+')';
      b.style.zIndex=Math.round(20+10*z);
      b.style.opacity=.86+.14*z;
    });
  }

  const stage=$('.stage'), machine=$('.machine'),timeline=$('#experience ul');
  let manual=false;
  function preview(on){
    stage.classList.toggle('demo',on);
    $('#preview').setAttribute('aria-pressed',on);
    $('#preview').textContent=on?'Show Java code':'Show preview';
  }
  $('#preview').onclick=()=>{manual=true;preview(!stage.classList.contains('demo'))};
  function scrollEffects(){
    $('#progress').style.transform='scaleX('+clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight))+')';
    const box=stage.getBoundingClientRect(),view=innerHeight;
    const p=clamp((view-box.top)/(view+box.height));
    machine.style.setProperty('--hinge',(reduced?0:-83*(1-clamp((p-.04)/.35)))+'deg');
    if(p>.18)stage.classList.add('shown');
    if(!manual&&!reduced)preview(p>.59);
    const line=timeline.getBoundingClientRect();
    timeline.style.setProperty('--filled',(reduced?100:100*clamp((view*.76-line.top)/line.height))+'%');
  }
  addEventListener('scroll',scrollEffects,{passive:true});
  addEventListener('resize',resize);
  all('#projects details').forEach(d=>d.ontoggle=scrollEffects);
  const tags=document.createElement('div');tags.className='tags';$('.panel').append(tags);
  function updateTags(i){
    tags.replaceChildren(...[['Java','SQL','React'],['Java','OOP','Debugging'],['Excel','Power BI','Analytics']][i].map(t=>{
      const s=document.createElement('span');s.textContent=t;return s;
    }));
  }
  buttons.forEach((b,i)=>['focus','click','mouseenter'].forEach(e=>b.addEventListener(e,()=>updateTags(i))));
  updateTags(0);
  if(!reduced){
    const counter=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(!e.isIntersecting)return;
      const el=e.target,final=el.textContent.trim(),start=performance.now();
      counter.unobserve(el);
      function count(now){
        const p=clamp((now-start)/1450),v=parseFloat(final)*(1-(1-p)**3);
        el.textContent=p===1?final:v.toFixed(final.startsWith('8')?2:final.includes('.')?1:0).padStart(2,'0')+(final.endsWith('%')?'%':'');
        if(p<1)requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }));
    all('dd').forEach(el=>counter.observe(el));
    addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      mouse.x=e.clientX/innerWidth-.5;mouse.y=e.clientY/innerHeight-.5;
      const ring=$('#pointer');
      ring.style.opacity=1;ring.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) scale('+(e.target.closest('a,button,summary')?1.6:1)+')';
      $('.symbols').style.translate=mouse.x*22+'px '+mouse.y*22+'px';
    });
    document.addEventListener('mouseleave',()=>$('#pointer').style.opacity=0);
    all('.cue a,.repo,.bar a,article figure,.stage').forEach(el=>{
      el.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse')return;
        const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        if(el===stage)machine.style.setProperty('--yaw',x*32+'deg');
        else if(el.matches('a'))el.style.translate=x*14+'px '+y*12+'px';
        else for(const [k,v] of Object.entries({rx:-y*16+'deg',ry:x*16+'deg',x:(x+.5)*100+'%',y:(y+.5)*100+'%'}))el.style.setProperty('--'+k,v);
      });
      el.addEventListener('pointerleave',()=>{
        el.style.translate='';machine.style.removeProperty('--yaw');
        for(const key of ['rx','ry','x','y'])el.style.removeProperty('--'+key);
      });
    });
  }

  // Double-click the monogram to scatter the hero particles.
  $('.brand').ondblclick=()=>{if(!reduced)for(const p of sparks)p[0]=Math.random()};
  let last=0;
  function draw(now){
    const t=reduced?0:now/1000,dt=Math.min(.06,(now-last)/1000);
    last=now;
    if(visible.has(sky))particles(t);
    if(visible.has(orb)){
      if(!paused&&!hover&&!focused)angle+=dt*(.19+velocity*.94);
      globe(orb,angle,.32,false,t);
      layoutSkills();
    }
    if(visible.has(world))globe(world,-.12+sin(t*.55)*.24+mouse.x*.54,.14+mouse.y*.2,true,t);
  }
  function frame(now){
    if(now-last>=30&&visible.size)draw(now);
    requestAnimationFrame(frame);
  }
  canvases.forEach(el=>watch.observe(el));
  resize();layoutSkills();
  document.fonts.ready.then(resize);
  if(!reduced)requestAnimationFrame(frame);
})();
if (!reduced) {
  // Decode section labels once as they enter the viewport.
  const labels = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const node = entry.target, label = node.textContent;
    labels.unobserve(node);
    node.setAttribute('aria-label', label);
    let step = 0;
    const timer = setInterval(() => {
      step++;
      node.textContent = label.slice(0,step) + label.slice(step).replace(/[a-z]/gi, () => Math.random() > .5 ? '1' : '0');
      if (step >= label.length) clearInterval(timer);
    }, 32);
  }));
  all('small').forEach(node => labels.observe(node));
}
