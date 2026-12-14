(function(root){'use strict';
const hypot=Math.hypot, clone=x=>JSON.parse(JSON.stringify(x));
// Raster geometry uses the Figma working surface aspect, not the old 320×400 stretch.
const W=341,H=487, N=W*H;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rotate(p,a){return {x:p.x*Math.cos(a)-p.y*Math.sin(a),y:p.x*Math.sin(a)+p.y*Math.cos(a)}}
function world(o,p){const r=rotate(p,o.angle);return {x:r.x+o.x,y:r.y+o.y}}
function local(o,p){return rotate({x:p.x-o.x,y:p.y-o.y},-o.angle)}
function bounds(pixels){let x0=W,y0=H,x1=0,y1=0;for(const k of pixels){const x=k%W,y=Math.floor(k/W);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {x0,y0,x1:x1+1,y1:y1+1}}
function components(pixels,blocked=new Set()){const remaining=new Set(pixels),result=[];for(const start of remaining){const q=[start];remaining.delete(start);for(let i=0;i<q.length;i++){const k=q[i];for(const n of [k%W?k-1:-1,k%W<W-1?k+1:-1,k>=W?k-W:-1,k<N-W?k+W:-1])if(remaining.has(n)&&!blocked.has(Math.min(k,n)*N+Math.max(k,n))){remaining.delete(n);q.push(n)}}result.push(q)}return result}
// A cut blocks adjacency across the drawn polyline, never erases material.
function barriers(line){line=line.map(p=>({x:p.x+.000137,y:p.y+.000293}));const b=new Set();const add=(k,n)=>{if(k>=0&&n>=0&&k<N&&n<N)b.add(Math.min(k,n)*N+Math.max(k,n))};for(let i=1;i<line.length;i++){const a=line[i-1],z=line[i],dx=z.x-a.x,dy=z.y-a.y;if(Math.abs(dx)>1e-9){for(let x=Math.ceil(Math.min(a.x,z.x)-.5);x+.5<=Math.max(a.x,z.x);x++){const t=(x+.5-a.x)/dx,y=Math.floor(a.y+t*dy+.5);if(x>=0&&x<W&&y>0&&y<H)add((y-1)*W+x,y*W+x)}}if(Math.abs(dy)>1e-9){for(let y=Math.ceil(Math.min(a.y,z.y)-.5);y+.5<=Math.max(a.y,z.y);y++){const t=(y+.5-a.y)/dy,x=Math.floor(a.x+t*dx+.5);if(y>=0&&y<H&&x>0&&x<W)add(y*W+x-1,y*W+x)}}}return b}
class Engine {
 constructor(pixels){this.initial=components(pixels).filter(a=>a.length>=12).flat();this.next=2;this.history=[];this.reset(false)}
 reset(save=true){if(save)this.save();this.pieces=[{id:1,group:1,pixels:this.initial.slice(),x:0,y:0,angle:0,tray:false}];this.seams=[];this.next=2;this.selected=null;this.metrics={cuts:0,sews:0,moves:0,rotations:0};}
 snapshot(){return clone({pieces:this.pieces,seams:this.seams,next:this.next,selected:this.selected,metrics:this.metrics})}
 save(){this.history.push(this.snapshot());if(this.history.length>35)this.history.shift()}
 undo(){const s=this.history.pop();if(!s)return false;Object.assign(this,s);return true}
 hit(p){for(const o of [...this.pieces].reverse()){if(o.tray)continue;const q=local(o,p),x=Math.floor(q.x),y=Math.floor(q.y);if(x>=0&&x<W&&y>=0&&y<H&&o.pixels.includes(y*W+x))return o}return null}
 group(g){return this.pieces.filter(o=>o.group===g)}
 groupBounds(g){const a=this.group(g).flatMap(o=>{const b=bounds(o.pixels);return [world(o,{x:b.x0,y:b.y0}),world(o,{x:b.x1,y:b.y0}),world(o,{x:b.x1,y:b.y1}),world(o,{x:b.x0,y:b.y1})]});return {x0:Math.min(...a.map(p=>p.x)),x1:Math.max(...a.map(p=>p.x)),y0:Math.min(...a.map(p=>p.y)),y1:Math.max(...a.map(p=>p.y))}}
 center(g){const b=this.groupBounds(g);return {x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2}}
 move(g,dx,dy){for(const o of this.group(g)){o.x+=dx;o.y+=dy}for(const s of this.seams.filter(s=>s.group===g))s.points=s.points.map(p=>({x:p.x+dx,y:p.y+dy}));}
 rotate(g,a,c=this.center(g)){for(const o of this.group(g)){const p=rotate({x:o.x-c.x,y:o.y-c.y},a);o.x=c.x+p.x;o.y=c.y+p.y;o.angle+=a}for(const s of this.seams.filter(s=>s.group===g))s.points=s.points.map(p=>{const r=rotate({x:p.x-c.x,y:p.y-c.y},a);return {x:r.x+c.x,y:r.y+c.y}})}
 cut(line){if(line.length<2)return false;const plans=[];for(const o of this.pieces){if(o.tray)continue;const prev=components(o.pixels),after=components(o.pixels,barriers(line.map(p=>local(o,p))));if(after.length>prev.length&&after.every(a=>a.length>=12))plans.push({o,after})}if(!plans.length)return false;this.save();const groups=new Set(plans.map(p=>p.o.group));for(const g of groups){for(const o of this.group(g))o.group=o.id;}this.seams=this.seams.filter(s=>!groups.has(s.group));for(const {o,after} of plans){this.pieces=this.pieces.filter(p=>p.id!==o.id);const a=line[0],b=line.at(-1),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;for(const pixels of after){const id=this.next++,piece={...o,id,group:id,pixels};this.pieces.push(piece);const c=this.center(id),side=(c.x-a.x)*nx+(c.y-a.y)*ny;this.move(id,nx*5*(side>=0?1:-1),ny*5*(side>=0?1:-1))}}this.metrics.cuts++;this.selected=null;return true}
 discard(g){if(!this.group(g).length)return false;for(const o of this.group(g))o.tray=true;this.selected=null;return true}
 restore(g){const group=this.group(g);if(!group.length||!group[0].tray)return false;this.save();const c=this.center(g);this.move(g, W/2-c.x,H/2-c.y);group.forEach(o=>o.tray=false);this.selected=g;return true}
 sew(line,source='player'){const visits=[];for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],steps=Math.max(1,Math.ceil(hypot(b.x-a.x,b.y-a.y)/2));for(let j=0;j<=steps;j++){const t=j/steps,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},o=this.hit(p);if(o&&visits.at(-1)?.group!==o.group)visits.push({group:o.group,p})}}const gs=[...new Set(visits.map(v=>v.group))];if(gs.length!==2||visits.length<4||visits.some((v,i)=>i&&hypot(v.p.x-visits[i-1].p.x,v.p.y-visits[i-1].p.y)>85))return false;return this.join(gs[0],gs[1],line,source)}
 join(a,b,points,source='player'){if(a===b||!this.group(a).length||!this.group(b).length)return false;this.save();for(const o of this.group(b))o.group=a;for(const s of this.seams.filter(s=>s.group===b))s.group=a;this.seams.push({group:a,points:clone(points),source});if(source==='player')this.metrics.sews++;this.selected=a;return true}
}
const api={Engine,W,H,world,local,bounds,components,barriers,clamp};if(typeof module==='object')module.exports=api;else root.SiluEngine=api;
})(globalThis);
