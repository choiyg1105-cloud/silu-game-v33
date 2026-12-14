/* Stage-specific geometry, shared engine and score weights. */
(function(root){'use strict';
const core=typeof module==='object'?require('./silu-engine'):root.SiluEngine;
const base=typeof module==='object'?require('./silu-design'):root.SiluDesign;
const {Engine,W,H,bounds,world,clamp}=core;
const names={2:['동행','연결','열린 마음','포근함'],3:['연결된 과거','새로운 길','날개','소중한 기억']};
const reasons={2:['본체 옆의 작은 조각은 함께 있는 느낌을 준다.','조각을 봉제하여 서로의 흐름을 연결한다.','밖으로 열린 여백을 만들어 들어올 자리를 남긴다.','곡선을 본체 쪽으로 배치하여 감싸는 인상을 만든다.'],3:['앞뒤 조각을 연결하여 기억을 함께 가져간다.','한쪽 방향을 길게 뻗어 새로운 길을 만든다.','상단 양옆을 펼쳐 나아가는 인상을 만든다.','작은 조각을 본체 가까이 남겨 기억을 표현한다.']};
const norm=(x,g)=>clamp(x/g,0,1);
function shape(model,pts,stage){
 const e=base.evaluateMask(model,pts),f=e.features,kept=model.pieces.filter(p=>!p.tray),b=bounds(model.initial),w=Math.max(1,b.x1-b.x0),h=Math.max(1,b.y1-b.y0);
 const groups=[...new Set(kept.map(p=>p.group))].map(g=>({g,ps:kept.filter(p=>p.group===g),center:model.center(g)}));
 for(const g of groups)g.area=g.ps.reduce((s,p)=>s+p.pixels.length,0);
 groups.sort((a,b)=>b.area-a.area);
 const largest=groups[0],small=groups.find((g,i)=>i>0&&g.area/model.initial.length>=.025&&g.area/model.initial.length<=.38);
 const dist=largest&&small?Math.hypot(largest.center.x-small.center.x,largest.center.y-small.center.y):Infinity;
 const close=small?clamp(1-Math.abs(dist/w-.45)/.65,0,1):0;
 const side=small?norm(Math.abs(small.center.x-largest.center.x)/w,.30):0;
 const sewn=model.seams.some(s=>kept.some(p=>p.group===s.group));
 const retention=f.retention,coverage=f.coverage,change=f.shapeChange;
 const wrap=close*norm(Math.abs(small?.ps[0]?.angle||0),.25);
 const candidates=stage===2?[norm(close,.8)*side,sewn?Math.max(.85,norm(f.coherence,.8)):0,Math.max(norm(f.expandX,.20),norm(f.shift,.22)*.85)*norm(change,.14)*(small?.55:1),wrap]:[sewn?Math.max(.85,norm(f.expandX,.12)):0,norm(f.shift,.24),norm(Math.min(f.expandX,f.expandY),.08)*(1-norm(f.asymmetry,.35)*.35),close*norm(retention,.9)];
 const fit=Math.max(...candidates),noChange=base.isUnchanged(model),meaning=norm(change,.34),restraint=1-clamp((change-.85)/.85,0,.75);
 const values=[30*clamp((fit*.77+meaning*.23)*restraint*norm(retention,.6),0,1),25*norm(retention,.88)*norm(coverage,.85),15*meaning*restraint,15*norm(f.coherence,.72)*norm(coverage,.8),15*clamp(meaning*.6+norm(f.asymmetry,.25)*.4,0,1)*restraint].map(Math.round);
 if(!retention)values.fill(0);if(noChange){values[0]=0;values[2]=0;values[4]=0}
 const total=values.reduce((a,b)=>a+b,0),grade=total>=90?'S':total>=75?'A':total>=60?'B':total>=40?'C':'D';
 const best=sewn?stage===2?1:0:stage===2&&wrap>=.65?3:stage===3&&f.expandY>=.06&&f.expandX>=.075&&f.asymmetry<.18?2:candidates.indexOf(fit);
 const branch=noChange?'미완성':retention<.55||coverage<.5?'과도한 재단':change<.075&&!sewn?'변화 부족':fit<.65?'독창적 해석':names[stage][best];
 return {values,total,grade,branch,features:{...f,small:!!small,close,side,sewn,fit,candidates}};
}
function example(pixels,index,stage){
 if(stage===1)return base.example(pixels,index);
 const m=new Engine(pixels),b=bounds(m.initial),w=b.x1-b.x0,h=b.y1-b.y0;
 const x=b.x0+w*(index===0||index===3?.27:.50),y=b.y0+h*.46;
 let ok=index===2&&stage===3?m.cut([{x:b.x0-20,y},{x:b.x1+20,y}]):m.cut([{x,y:b.y0-20},{x,y:b.y1+20}]);
 if(!ok)ok=m.cut([{x:b.x0-20,y},{x:b.x1+20,y}]);
 const gs=[...new Set(m.pieces.map(p=>p.group))];
 if(gs.length>1){
  const small=gs.slice().sort((a,b)=>m.group(a).reduce((s,p)=>s+p.pixels.length,0)-m.group(b).reduce((s,p)=>s+p.pixels.length,0))[0],other=gs.find(g=>g!==small),c=m.center(small),o=m.center(other),side=c.x<o.x?-1:1;
  if(stage===2){if(index===0)m.move(small,side*18,5);if(index===1){m.move(small,-side*5,0);m.join(small,other,[m.center(small),m.center(other)],'player')}if(index===2){m.move(small,side*30,0);m.move(other,-side*20,0)}if(index===3){m.move(small,-side*9,5);m.rotate(small,side*.28)}}
  else {if(index===0){m.move(small,side*8,0);m.join(small,other,[m.center(small),m.center(other)],'player')}if(index===1)m.move(small,side*34,-6);if(index===2){m.move(small,side*18,-18);m.rotate(small,side*.18)}if(index===3)m.move(small,side*10,4)}
 }
 return {name:names[stage][index],reason:reasons[stage][index],pieces:m.pieces.map(p=>({...p})),seams:m.seams,cut:ok,model:m,group:gs[0]};
}
const api={shape,example,names,reasons};if(typeof module==='object')module.exports=api;else root.SiluStageDesign=api;
})(globalThis);
