'use strict';
(()=>{
const dialog=document.querySelector('#photo-dialog'),large=document.querySelector('#photo-large'),caption=document.querySelector('#photo-caption');
const prev=dialog.querySelector('[data-photo-prev]'),next=dialog.querySelector('[data-photo-next]'),close=dialog.querySelector('[data-photo-close]');
let list=[],index=0,opener=null;
function show(){const a=list[index];if(!a)return;large.src=a.href;large.alt=a.querySelector('img').alt;caption.textContent=large.alt+' · '+(index+1)+' / '+list.length;prev.disabled=index===0;next.disabled=index===list.length-1}
for(const group of document.querySelectorAll('.event-gallery')){
 const track=group.querySelector('.gallery-track'),controls=group.querySelector('.gallery-controls');if(!track||!controls)continue;
 const slides=Array.from(track.querySelectorAll('.gallery-slide'));
 controls.hidden=false;
 const update=()=>{controls.querySelector('[data-dir="-1"]').disabled=track.scrollLeft<=2;controls.querySelector('[data-dir="1"]').disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2};
 for(const b of controls.querySelectorAll('button'))b.addEventListener('click',()=>track.scrollBy({left:Number(b.dataset.dir)*Math.max(1,slides[0].getBoundingClientRect().width+12),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
 if(typeof dialog.showModal==='function')slides.forEach((a,i)=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();list=slides;index=i;opener=a;show();dialog.showModal();close.focus()}));
}
prev.addEventListener('click',()=>{if(index>0){index--;show()}});
next.addEventListener('click',()=>{if(index<list.length-1){index++;show()}});
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();prev.click()}if(e.key==='ArrowRight'){e.preventDefault();next.click()}});
dialog.addEventListener('close',()=>{large.removeAttribute('src');if(opener)opener.focus()});
for(const button of document.querySelectorAll('.cover-switch')){
 const image=button.closest('.book').querySelector('.cover img');if(!image)continue;
 const title=button.closest('.book').querySelector('h3').textContent;
 button.hidden=false;
 button.addEventListener('click',()=>{const back=button.getAttribute('aria-pressed')!=='true';image.src=back?button.dataset.back:button.dataset.front;image.alt=(back?'Contratapa de ':'Portada de ')+title;button.setAttribute('aria-pressed',String(back));button.textContent=back?'Ver portada':'Ver contratapa'});
}
})();