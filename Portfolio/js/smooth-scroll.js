(async function initSmoothScroll() {
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   try{
   const Lenis = window.Lenis;
   const lenis=window.lenis=new Lenis({smoothWheel:true});lockScroll();
   function raf(t){lenis.raf(t);requestAnimationFrame(raf)}requestAnimationFrame(raf)
   }catch{console.warn('Using native scrolling')}
  }
})();
