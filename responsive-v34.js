/* Width-first mobile layout. The 390px design coordinate system is retained;
   only the available vertical space and the individual layout regions change. */
(function(root){'use strict';
 const BW=390,BH=844,BOARD_W=341,BOARD_H=487;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function viewport(width,height,safe={}){
  const left=Math.max(0,safe.left||0),right=Math.max(0,safe.right||0),top=Math.max(0,safe.top||0),bottom=Math.max(0,safe.bottom||0);
  const w=Math.max(1,width-left-right),h=Math.max(1,height-top-bottom);
  const mobile=width<=600&&height>=width;
  const scale=mobile?w/BW:Math.min(w/BW,h/BH,1);
  const logicalHeight=mobile?h/scale:BH;
  return {mobile,scale,height:logicalHeight,width:BW,x:left+(w-BW*scale)/2,y:top+(h-logicalHeight*scale)/2,delta:logicalHeight-BH};
 }
 function workLayout(h){
  const delta=h-BH,compact=clamp(-delta/150,0,1),trayTrim=32*compact,trayCrop=18*compact,toolsTrim=6*compact,actionsTrim=6*compact;
  const top=144-9*compact,trayY=595+delta+trayTrim+toolsTrim+actionsTrim,toolsY=718+delta+toolsTrim+actionsTrim,actionsY=782+delta+actionsTrim;
  const available=Math.max(1,trayY+36-trayCrop-top),s=Math.min(1,available/BOARD_H);
  return {boardScale:s,boardX:25+BOARD_W*(1-s)/2,boardY:top+Math.max(0,available-BOARD_H)/2,boardWidth:BOARD_W*s,boardHeight:BOARD_H*s,trayY,toolsY,actionsY,trayTrim,trayCrop,toolsTrim,actionsTrim};
 }
 function mapY(y,start,end,newEnd){return y<=start?y:y>=end?y+newEnd-end:start+(y-start)*(newEnd-start)/(end-start)}
 function layoutRect(id,kind,r,h){
  const delta=h-BH,x=r.x,y=r.y,w=r.w,ht=r.h,base={x,y,w,h:ht};
  if(kind==='background')return {...base,x:0,y:0,w:BW,h};
  if(Math.abs(delta)<.001)return base;
  if(kind==='badge'||kind==='chapter'||kind==='logo'||kind==='skip')return base;
  if(id==='UI01_TITLE'||id==='UI02_MAIN_MENU'){return kind==='button'?{...base,y:y+delta}:base}
  if(id==='UI09_EVALUATION'){
   if(kind==='button'||y>=334)return {...base,y:y+delta};
   if(y>=82){const a=mapY(y,82,334,334+delta),b=mapY(y+ht,82,334,334+delta);return {...base,y:a,h:Math.max(1,b-a)}}return base;
  }
  if(id==='UI11_SILUS_NOTE'){
   if(y>=671||kind==='button'&&y>700)return {...base,y:y+delta};
   if(y>=75&&kind!=='logo'){
    const a=mapY(y,75,671,671+delta),b=mapY(y+ht,75,671,671+delta);
    if(kind==='text')return {...base,y:(a+b-ht)/2};
    return {...base,y:a,h:Math.max(1,b-a)};
   }return base;
  }
  const footer=id==='UI03_OPENING'?636:673;
  if(kind==='button'||y>=footer&&kind!=='actor')return {...base,y:y+delta};
  if(kind==='actor'){
   const a=mapY(Math.max(y,94),94,footer,footer+delta),b=Math.min(footer+delta-8,mapY(y+ht,94,footer,footer+delta));
   const nw=Math.min(BW,w),nx=clamp(x,0,BW-nw);
   return {...base,x:nx,y:Math.min(a,b-1),w:nw,h:Math.max(1,b-a)};
  }
  if(kind==='bridge'||kind==='gallery')return {...base,y:mapY(y+ht/2,94,footer,footer+delta)-ht/2};
  if(kind==='image'&&y>=94){const a=mapY(y,94,footer,footer+delta),b=mapY(y+ht,94,footer,footer+delta);return {...base,y:a,h:Math.max(1,b-a)}}
  return base;
 }
 const api={viewport,workLayout,layoutRect,mapY};
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 root.SiluViewport34=api;
 // The old layout lookups compare inline Figma positions. Leave those values
 // intact; apply separate CSS variables to the rendered boxes instead.
 let current=null,probe=null;
 const px=n=>`${n}px`;
 function set(el,k,v){el.style.setProperty(k,px(v))}
 function rect(el){const s=el.style;return {x:parseFloat(s.left)||0,y:parseFloat(s.top)||0,w:parseFloat(s.width)||0,h:parseFloat(s.height)||0}}
 function kind(el,r){const c=el.classList,id=el.id||'';
  if(c.contains('ref-bg18'))return 'background';if(c.contains('cast18'))return 'actor';if(c.contains('chapter18'))return 'chapter';
  if(c.contains('difficultyBadge33'))return 'badge';if(c.contains('bridge24'))return 'bridge';if(c.contains('endingReview32'))return 'gallery';
  if(id==='skip'||c.contains('skip18'))return 'skip';if(c.contains('button18')||c.contains('easyMode33'))return 'button';
  if(c.contains('text18'))return r.y<95?'chapter':'text';if(c.contains('image18'))return r.y<75&&r.h<160?'logo':'image';
  return 'box';
 }
 function apply(el,r,n){set(el,'--v34-x',n.x-r.x);set(el,'--v34-y',n.y-r.y);if(Math.abs(n.w-r.w)>.01)set(el,'--v34-w',n.w);else el.style.removeProperty?.('--v34-w');if(Math.abs(n.h-r.h)>.01)set(el,'--v34-h',n.h);else el.style.removeProperty?.('--v34-h');el.classList.add('v34-positioned')}
 function sceneLayout(){if(!current)return;const scene=phone.firstElementChild;if(!scene)return;const id=scene.dataset?.figmaScreen||scene.getAttribute('data-figma-screen'),h=current.height;
  if(scene.classList.contains('work-v17')){
   const b=workLayout(h),board=scene.querySelector('#board');if(!board)return;const base=rect(board);set(board,'--v34-board-x',b.boardX-base.x);set(board,'--v34-board-y',b.boardY-base.y);board.style.setProperty('--v34-board-scale',String(b.boardScale));set(board,'--v34-rotate-size',44/(current.scale*b.boardScale));set(board,'--v34-board-label',11/(current.scale*b.boardScale));
   for(const [selector,y,trim,crop] of [['.tray17',b.trayY,b.trayTrim,b.trayCrop],['.tools17',b.toolsY,b.toolsTrim,b.toolsTrim/2],['.actions17',b.actionsY,b.actionsTrim,b.actionsTrim/2]]){const el=scene.querySelector(selector);if(el){const r=rect(el);apply(el,r,{...r,y,h:r.h-trim});set(el,'--v34-child-y',-crop)}}return;
  }
  if(!scene.classList.contains('scene-v18'))return;
  for(const el of scene.children){const r=rect(el),k=kind(el,r);if(k==='badge')continue;
   if(k==='gallery'){r.h=162;r.w=350}if(k==='bridge'){r.h=120;r.w=342;r.x=24;r.y=335}if(k==='button'&&el.id==='easyMode'){r.x=14;r.y=743;r.w=362;r.h=60}
   // Dialog frame and its separate text/name layers move together, not by scale.
   if(k==='background'||r.h>0)apply(el,r,layoutRect(id,k,r,h));
  }
 }
 function safeInsets(){if(!document.body||typeof getComputedStyle!=='function')return {};if(!probe){probe=document.createElement('div');probe.className='v34-safe-probe';document.body.append(probe)}const s=getComputedStyle(probe);return {top:parseFloat(s.paddingTop)||0,bottom:parseFloat(s.paddingBottom)||0,left:parseFloat(s.paddingLeft)||0,right:parseFloat(s.paddingRight)||0}}
 function fit(){const vv=root.visualViewport,w=vv?.width||root.innerWidth,h=vv?.height||root.innerHeight;current=viewport(w,h,safeInsets());
  phone.style.setProperty('--figma-scale',String(current.scale));set(phone,'--v34-height',current.height);set(phone,'--v34-left',current.x+(vv?.offsetLeft||0));set(phone,'--v34-top',current.y+(vv?.offsetTop||0));set(phone,'--v34-touch-min',44/current.scale);sceneLayout();return current;
 }
 api.fit=fit;api.layout=sceneLayout;api.current=()=>current;
 // Reapply after each renderer finishes, then watch dynamically appended layers.
 const oldMount=mount18;mount18=function(...args){const result=oldMount(...args);sceneLayout();return result};
 const oldShow=show;show=function(...args){const result=oldShow(...args);sceneLayout();return result};
 if(typeof MutationObserver!=='undefined')new MutationObserver(changes=>{if(changes.some(m=>m.target===phone||m.target===phone.firstElementChild))sceneLayout()}).observe(phone,{childList:true,subtree:true});
 root.visualViewport?.addEventListener('scroll',fit);fit();
})(typeof window==='object'?window:globalThis);
