(()=>{'use strict';
const screen=document.querySelector('.hero'), video=screen?.querySelector('.hero-video'), canvas=screen?.querySelector('.hero-snow');
if(!screen||!video||!canvas)return;
const context=canvas.getContext('2d');if(!context)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width: 640px)');
let nearby=true, currentSource='', playing=false, raf=0, w=0,h=0, ratio=1,last=0, flakes=[];
const blocked=()=>reduced.matches||Boolean(navigator.connection?.saveData);
function make(initial=false){
 const depth=Math.random();
 return {x:Math.random()*(w+160)-100,y:initial?Math.random()*h:-10-Math.random()*78,speed:36+depth*118,r:.62+depth*2.40,depth,phase:Math.random()*7,alpha:.26+depth*.42+Math.random()*.10};
}
const sprite=(()=>{
 const c=document.createElement('canvas');c.width=c.height=54;const x=c.getContext('2d');
 let gr=x.createRadialGradient(27,27,0,27,27,27);gr.addColorStop(0,'rgba(241,252,255,1)');gr.addColorStop(.36,'rgba(222,245,255,.82)');gr.addColorStop(1,'rgba(207,236,252,0)');x.fillStyle=gr;x.fillRect(0,0,54,54);return c;
})();
function resize(){
 const b=screen.getBoundingClientRect(); if(!b.width||!b.height)return;
 w=b.width;h=b.height;
 ratio=Math.min(1.65,window.devicePixelRatio||1);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);context.setTransform(ratio,0,0,ratio,0,0);
 const density=Math.max(116,Math.min(382,Math.round(w*h/2050)));
 flakes=Array.from({length:density},()=>make(true));canvas.dataset.particles=String(flakes.length);
}
function tick(now){
 if(!playing){raf=0;return;}
 const dt=Math.min((now-(last||now))/1000,.034);last=now;
 context.clearRect(0,0,w,h);
 const swing=now*.0015;
 for(let i=0;i<flakes.length;i++){
  let f=flakes[i];f.y+=f.speed*dt;f.x+=(14+f.depth*31+Math.sin(swing+f.phase)*15)*dt;
  if(f.y>h+12||f.x>w+56){flakes[i]=make();continue;}
  context.globalAlpha=Math.min(.86,f.alpha*(.88+.12*Math.sin(swing+f.phase)));
  const r=f.r;context.drawImage(sprite,f.x-r,f.y-r,r*2,r*2);
 }
 context.globalAlpha=1;raf=requestAnimationFrame(tick);
}
function sync(){
 if(blocked()){
  video.pause();video.hidden=true;canvas.hidden=true;playing=false;return;
 }
 canvas.hidden=false;video.hidden=false;
 const src=(mobile.matches&&video.dataset.mobile)||video.dataset.file;
 if(src!==currentSource){currentSource=src;video.dataset.ready='false';video.src=src;}
 if(!nearby||document.hidden){video.pause();playing=false;return;}
 if(!w||!h)resize();
 if(!playing){playing=true;last=0;if(!raf)raf=requestAnimationFrame(tick);}
 video.play().catch(()=>{video.dataset.ready='false';});
}
video.addEventListener('playing',()=>{video.dataset.ready='true';});
video.addEventListener('error',()=>{video.dataset.ready='false';});
new ResizeObserver(resize).observe(screen);
new IntersectionObserver(e=>{nearby=e[0].isIntersecting;sync();},{threshold:.05}).observe(screen);
document.addEventListener('visibilitychange',sync);
reduced.addEventListener?.('change',sync);mobile.addEventListener?.('change',sync);
navigator.connection?.addEventListener?.('change',sync);
resize();sync();
})();

;(() => {
  const menu=document.querySelector('.wow-more');
  if(!menu)return;
  menu.addEventListener('click', e=>{if(e.target.closest('a'))menu.open=false;});
  document.addEventListener('click', e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}
  });
})();
