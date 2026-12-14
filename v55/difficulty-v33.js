(function(root){'use strict';
const core=typeof module==='object'?require('./silu-engine'):root.SiluEngine;
const base=typeof module==='object'?require('./silu-design'):root.SiluDesign;
const stages=typeof module==='object'?require('./stage-design-v32'):root.SiluStageDesign;
const {clamp,bounds,Engine,W,H,world}=core;
const settings=Object.freeze({NORMAL:Object.freeze({change:.40,expand:.25,shift:.27,both:.16,fitGoal:1.12,coherence:.76,coverage:.88,retention:.90,minimumChange:.10}),EASY:Object.freeze({legacy:true})});
const norm=(v,g)=>clamp(v/g,0,1);
function evaluate(model,pts,stage=1,mode='NORMAL'){
 const legacy=stage===1?base.evaluateMask(model,pts):stages.shape(model,pts,stage);
 if(mode==='EASY')return legacy;
 const f=legacy.features,c=settings.NORMAL,ret=f.retention,cov=f.coverage,change=f.shapeChange;
 const noChange=base.isUnchanged(model),excess=ret<.55||cov<.50,meaning=norm(change,c.change);
 const kept=model.pieces.filter(p=>!p.tray),original=bounds(model.initial),span=Math.max(1,original.x1-original.x0,original.y1-original.y0);
 const displacement=kept.map(p=>{const c=p.pixels.reduce((a,k)=>({x:a.x+k%W+.5,y:a.y+Math.floor(k/W)+.5}),{x:0,y:0});c.x/=p.pixels.length;c.y/=p.pixels.length;const q=world(p,c);return {x:q.x-c.x,y:q.y-c.y,angle:p.angle}});
 let relative=0,angle=0;for(const a of displacement)for(const b of displacement){relative=Math.max(relative,Math.hypot(a.x-b.x,a.y-b.y));angle=Math.max(angle,Math.abs(a.angle-b.angle))}
 const justCut=ret>.98&&!model.seams.length&&relative<=14&&angle<.035;
 const spread=1-clamp((relative/span-.25)/.55,0,.55);
 const candidates=stage===1?[norm(f.expandX,c.expand),norm(f.expandY,c.expand),norm(f.shift,c.shift),norm(Math.min(f.expandX,f.expandY),c.both)]:f.candidates.map(v=>norm(v,c.fitGoal));
 const fit=Math.max(...candidates),identity=norm(ret,c.retention)*norm(cov,c.coverage),cohesion=norm(f.coherence,c.coherence)*norm(cov,.84),restraint=1-clamp((change-.85)/.85,0,.75);
 // Independent evidence gates: a cut count or a translation alone cannot establish intent.
 const quality=norm(ret,.72)*norm(cov,.74),intent=meaning*restraint,composition=.55+.45*cohesion;
 const fitEvidence=(fit*.77+meaning*.23)*restraint*quality*composition*spread;
 const taste=(meaning*.70+norm(f.asymmetry,.29)*.30)*restraint*quality*composition;
 let values=[30*fitEvidence,25*identity,15*intent*quality,15*cohesion*(.45+.55*norm(change,.15))*norm(ret,.72)*spread,15*taste*spread];
 let branch=legacy.branch;
 if(noChange){branch='미완성';values=[0,25*identity,0,0,0]}
 else if(excess){branch='과도한 재단';values[0]=Math.min(values[0],9);values[2]=Math.min(values[2],7);values[4]=Math.min(values[4],5)}
 else if(justCut||change<c.minimumChange||(!f.sewn&&fit<.40&&meaning<.65)){branch='변화 부족';values[0]=Math.min(values[0],10);values[2]=Math.min(values[2],5);values[4]=Math.min(values[4],5)}
 else if((fit<.58&&cohesion<.60)||spread<.65){branch='변화 부족';values[0]=Math.min(values[0],12);values[4]=Math.min(values[4],7)}
 else if(fit<.65)branch='독창적 해석';
 else if(stage===1)branch=base.defs[candidates.indexOf(fit)].name;
 else if(!stages.names[stage].includes(branch))branch=stages.names[stage][candidates.indexOf(fit)];
 if(!ret)values.fill(0);values=values.map(Math.round);const total=values.reduce((a,b)=>a+b,0);
 return {values,total,grade:total>=90?'S':total>=75?'A':total>=60?'B':total>=40?'C':'D',branch,features:{...f,fit,candidates,meaning,cohesion,identity}};
}
// Candidate shapes are real cuts and group moves, never painted reference images.
function candidateModels(pixels){const b=bounds(pixels),out=[];for(const axis of ['x','y'])for(const r of [.22,.35,.46,.62,.76])for(const [dx,dy] of [[-20,-18],[20,-18],[0,-30],[28,0],[-28,0],[12,12],[-12,12],[25,-45],[-35,-40]]){const m=new Engine(pixels),v=Math.round(axis==='x'?b.x0+(b.x1-b.x0)*r:b.y0+(b.y1-b.y0)*r);const ok=m.cut(axis==='x'?[{x:v,y:b.y0-20},{x:v,y:b.y1+20}]:[{x:b.x0-20,y:v},{x:b.x1+20,y:v}]);if(!ok)continue;const g=m.pieces[0].group;m.move(g,dx,dy);out.push({m,group:g,recipe:[axis,r,dx,dy]})}return out}
function raster(m){const result=new Set;for(const p of m.pieces){if(p.tray)continue;for(const k of p.pixels){const q=world(p,{x:k%W+.5,y:Math.floor(k/W)+.5}),x=Math.floor(q.x),y=Math.floor(q.y);if(x>=0&&x<W&&y>=0&&y<H)result.add(y*W+x)}}return [...result]}
const api={settings,evaluate,candidateModels,raster};if(typeof module==='object')module.exports=api;else root.SiluDifficulty=api;
})(globalThis);
