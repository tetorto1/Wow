(()=>{'use strict';
const video=document.querySelector('.hero-video'),button=document.querySelector('.hero-motion-switch'),hero=video?.closest('.hero');
if(!video||!button||!hero)return;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile=window.matchMedia('(max-width: 580px)');
let near=true, personalPause=false, wired=false;
const blocked=()=>reduce.matches||navigator.connection?.saveData;
function syncButton(){button.textContent=video.paused?'Animar capa':'Pausar capa';button.setAttribute('aria-pressed',String(!video.paused));}
function render(){
 if(blocked()){video.pause();button.hidden=true;video.hidden=true;return;}
 button.hidden=false;video.hidden=false;
 if(!wired){video.src=(mobile.matches&&video.dataset.mobile)||video.dataset.file;wired=true;}
 if(personalPause||!near||document.hidden){video.pause();syncButton();return;}
 video.play().then(syncButton, syncButton);
}
button.addEventListener('click',()=>{personalPause=!video.paused;render();});
video.addEventListener('playing',()=>{video.dataset.ready='true';syncButton();});
video.addEventListener('pause',syncButton);
video.addEventListener('error',()=>{video.hidden=true;button.hidden=true;});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{near=entries[0].isIntersecting;render();},{threshold:0.12}).observe(hero);
document.addEventListener('visibilitychange',render);
reduce.addEventListener?.('change',render);
mobile.addEventListener?.('change',()=>{wired=false;video.dataset.ready='false';render();});
render();
})();
