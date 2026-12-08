(function (root) {
  'use strict';
  const W = 341, H = 487;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const coord = k => [k % W, Math.floor(k / W)];
  const key = (x, y) => y * W + x;
  const identity = [1, 0, 0, 1, 0, 0];
  function decode(runs) {
    const pixels = [];
    for (let i = 0; i < runs.length; i += 2) {
      for (let j = 0; j < runs[i + 1]; j++) pixels.push(runs[i] + j);
    }
    return pixels;
  }
  function extent(pixels) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const k of pixels) {
      const [x, y] = coord(k);
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
    return {left, top, right, bottom};
  }
  function foldMatrix(hinge, angle) {
    if (!hinge) return identity;
    const [nx, ny, axis] = hinge;
    const factor = (Math.cos(angle) - 1) / (nx * nx + ny * ny);
    return [1 + nx * nx * factor, nx * ny * factor, nx * ny * factor,
      1 + ny * ny * factor, -nx * axis * factor, -ny * axis * factor];
  }
  function project(matrix, x, y) {
    const [a, b, c, d, e, f] = matrix;
    return [a*x+c*y+e, b*x+d*y+f];
  }
  function matrix(face, angle) {
    return face.hinge ? foldMatrix(face.hinge, angle ?? (face.closed ? Math.PI : 0)) : identity;
  }
  function rotation(piece) {
    const [cx,cy] = piece.pivot;
    const turns = ((piece.turns % 4) + 4) % 4;
    const c = [1,0,-1,0][turns], s = [0,1,0,-1][turns];
    return [c,s,-s,c,cx-c*cx+s*cy+piece.dx,cy-s*cx-c*cy+piece.dy];
  }
  function pixelSet(pixels, transform = identity) {
    const set = new Set();
    for (const k of pixels) {
      const [x,y] = project(transform,...coord(k)).map(Math.round);
      if (x>=0 && x<W && y>=0 && y<H) set.add(key(x,y));
    }
    return set;
  }
  function makePiece(id, pixels) {
    const b = extent(pixels);
    return {id, pixels, dx:0, dy:0, turns:0,
      pivot:[Math.round((b.left+b.right)/2), Math.round((b.top+b.bottom)/2)]};
  }
  function keepInBoard(piece) {
    const xf=rotation(piece);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const k of piece.pixels){const [x,y]=project(xf,...coord(k));left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
    piece.dx+=left<0?-left:right>=W?W-1-right:0;
    piece.dy+=top<0?-top:bottom>=H?H-1-bottom:0;
  }
  function pointKey(p) {
    const [x,y] = p.map(Math.round);
    return x>=0 && x<W && y>=0 && y<H ? key(x,y) : -1;
  }
  function attachment(actual,pixels,dx,dy){
    const shifted=[],seam=[];
    for(const k of pixels){
      const [x,y]=coord(k),a=x+dx,b=y+dy,n=key(a,b);
      if(a<0||a>=W||b<0||b>=H||actual.has(n))return null;
      shifted.push(n);
      if((a>0&&actual.has(n-1))||(a<W-1&&actual.has(n+1))||
         (b>0&&actual.has(n-W))||(b<H-1&&actual.has(n+W)))seam.push(n);
    }
    return seam.length>=3?{dx,dy,pixels:shifted,seam}:null;
  }
  class Puzzle {
    constructor(level, easy = false) {
      this.level = level;
      this.easy = easy;
      this.target = new Set(decode(level.targetMask));
      this.history = [];
      this.reset(false);
    }
    get cutsLeft() { return this.level.cutBudget - this.cuts; }
    get sewsLeft() { return this.level.sewBudget - this.sews; }
    get waitsForTrim() { return this.level.id===3&&this.cutsLeft>0; }
    get closedCount() { return this.faces.filter(f=>f.closed).length; }
    reset(save = true) {
      if (save) this.remember();
      this.faces = this.level.faceData.map(data=>({...data, pixels:decode(data.mask), closed:!!data.hinge}));
      this.tray=[]; this.loose=null; this.cuts=0; this.sews=0; this.nextPiece=1; this.seams=[];
    }
    remember() {
      this.history.push({faces:this.faces.map(f=>({...f})), tray:this.tray.map(p=>({...p})), loose:this.loose&&{...this.loose},
        cuts:this.cuts, sews:this.sews, nextPiece:this.nextPiece, seams:this.seams.slice()});
    }
    undo() {
      const state=this.history.pop();
      if (!state) return false;
      Object.assign(this,state); return true;
    }
    layers() {
      return this.faces.slice().sort((a,b)=>Number(a.closed)-Number(b.closed)||a.order-b.order);
    }
    faceAt(p) {
      const k = pointKey(p);
      if (this.loose && pixelSet(this.loose.pixels,rotation(this.loose)).has(k)) return 'loose';
      for (const f of this.layers().reverse()) if (pixelSet(f.pixels,matrix(f)).has(k)) return f.id;
      return null;
    }
    topFold() { return this.layers().reverse().find(f=>f.closed); }
    foldAt(p) {
      const top=this.topFold(),open=this.faces.find(f=>f.hinge&&!f.closed);
      const layers=this.layers().reverse().map(f=>({f,visible:pixelSet(f.pixels,matrix(f))}));
      const loose=this.loose&&pixelSet(this.loose.pixels,rotation(this.loose));
      const offsets=[[0,0],[-3,0],[3,0],[0,-3],[0,3],[-6,0],[6,0],[0,-6],[0,6]];
      for(const [dx,dy] of offsets){
        const k=pointKey([p[0]+dx,p[1]+dy]);
        if(loose?.has(k))continue;
        const f=layers.find(layer=>layer.visible.has(k))?.f;
        if(f&&(f===top||f===open))return f;
      }
      return null;
    }
    foldProgress(face, start, end) {
      const [nx,ny,axis]=face.hinge;
      const from=nx*start[0]+ny*start[1]-axis;
      const to=nx*end[0]+ny*end[1]-axis;
      return clamp((from-to)/from/2||0,0,1);
    }
    fold(face, start, end) {
      if (this.foldAt(start)?.id!==face.id || this.foldProgress(face,start,end)<(this.easy?.40:.57)) return false;
      this.remember(); face.closed=!face.closed; return true;
    }
    cutGuide() {
      if(![0,3].includes(this.level.id)||this.closedCount||!this.cutsLeft)return null;
      const step=this.level.solutionReplay.filter(s=>s.op==='cut')[this.cuts];
      if(step.face!=='loose')return step;
      if(this.loose?.id!==2)return null;
      const xf=rotation(this.loose);
      return {...step,a:project(xf,...step.a),b:project(xf,...step.b)};
    }
    guidedCut(a,b,selected) {
      const guide=this.cutGuide();
      if(!guide||guide.face!==selected.id)return [a,b];
      const [x,y]=guide.a,[u,v]=guide.b;
      const length=Math.hypot(u-x,v-y),tx=(u-x)/length,ty=(v-y)/length;
      const along=([px,py])=>(px-x)*tx+(py-y)*ty;
      const distance=([px,py])=>Math.abs((py-y)*tx-(px-x)*ty);
      const tolerance=this.level.id===3?(this.easy?18:12):(this.easy?13:8);
      if(Math.max(distance(a),distance(b))>tolerance)return [a,b];
      const start=along(a),end=along(b);
      const onLine=t=>[x+t*tx,y+t*ty];
      const p=onLine(start),q=onLine(end);
      if(selected.visible.has(pointKey(p))||selected.visible.has(pointKey(q)))return [a,b];
      return [p,q];
    }
    cut(a,b) {
      if (!this.cutsLeft || Math.hypot(b[0]-a[0],b[1]-a[1]) < 16) return null;
      const layers=this.layers().map(f=>({id:f.id,face:f,pixels:f.pixels,xf:matrix(f)}));
      if(this.loose)layers.push({id:'loose',pixels:this.loose.pixels,xf:rotation(this.loose)});
      for(const l of layers)l.visible=pixelSet(l.pixels,l.xf);
      const at = p=>layers.slice().reverse().find(l=>l.visible.has(pointKey(p)));
      if(at(a)||at(b))return null;
      let length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      let selected;
      for(let i=0;i<=Math.ceil(length*2)&&!selected;i++){
        const t=i/Math.ceil(length*2);
        selected=at([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
      if(!selected)return null;
      const swipeStart=a;
      [a,b]=this.guidedCut(a,b,selected);
      if([0,3].includes(this.level.id)&&a===swipeStart)return null;
      length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length<16||at(a)||at(b))return null;
      const negative=[],positive=[],sideMap=new Map();
      for(const k of selected.pixels){
        const [x,y]=project(selected.xf,...coord(k));
        const s=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
        const side=s<0?negative:positive;
        side.push(k);sideMap.set(k,s<0);
      }
      if(negative.length<8||positive.length<8)return null;
      let crosses=false;
      for(const k of negative){
        const px=k%W;
        for(const n of [px>0?k-1:-1,px<W-1?k+1:-1,k-W,k+W]){
          if(sideMap.get(n)!==false)continue;
          const [x,y]=project(selected.xf,...coord(k));
          const along=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/length;
          if(along<-1||along>length+1)return null;
          crosses=true;
        }
      }
      if(!crosses)return null;
      this.remember();
      if(selected.id==='loose'){
        const [upper,lower]=extent(negative).top<=extent(positive).top?[negative,positive]:[positive,negative];
        this.tray.push({...this.loose,pixels:lower},{...this.loose,id:this.nextPiece++,pixels:upper});
        this.loose=null;
      }else{
        const [keep,scrap]=negative.length>=positive.length?[negative,positive]:[positive,negative];
        selected.face.pixels=keep;
        this.tray.push(makePiece(this.nextPiece++,[...pixelSet(scrap,selected.xf)]));
      }
      this.cuts++;
      return selected.id;
    }
    retrieve(id) {
      const index=this.tray.findIndex(p=>p.id===id);
      if(!this.level.sewBudget||index<0)return false;
      this.remember();
      const piece=this.tray.splice(index,1)[0];
      if(this.loose)this.tray.push(this.loose);
      this.loose=piece; return true;
    }
    move(dx,dy) {
      if(!this.loose||Math.hypot(dx,dy)<1)return false;
      this.remember();this.loose.dx+=Math.round(dx);this.loose.dy+=Math.round(dy);keepInBoard(this.loose);return true;
    }
    turn() {
      if(!this.loose)return false;
      this.remember();this.loose.turns=(this.loose.turns+1)%4;keepInBoard(this.loose);return true;
    }
    material() {
      const set = new Set();
      for(const f of this.faces)for(const p of pixelSet(f.pixels,matrix(f)))set.add(p);
      return set;
    }
    snap() {
      if(!this.loose||!this.sewsLeft||this.closedCount||this.waitsForTrim)return null;
      const actual=this.material();
      const pixels=pixelSet(this.loose.pixels,rotation(this.loose));
      if(pixels.size<8||pixels.size!==this.loose.pixels.length)return null;
      const guided=this.targetSnap(actual,pixels);
      if(guided||this.level.id===3)return guided;
      const touching=attachment(actual,pixels,0,0);
      if(touching)return touching;
      const radius=this.easy?5:3;
      for(let distance=1;distance<=radius;distance++){
        for(let dx=-distance;dx<=distance;dx++){
          const dy=distance-Math.abs(dx);
          const joined=attachment(actual,pixels,dx,dy)||(dy&&attachment(actual,pixels,dx,-dy));
          if(joined)return joined;
        }
      }
      return null;
    }
    targetSnap(actual,pixels) {
      const missing=[...this.target].filter(p=>!actual.has(p));
      if(!missing.length)return null;
      const m=extent(missing),p=extent(pixels);
      const dx=m.left-p.left,dy=m.top-p.top;
      const reach=this.level.id===3?(this.easy?42:32):(this.easy?25:12);
      if(Math.hypot(dx,dy)>reach)return null;
      const joined=attachment(actual,pixels,dx,dy);
      if(!joined)return null;
      let good=0;
      for(const k of joined.pixels)if(this.target.has(k))good++;
      if(this.level.id===3)return good===joined.pixels.length&&good===missing.length?joined:null;
      return good/joined.pixels.length>=.96&&good/missing.length>=.96?joined:null;
    }
    sew() {
      const snap=this.snap();if(!snap)return null;
      this.remember();
      this.faces.push({id:'sewn'+this.loose.id,pixels:snap.pixels,order:0,closed:false});
      this.seams.push(snap.seam);this.loose=null;this.sews++;return snap;
    }
    measure() {
      const actual=this.material();let intersection=0;
      for(const k of actual)if(this.target.has(k))intersection++;
      const missing=(this.target.size-intersection)/this.target.size,excess=(actual.size-intersection)/this.target.size;
      const iou=intersection/(actual.size+this.target.size-intersection);
      return {iou,missing,excess,closed:this.closedCount,cuts:this.cuts,sews:this.sews,
        ready:iou>=.97&&missing<=.02&&excess<=.02&&!this.closedCount&&this.cuts===this.level.cutBudget&&this.sews===this.level.sewBudget};
    }
  }
  function outcome(now, deadline, finish, ready) {
    if(now>=deadline)return 'TIMEOUT';
    return finish&&ready?'SUCCESS':null;
  }
  const api={Puzzle,W,H,decode,coord,key,extent,matrix,rotation,project,pixelSet,outcome};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.SiluFold35=api;
})(globalThis);
