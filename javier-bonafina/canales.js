'use strict';
// Solo enlaces públicos de respuesta. Nunca credenciales ni correos privados.
const channels={contact:null,newsletter:null,whatsapp:null};
function activate(key,id,status,pattern){const link=document.getElementById(id),note=document.getElementById(status),value=channels[key];if(link&&typeof value==='string'&&pattern.test(value)){link.href=value;link.hidden=false;if(note)note.hidden=true;}}
const forms=/^https:\/\/(?:forms\.gle\/[A-Za-z0-9_-]+|docs\.google\.com\/forms\/d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform)(?:\?[^#]*)?$/;
activate('contact','contact-link','contact-status',forms);activate('newsletter','newsletter-link','newsletter-status',forms);activate('whatsapp','channel-link','whatsapp-status',/^https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9_-]+$/);
