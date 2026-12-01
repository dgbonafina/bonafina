'use strict';
const $=(q,root=document)=>root.querySelector(q);
const $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function coverState(img){const fallback=$('.cover-fallback',img.closest('.cover'));function ready(){img.hidden=!img.naturalWidth;fallback.hidden=!!img.naturalWidth;}img.addEventListener('load',ready);img.addEventListener('error',ready);if(img.complete)ready();else fallback.hidden=true;}
$$('.cover img').forEach(coverState);
document.documentElement.classList.add('enhanced');
const menu=$('.menu-toggle'),nav=$('.navlinks');
function closeMenu(){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);});
$$('a',nav).forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});
const mobile=window.matchMedia('(max-width: 900px)');mobile.addEventListener('change',closeMenu);
const sections=$$('main section[id]').filter(x=>$( `a[href="#${x.id}"]`,nav));const progress=$('.reading-progress'),topBtn=$('.to-top');let ticking=false;
function updateScroll(){const y=window.scrollY,total=document.documentElement.scrollHeight-window.innerHeight;progress.style.transform=`scaleX(${total>0?Math.min(1,y/total):0})`;topBtn.hidden=y<600;let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=130)current=section;}$$('a',nav).forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});ticking=false;}
function schedule(){if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}}window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);updateScroll();topBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'}));

const books=$$('.book'),filters=$$('.filters button'),search=$('#book-search'),results=$('#book-results');let active='all';
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function filterBooks(){const query=normalize(search.value);let count=0;books.forEach(b=>{const show=(active==='all'||active===b.dataset.category)&&normalize($('.book-content',b).textContent).includes(query);b.hidden=!show;if(show){count++;b.classList.add('visible');}});results.textContent=count===0?'No se encontraron libros. Probá con otro término.':`${count} ${count===1?'libro disponible':'libros disponibles'} en el catálogo`;schedule();}
$('.catalog-tools').hidden=false;results.hidden=false;filters.forEach(b=>b.addEventListener('click',()=>{active=b.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filterBooks();}));search.addEventListener('input',filterBooks);filterBooks();
const dialog=$('#book-dialog');let opener=null;function showBook(b,btn){opener=btn;const clone=$('.cover',b).cloneNode(true);clone.removeAttribute('href');clone.removeAttribute('target');clone.removeAttribute('rel');clone.removeAttribute('aria-label');clone.setAttribute('tabindex','-1');const image=$('img',clone);if(image)image.loading='eager';$('.dialog-cover').replaceChildren(clone);if(image)coverState(image);for(const [dest,src] of [['#dialog-meta','.meta'],['#dialog-title','h3'],['#dialog-subtitle','.subtitle'],['#dialog-author','.author'],['#dialog-description','.description']])$(dest).textContent=$(src,b).textContent;$('#dialog-link').href=$('.book-link',b).href;$('#dialog-link').textContent=$('.book-link',b).textContent;dialog.showModal();$('.dialog-close').focus();}
if(typeof dialog.showModal==='function'){books.forEach(b=>{const btn=$('.detail-btn',b);btn.hidden=false;btn.addEventListener('click',()=>showBook(b,btn));});$('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{if(opener)opener.focus();});}
/* V4: biblioteca temática y canal de difusión */
const libraryItems=$$('[data-library]'),libraryButtons=$$('[data-library-filter]'),librarySearch=$('#library-search'),libraryResults=$('#library-results');let libraryCategory='all';
function filterLibrary(){let count=0;const q=normalize(librarySearch.value);for(const item of libraryItems){const show=(libraryCategory==='all'||item.dataset.library===libraryCategory)&&normalize(item.textContent).includes(q);item.hidden=!show;if(show){count++;item.classList.add('visible');}}libraryResults.textContent=count?count+' '+(count===1?'resultado':'resultados'):'No se encontraron publicaciones. Probá con otro término.';schedule();}
$('.library-tools').hidden=false;libraryResults.hidden=false;libraryButtons.forEach(btn=>btn.addEventListener('click',()=>{libraryCategory=btn.dataset.libraryFilter;libraryButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));filterLibrary();}));librarySearch.addEventListener('input',filterLibrary);filterLibrary();
