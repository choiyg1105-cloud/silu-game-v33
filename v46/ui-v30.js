'use strict';
// Presentation-only adapter. 18 exported master styles are reused by all matching
// runtime screens, without replacing dialogue, sprites, score, or canvas pixels.
const master30=window.SILU_V30_MASTERS;
function masterId30(root,id){
 const has=s=>!!root.querySelector(s);
 const ids={UI01_TITLE:'001',UI02_MAIN_MENU:'002',UI03_OPENING:'003',UI04_TUTORIAL:'027',UI05_CLIENT_DIALOGUE:'044',UI07_WORK_TABLE:'063',UI10_DELIVERY:'092',UI10_PRESENTATION:'101',UI11_SILUS_NOTE:'107',UI12_FINAL_ENDING:'124'};
 let num=ids[id];
 if(id==='UI03_OPENING_BRIDGE')num=has('.bridge24')?'023':'022';
 if(id==='UI06_SILU_BRIEFING')num=has('#designChoice1')?'059':'045';
 if(id==='UI09_EVALUATION')num=has('#reaction')?'087':'086';
 if(id==='UI10_CLIENT_RESULT')num=has('#picks')?'106':'105';
 return num?id+'__'+num:null
}
function cssN30(el,k){return Number.parseFloat(el.style?.[k])||0}
function match30(el,m){
 if(!el||!m)return false;
 if(m.selector?.startsWith('#'))return el.id===m.selector.slice(1);
 const a=String(el.className||'').split(/\s+/);
 if(m.type==='TEXT'&&!a.some(c=>c==='text18'||c==='text17')&&el.tagName!=='H2'&&el.tagName!=='STRONG')return false;
 const dx=Math.abs(cssN30(el,'left')-m.x)+Math.abs(cssN30(el,'top')-m.y);
 const dw=Math.abs(cssN30(el,'width')-m.width)+Math.abs(cssN30(el,'height')-m.height);
 if(dx>3||dw>4)return false;
 if(m.type==='TEXT')return true;
 if(m.asset)return el.tagName==='IMG';
 return a.includes(m.name)||m.name==='img'&&el.tagName==='IMG'
}
function styleText30(el,m){
 if(m.type!=='TEXT'||!el.style)return;
 const a=String(el.className||'');
 if(m.fontSize)el.style.fontSize=m.fontSize+'px';
 el.style.fontWeight=String(m.fontWeight||400);
 if(m.lineHeight)el.style.lineHeight=typeof m.lineHeight==='number'?String(m.lineHeight):m.lineHeight;
 el.style.letterSpacing=(m.letterSpacing||0)+'px';
 if(m.align){el.style.textAlign=m.align;el.style.justifyContent=m.align==='center'?'center':m.align==='right'?'flex-end':'flex-start'}
 // Keep dynamic tool selected/disabled/urgent colors under their existing CSS rules.
 if(a.includes('text18')&&m.fill)el.style.color=m.fill
}
function applyChildren30(root,layers){
 const children=Array.from(root.children||[]),used=new Set();
 for(const m of layers){
  const el=children.find(e=>!used.has(e)&&match30(e,m));
  if(!el)continue;used.add(el);
  styleText30(el,m);
  if(m.children?.length&&el.tagName!=='CANVAS')applyChildren30(el,m.children)
 }
}
function applyMaster30(root,id){
 if(!root)return;const key=masterId30(root,id);if(!key||!master30[key])return;
 root.setAttribute('data-v30-master',key);
 applyChildren30(root,master30[key])
}
const mountBefore30=mount18;
mount18=function(id,html,state){const root=mountBefore30(id,html,state);applyMaster30(root,id);return root};
const workBefore30=work;
work=function(tut=false,free=false){workBefore30(tut,free);applyMaster30(phone.firstElementChild,tut?'UI04_TUTORIAL':'UI07_WORK_TABLE')};
