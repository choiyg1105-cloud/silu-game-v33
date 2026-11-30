'use strict';
// Session-only choice: the active mode is locked when START is pressed.
let selectedDifficulty33='NORMAL',activeDifficulty33='NORMAL';
let lensCacheKey33='';
const prepareBefore33=prepare24;
prepare24=function(){const key=stage32+':'+activeDifficulty33;if(lensCacheKey33!==key){candidates24=null;lensCacheKey33=key}if(candidates24)return candidates24;
 const all=prepareBefore33(),saved=model;
 const recipes={1:[['당당함','x',.22,28,0],['당당함','x',.76,-28,0],['도전','y',.22,-35,-40]],2:[['동행','x',.22,12,12],['동행','x',.76,25,-45],['독창적 해석','x',.22,28,0]],3:[['새로운 길','x',.62,-28,0],['새로운 길','x',.76,-28,0],['소중한 기억','x',.35,-20,-18]]};
 try{for(const recipe of recipes[stage32]){const c=makeCandidate24(recipe);if(!c)continue;model=c.m;c.rating=score();all.push(c)}all.sort((a,b)=>b.rating.total-a.rating.total);window.SILU_LENS_VERIFIED=all.map(c=>({mode:activeDifficulty33,stage:stage32,recipe:c.recipe,score:c.rating.total,branch:c.rating.branch,values:c.rating.values}));return all}finally{model=saved}
};
choose24=function(){const all=prepare24(),direction=co22.choice.selectedKey,high=all.filter(c=>c.rating.total>=90);return high.find(c=>c.rating.branch===direction)||high.find(c=>c.direction===direction)||high[0]||all[0]};
const mountBefore33=mount18;
mount18=function(id,html,state){
 const root=mountBefore33(id,html,state);
 if(id==='UI02_MAIN_MENU'){
  const start=root.querySelector('#start');if(start){start.style.top='668px';const button=document.createElement('button');button.id='easyMode';button.className='easyMode33';button.style.backgroundImage=`url("${ui('게임 공통 버튼')}")`;const sync=()=>{const on=selectedDifficulty33==='EASY';button.textContent='EASY MODE · '+(on?'ON':'OFF');button.setAttribute('aria-pressed',String(on));button.style.color=on?'#a7f0d0':'#fff2d8'};sync();button.onclick=()=>{selectedDifficulty33=selectedDifficulty33==='NORMAL'?'EASY':'NORMAL';candidates24=null;sync()};root.append(button);}
 }
 if(id==='UI09_EVALUATION'){const badge=document.createElement('span');badge.id='difficultyBadge33';badge.className='difficultyBadge33';badge.textContent=activeDifficulty33;root.append(badge)}
 return root;
};
const menuBefore33=menu;
menu=function(){const result=menuBefore33();const lock=()=>{const start=$('#start');if(!start)return;const fn=start.onclick;start.onclick=()=>{activeDifficulty33=selectedDifficulty33;candidates24=null;fn()}};if(result&&typeof result.then==='function')return result.then(lock);lock()};
