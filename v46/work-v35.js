'use strict';
const F35 = SiluFold35;
const prankInterval35=10000;
const hand35 = new Map();
let puzzle35, work35;
const now35 = () => performance.now();
const clock35 = ms => `${Math.floor(Math.ceil(Math.max(0,ms)/1000)/60)}:${String(Math.ceil(Math.max(0,ms)/1000)%60).padStart(2,'0')}`;
const surface35 = () => {const c=document.createElement('canvas');c.width=F35.W;c.height=F35.H;return c};
const boardArt35=new Map();
const materialPixels35=new Map();
const materials35={front:'FRONT',back:'BACK',top:'BACK',loose:'FRONT'};
for(const [name,src] of Object.entries(boardArt35Sources)){
  const img=new Image();
  boardArt35.set(name,img);
  img.onload=()=>{if(phase==='WORK'&&work35)draw35()};
  img.src=src;
}
function readyBoardArt35(name){
  const art=boardArt35.get(name);
  return art?.complete&&art.naturalWidth?art:null;
}
function texturePixels35(name){
  if(!name)return null;
  if(materialPixels35.has(name))return materialPixels35.get(name);
  const img=readyBoardArt35('BOARD_SHADOW_'+name+'_TILE');
  if(!img)return null;
  const surface=surface35(),ctx=surface.getContext('2d');
  ctx.drawImage(img,0,0,F35.W,F35.H);
  const {data}=ctx.getImageData(0,0,F35.W,F35.H);
  materialPixels35.set(name,data);
  return data;
}

function tile35(pixels, fill, edge, texture) {
  const c=surface35(), gc=c.getContext('2d'), frame=gc.createImageData(c.width,c.height);
  const shape=new Set(pixels);
  for (const k of shape) {
    const border=edge&&(!shape.has(k-1)||!shape.has(k+1)||!shape.has(k-F35.W)||!shape.has(k+F35.W));
    const color=border?edge:fill;
    frame.data.set(color,k*4);
    if(!border&&texture&&texture[k*4+3]){
      for(let channel=0;channel<3;channel++){
        const offset=k*4+channel;
        frame.data[offset]=color[channel]*.3+texture[offset]*.7;
      }
    }
  }
  gc.putImageData(frame,0,0);return c;
}
const art35=new WeakMap();
function paintTile35(gc,pixels,kind,xf=[1,0,0,1,0,0]) {
  let cache=art35.get(pixels);
  if(!cache){cache={};art35.set(pixels,cache)}
  const colors={target:[[145,115,161,85],[126,98,143,180]],front:[[67,42,83,255],[127,99,143,255]],
    back:[[113,78,129,255],[185,156,197,255]],top:[[125,85,145,255],[241,213,156,255]],
    loose:[[73,47,92,255],[224,183,111,255]],snap:[[171,230,186,130],[97,163,121,220]]};
  const texture=texturePixels35(materials35[kind]);
  if(!cache[kind]||cache[kind].texture!==texture){
    cache[kind]={texture,tile:tile35(pixels,...colors[kind],texture)};
  }
  const {tile}=cache[kind];
  gc.save();gc.transform(...xf);gc.drawImage(tile,-.5,-.5);gc.restore();
}
function stroke35(gc,a,b,color,width=2,dash=[]) {
  gc.save();gc.strokeStyle=color;gc.lineWidth=width;gc.lineCap='round';gc.setLineDash(dash);
  gc.beginPath();gc.moveTo(...a);gc.lineTo(...b);gc.stroke();gc.restore();
}
function hingeSegment35(face) {
  const [nx,ny,axis]=face.hinge, n2=nx*nx+ny*ny;
  let lo=Infinity,hi=-Infinity;
  // Use the actual boundary span, so the crease belongs to the material.
  for(const k of face.pixels){const [x,y]=F35.coord(k);if(Math.abs(nx*x+ny*y-axis)>8)continue;
    const t=(-ny*x+nx*y)/n2;lo=Math.min(lo,t);hi=Math.max(hi,t);
  }
  if(!Number.isFinite(lo)){lo=-14;hi=14}
  return [[nx*axis/n2-ny*lo,ny*axis/n2+nx*lo],[nx*axis/n2-ny*hi,ny*axis/n2+nx*hi]];
}
function imageHand35(id) {
  if(!hand35.has(id)){
    const img=new Image();img.onload=()=>{if(phase==='WORK'&&work35)draw35()};
    img.src=get(by('손/',id+'.'));hand35.set(id,img);
  }
  return hand35.get(id);
}
function paintHand35(gc,id,x,y,width,cap,align='left') {
  const img=imageHand35(id);
  if(!img.complete||!img.naturalWidth)return null;
  const h=width*img.naturalHeight/img.naturalWidth;
  const box={x:align==='right'?x-width:x,y:y-h/2,w:width,h,img};
  gc.save();gc.globalAlpha=cap;gc.drawImage(img,box.x,box.y,box.w,box.h);gc.restore();return box;
}
function heldHand35(gc,id,x,y,width,anchorX,anchorY,opacity=.88){
  const img=imageHand35(id);if(!img.complete||!img.naturalWidth)return null;
  const height=width*img.naturalHeight/img.naturalWidth;
  return paintHand35(gc,id,x-width*anchorX,y-height*(anchorY-.5),width,opacity);
}
function prankHand40(gc,s,type){
  const [id,x,y,width,ax,ay]=type==='B'
    ?[1,...s.prankCenter,F35.W*1.6,.496,.096]
    :type==='A'?[5,152,247,410,.87,.51]:[4,216,240,430,.89,.52];
  const ctx=s.prankCanvas.getContext('2d');
  const {W,H}=F35;
  ctx.clearRect(0,0,W,H);
  const box=heldHand35(ctx,id,x,y,width,ax,ay,1);
  if(!box)return null;
  const entry=type==='B'?'bottom':'left',fade=34;
  const mask=entry==='bottom'?ctx.createLinearGradient(0,H-fade,0,H):ctx.createLinearGradient(fade,0,0,0);
  mask.addColorStop(0,'#fff');
  mask.addColorStop(1,'#fff0');
  ctx.save();
  ctx.globalCompositeOperation='destination-in';
  ctx.fillStyle=mask;
  ctx.fillRect(0,0,W,H);
  ctx.restore();
  gc.drawImage(s.prankCanvas,0,0);
  return {...box,entry,fade};
}
const alpha35=new WeakMap();
function handHit35(p,box) {
  if(!box||p[0]<box.x||p[0]>=box.x+box.w||p[1]<box.y||p[1]>=box.y+box.h)return false;
  let alpha=alpha35.get(box.img);
  if(!alpha){const c=document.createElement('canvas');c.width=box.img.naturalWidth;c.height=box.img.naturalHeight;
    const x=c.getContext('2d');x.drawImage(box.img,0,0);alpha=x.getImageData(0,0,c.width,c.height);alpha35.set(box.img,alpha);}
  const x=Math.floor((p[0]-box.x)/box.w*alpha.width),y=Math.floor((p[1]-box.y)/box.h*alpha.height);
  const visibility=box.entry==='bottom'?Math.min(1,(F35.H-p[1])/box.fade):
    box.entry==='left'?Math.min(1,p[0]/box.fade):1;
  return alpha.data[(y*alpha.width+x)*4+3]*visibility>=45;
}
function say35(body,pose,cue='') {
  phone.firstElementChild.setAttribute('data-work-cue',cue);
  const panel=$('.gvoice .dpanel > div');if(panel)panel.textContent=body;
  const actor=$('.siluface');if(actor&&pose&&sil(pose))actor.src=sil(pose);
}
function cue35(id) {
  if(tutorial)return;
  const s=work35,t=now35(),rank=id==='W-TIME'||id==='W-READY'?4:id.startsWith('P-')?3:id.startsWith('L-')?2:1;
  if(rank<(s.cueRank||0)&&t<s.cueUntil)return;
  if(rank===1&&t<(s.ordinaryAfter||0))return;
  if(s.lastCue===id&&t<s.cueUntil)return;
  if(rank===1)s.ordinaryAfter=t+3000;
  s.cueRank=rank;s.cueUntil=t+2400;s.lastCue=id;
  say35(D35.work[id][1],D35.work[id][0],id);
}
function tutorialEcho36(id,pose,span=2200){
  work35.lessonEcho={id,pose,until:now35()+span};
  tutorialCue35();
}
const tutorialJoin35=()=>!!work35.snap&&work35.snap.pixels.every(k=>puzzle35.target.has(k));
function tutorialTask35(){
  const s=work35,p=puzzle35;
  if(s.step<=1)return ['펴고 접기',[
    'MOVE. 점에서 화살표 끝까지 끌어서 그림자를 펼쳐.',
    '이번엔 화살표를 따라 반대로 끌어서 접어.',
    '한 번 더 펼치면 자르기 연습으로 넘어가.'
  ][Math.min(2,s.practiceFolds)],'MOVE',3];
  if(s.step===2)return ['자르기','CUT을 누르고 점선의 왼쪽 끝에서 오른쪽 끝까지 그어.','CUT',3];
  if(s.step===3){
    if(!p.loose)return ['자투리 붙이기','보관함에 들어간 조각을 눌러 꺼내.','#tray .restore',4];
    if(!tutorialJoin35())return ['자투리 붙이기','자투리를 연한 빈 부분에 끌어다 대.','#board',4];
    return ['자투리 붙이기','민트색이 떴어. SEW를 누르면 붙어.','SEW',4];
  }
  if(s.step===4)return ['돋보기 쓰기',s.lensUntil?'그림자가 크게 보이지? 잠깐 살펴봐.':'실루의 얼굴을 눌러 그림자를 확대해.','siluTap',5];
  if(s.step===5)return ['장난 막기','작업대를 가리는 손이나 실루의 얼굴을 눌러.','siluTap',7];
  if(s.step===6)return ['장난 막기','쳇, 들켰네! 이제 작업을 마무리하자.','',12];
  return ['제출하기',s.ready?'FINISH를 눌러 연습을 끝내.':'연한 목표와 모양을 맞춘 뒤 FINISH를 눌러.','finish',14];
}
function tutorialCue35() {
  if(!tutorial)return;
  const [title,instruction,control,pose]=tutorialTask35();
  const number=[1,1,2,3,4,5,5,6][work35.step];
  const s=work35;
  const echo=s.lessonEcho;
  const cue=echo?.until>now35()?echo.id:s.step===1?(s.practiceFolds?'T-02-BACK':'T-02'):
    s.step===2?'T-03':s.step===3?'T-04':s.step===4?'T-05':s.step===5?'T-06-GUIDE':s.step===6?'T-07':'T-08';
  say35(story36Line(cue),echo?.until>now35()?echo.pose:pose,cue);
  $('#stageLabel').textContent=`연습 ${number}/6`;
  $('#workStatus35').textContent=`${number}/6 · ${title}`;
  $('#workStatus35').setAttribute('aria-label',instruction);
  phone.querySelectorAll('.v35-tutorial-action').forEach(el=>el.classList.remove('v35-tutorial-action'));
  if(control)$(/^[a-zA-Z]+$/.test(control)?'#'+control:control)?.classList.add('v35-tutorial-action');
}
function drawTutorialPath35(gc,s,p){
  if(!tutorial||s.gesture||s.animation||s.prank)return;
  const op=s.step===1?'fold':s.step===2?'cut':null;
  if(!op)return;
  const path=p.level.solutionReplay.find(step=>step.op===op);
  if(!path)return;
  const [a,b]=op==='fold'&&s.practiceFolds===1?[path.b,path.a]:[path.a,path.b];
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  stroke35(gc,a,b,'#ffe9a7',3.5,[6,4]);
  gc.fillStyle='#fff2c5';gc.beginPath();gc.arc(...a,6,0,Math.PI*2);gc.fill();
  for(const delta of [-.6,.6])stroke35(gc,b,[b[0]-16*Math.cos(angle+delta),b[1]-16*Math.sin(angle+delta)],'#ffe9a7',3.5);
}
function draw35() {
  const s=work35,p=puzzle35;if(!s||!p||phase!=='WORK')return;
  const gc=s.context, {W,H}=F35;
  gc.clearRect(0,0,W,H);paintTile35(gc,s.target,'target');
  const gesture=s.gesture, motion=(gesture?.type==='fold'?gesture:s.animation);
  for(const f of p.layers()){
    if(motion?.face?.id===f.id)continue;
    const kind=f.closed?(p.topFold()?.id===f.id?'top':'back'):'front';
    paintTile35(gc,f.pixels,kind,F35.matrix(f));
  }
  if(motion?.face){
    const f=motion.face,angle=motion.angle;
    paintTile35(gc,f.pixels,angle>Math.PI/2?'back':'front',F35.matrix(f,angle));
  }
  const fold=motion?.face||p.topFold();
  if(fold){const [a,b]=hingeSegment35(fold);stroke35(gc,a,b,p.easy?'#fff1ac':'#dabd99',p.easy?3.5:2,[5,4])}
  if(p.loose){
    const piece=gesture?.type==='piece'?{...p.loose,dx:p.loose.dx+gesture.end[0]-gesture.start[0],dy:p.loose.dy+gesture.end[1]-gesture.start[1]}:p.loose;
    paintTile35(gc,piece.pixels,'loose',F35.rotation(piece));
    if(s.snap&&!gesture)paintTile35(gc,s.snap.pixels,'snap');
  }
  const cutGuide=s.tool==='CUT'&&p.cutGuide();
  if(cutGuide&&!tutorial)stroke35(gc,cutGuide.a,cutGuide.b,'#84d3b6',2.4,[3,5]);
  drawTutorialPath35(gc,s,p);
  for(const seam of p.seams){
    const progress=s.sewFx?.seam===seam?Math.min(1,(now35()-s.sewStarted)/650):1;
    const stitch=readyBoardArt35('BOARD_SEAM_STITCH');
    gc.fillStyle='#e7bd79';
    for(let i=0;i<seam.length*progress;i+=5){
      const [x,y]=F35.coord(seam[i]);
      if(!stitch){gc.fillRect(x-1,y-1,3,3);continue}
      const [ax,ay]=F35.coord(seam[Math.max(0,i-2)]);
      const [bx,by]=F35.coord(seam[Math.min(seam.length-1,i+2)]);
      gc.save();gc.translate(x,y);gc.rotate(Math.atan2(by-ay,bx-ax)+Math.PI*.5);
      gc.drawImage(stitch,-4,-3.5,8,7);gc.restore();
    }
    if(progress<1){const [x,y]=F35.coord(seam[Math.floor(progress*(seam.length-1))]);paintHand35(gc,3,x+110,y,175,.88,'right')}
  }
  if(gesture?.type==='fold'){
    const [a,b]=hingeSegment35(gesture.face);
    const [nx,ny,axis]=gesture.face.hinge,n2=nx*nx+ny*ny;
    const [sx,sy]=gesture.start;
    const fixed=(nx*sx+ny*sy-axis)/n2;
    const px=sx-fixed*nx,py=sy-fixed*ny;
    const distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const along=distance?Math.max(0,Math.min(1,((px-a[0])*(b[0]-a[0])+(py-a[1])*(b[1]-a[1]))/(distance*distance))):0;
    heldHand35(gc,2,a[0]+(b[0]-a[0])*along,a[1]+(b[1]-a[1])*along,280,.135,.5,.78);
    const cosine=Math.cos(gesture.angle)*(gesture.face.closed?-1:1);
    heldHand35(gc,5,px+fixed*nx*cosine,py+fixed*ny*cosine,285,.79,.51,.84);
  }
  if(gesture?.type==='cut'){
    stroke35(gc,gesture.start,gesture.end,'#fff0bb',2.6,[8,5]);

  }
  if(s.cutFx)paintHand35(gc,6,W+88,s.cutFx.y,163,.8,'right');
  if(s.prank&&now35()>=s.prank.starts){
    const prank=s.prank;
    if(prank.type==='A'&&prank.face&&!prank.face.closed){
      gc.save();gc.globalAlpha=.5;paintTile35(gc,prank.face.pixels,'back',F35.matrix(prank.face,Math.PI*.7));gc.restore();
    }
    if(prank.type==='C')stroke35(gc,[49,280],[284,193],'#d68574',4,[11,7]);
    prank.box=prankHand40(gc,s,prank.type);
  }
  if(s.lensUntil>now35()){
    const [x,y]=s.lensPoint,r=58,zoom=1.8;
    const lens=s.lensCanvas, sample=lens.getContext('2d');sample.clearRect(0,0,W,H);sample.drawImage(s.canvas,0,0);
    gc.save();gc.beginPath();gc.arc(x,y,r,0,Math.PI*2);gc.clip();gc.fillStyle='#ead9bc';gc.fillRect(x-r,y-r,r*2,r*2);
    gc.drawImage(lens,x*(1-zoom),y*(1-zoom),W*zoom,H*zoom);gc.restore();
    const rim=readyBoardArt35('BOARD_LENS_RIM');
    if(rim)gc.drawImage(rim,x-r-5,y-r-5,2*r+10,2*r+10);
    else{gc.strokeStyle='#e2b478';gc.lineWidth=4;gc.beginPath();gc.arc(x,y,r,0,Math.PI*2);gc.stroke()}
  }
}
function targetImage35(pixels,kind='front') {const c=surface35();paintTile35(c.getContext('2d'),pixels,kind);return c.toDataURL()}
function thumbnail35(piece) {
  const b=F35.extent(piece.pixels),c=document.createElement('canvas');
  c.width=b.right-b.left+3;c.height=b.bottom-b.top+3;
  paintTile35(c.getContext('2d'),piece.pixels,'front',[1,0,0,1,1-b.left,1-b.top]);return c.toDataURL();
}
function boardPoint35(event) {
  const r=work35.canvas.getBoundingClientRect();
  return [(event.clientX-r.left)*F35.W/r.width,(event.clientY-r.top)*F35.H/r.height];
}
function available35() {
  if(phase!=='WORK'||work35.lock)return false;
  if(now35()>=work35.deadline){finish35(false);return false}return true;
}
function clearPrank35(direct) {
  const s=work35;s.prank=null;
  if(tutorial&&s.step===5&&direct){s.step=6;tutorialCue35();s.tutorialAfter=now35()+2200;s.lessonEcho=null;tutorialCue35()}
  else cue35(direct?'P-STOP':'P-EXPIRE');
  update35(false);
}
function beginPrank35(type) {
  const starts=now35()+(tutorial?0:380);
  work35.prank={type,starts,until:tutorial?Infinity:starts+4000,face:puzzle35.faces.find(f=>f.hinge&&!f.closed)};
  work35.pranks++;
  if(!tutorial)work35.nextPrankAt=now35()+prankInterval35;
  if(tutorial)tutorialEcho36('T-06',7);else say35(story36Line('P-'+type),7,'P-'+type);
  update35(false);
}
function chooseTool35(t) {
  if(!available35()||work35.prank||work35.animation||work35.gesture||work35.sewFx)return;
  if(t==='CUT'&&!puzzle35.cutsLeft){cue35('W-CUT-LIMIT');return}
  if(t==='SEW'&&(!puzzle35.sewsLeft||puzzle35.waitsForTrim))return;
  work35.tool=t;
  if(t==='SEW'&&work35.snap){doSew35();return}
  update35(false);
}
function useLens35() {
  if(!available35())return;
  const s=work35;
  if(s.prank){if(!tutorial&&now35()>=s.prank.starts)clearPrank35(true);return}
  if(s.gesture||s.animation)return;
  if(tutorial&&s.step<4){tutorialCue35();return}
  if(!tutorial&&s.lensUsed){cue35('L-USED');return}
  s.lensUsed=true;s.lensUntil=now35()+2000;cue35('L-START');
  if(tutorial&&s.step===4)s.tutorialPrankAt=s.lensUntil;
  update35(false);
}
function doSew35() {
  if(work35.sewFx)return;
  if(tutorial&&!tutorialJoin35()){tutorialCue35();return}
  const stitch=puzzle35.sew();
  if(!stitch){cue35('W-SEW-INVALID');return}
  work35.sewFx=stitch;work35.sewStarted=now35();work35.sewUntil=work35.sewStarted+650;
  if(tutorial&&work35.step===3){work35.step=4;tutorialEcho36('T-04-OK',14)}else cue35('W-SEW');
  update35();
}
function foldAnimation35(g,success) {
  const s=work35,to=g.face.closed?Math.PI:0,from=g.angle,start=now35(),duration=200;
  const anim={face:g.face,angle:from};s.animation=anim;
  function frame35(t){if(work35!==s||s.lock||s.animation!==anim)return;
    const k=Math.min(1,(t-start)/duration);anim.angle=from+(to-from)*Math.sin(k*Math.PI/2);draw35();
    if(k<1)requestAnimationFrame(frame35);
    else{s.animation=null;if(success&&tutorial&&s.step===1){s.practiceFolds++;if(s.practiceFolds===1)tutorialEcho36('T-02-OK',14);if(s.practiceFolds>=3&&!puzzle35.closedCount)s.step=2;tutorialCue35()}update35()}
  }
  requestAnimationFrame(frame35);
}
function install35() {
  const s=work35,c=s.canvas;
  c.addEventListener('pointerdown',e=>{
    if(!available35()||e.button!==0||s.gesture||s.animation||s.sewFx)return;
    const p=boardPoint35(e);s.lensPoint=p;
    if(s.prank){if(handHit35(p,s.prank.box))clearPrank35(true);return}
    if(s.lensUntil>now35()){draw35();return}
    let type,face;
    const selected=puzzle35.faceAt(p);
    if(s.tool==='CUT'&&(!tutorial||s.step===2)){
      if(!puzzle35.cutsLeft){cue35('W-CUT-LIMIT');return}
      if(selected){cue35('W-CUT-INVALID');return}
      type='cut';
    }else if(selected==='loose'&&(s.tool==='MOVE'||s.tool==='SEW'))type='piece';
    else if(s.tool==='MOVE'){
      face=puzzle35.foldAt(p);
      if(!face){if(selected)cue35('W-BLOCK');return}
      type='fold';cue35('W-HOLD');
      if(tutorial&&s.step===0){s.step=1;tutorialCue35()}
    }else if(s.tool==='SEW'&&s.snap?.pixels.includes(F35.key(...p.map(Math.round))))type='sew';
    else return;
    c.setPointerCapture(e.pointerId);e.preventDefault();
    s.gesture={type,face,id:e.pointerId,start:p,end:p,angle:face?.closed?Math.PI:0};draw35();
  });
  c.addEventListener('pointermove',e=>{
    const g=s.gesture;if(!g||e.pointerId!==g.id)return;g.end=boardPoint35(e);
    if(g.type==='fold'){const progress=puzzle35.foldProgress(g.face,g.start,g.end);g.angle=Math.PI*(g.face.closed?1-progress:progress)}
    draw35();
  });
  c.addEventListener('pointerup',e=>{
    const g=s.gesture;if(!g||e.pointerId!==g.id||!available35())return;
    s.gesture=null;g.end=boardPoint35(e);
    if(g.type==='fold'){
      const ok=puzzle35.fold(g.face,g.start,g.end);
      if(ok)cue35('W-FOLD');else cue35('W-BLOCK');foldAnimation35(g,ok);
    }else if(g.type==='cut'){
      if(puzzle35.cut(g.start,g.end)){
        cue35('W-CUT');s.pieceHintAt=now35()+3050;
        s.cutFx={y:g.end[1],until:now35()+360};
        if(tutorial&&s.step===2){s.step=3;tutorialEcho36('T-03-OK',14)}
      }else if(!tutorial&&stage32===3&&puzzle35.cuts===2&&!puzzle35.cutGuide()){
        say35('보관함에서 머리 쪽에서 자른 조각을 꺼낸 다음 다듬어.',6);
      }else if(!tutorial&&stage32===3){
        say35('민트색 선을 따라 조각 바깥에서 반대쪽 바깥까지 그어봐.',6);
      }else cue35('W-CUT-INVALID');
      update35();
    }else{
      const dx=g.end[0]-g.start[0],dy=g.end[1]-g.start[1];
      const tap=Math.hypot(dx,dy)<=6;
      if(tap&&s.tool==='SEW')doSew35();
      else if(!tap&&g.type==='piece')puzzle35.move(dx,dy);
      update35();
    }
  });
  c.addEventListener('pointercancel',e=>{if(s.gesture?.id===e.pointerId){s.gesture=null;draw35()}});
  c.addEventListener('lostpointercapture',e=>{if(s.gesture?.id===e.pointerId){s.gesture=null;draw35()}});
}
function tray35() {
  const tray=$('#tray');tray.replaceChildren();
  if(!puzzle35.tray.length){tray.textContent='비어 있음';return}
  for(const piece of puzzle35.tray){
    const button=document.createElement('button');button.className='restore filled';button.title=`조각 ${piece.id}`;
    button.setAttribute('aria-label',`조각 ${piece.id} 가져오기`);button.disabled=!puzzle35.level.sewBudget;
    button.innerHTML=photo(thumbnail35(piece),'tray-piece','');
    const take=()=>{
      if(!available35()||work35.prank||work35.gesture||work35.animation||!puzzle35.retrieve(piece.id))return false;
      work35.tool=puzzle35.waitsForTrim?'CUT':'SEW';return true;
    };
    button.onclick=()=>{if(take())update35()};
    let origin=null;
    button.addEventListener('pointerdown',e=>{if(!button.disabled){origin=[e.clientX,e.clientY];button.setPointerCapture(e.pointerId)}});
    button.addEventListener('pointercancel',()=>{origin=null});
    button.addEventListener('pointerup',e=>{
      if(!origin||Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<12)return;
      origin=null;const at=boardPoint35(e);
      if(at[0]<0||at[0]>F35.W||at[1]<0||at[1]>F35.H||!take())return;
      const from=F35.project(F35.rotation(puzzle35.loose),...puzzle35.loose.pivot);
      puzzle35.move(at[0]-from[0],at[1]-from[1]);
      update35();
    });
    tray.append(button);
  }
}
function update35(rebuild=true) {
  const s=work35,p=puzzle35;
  if(rebuild)tray35();s.snap=p.snap();s.ready=p.measure().ready;
  const sel=$('#selection');sel.style.display=p.loose?'block':'none';
  if(p.loose){const b=F35.extent(F35.pixelSet(p.loose.pixels,F35.rotation(p.loose)));
    if(Number.isFinite(b.left)){
      const left=Math.min(b.left,F35.W-54);
      const top=Math.max(35,b.top);
      sel.classList.toggle('rotate-below',top<100&&b.bottom<F35.H-106);
      Object.assign(sel.style,{left:`${left}px`,top:`${top}px`,width:`${Math.min(F35.W-32-left,Math.max(22,b.right-left))}px`,height:`${Math.max(22,b.bottom-b.top)}px`});
    }
  }
  for(const name of ['CUT','MOVE','SEW']){
    const b=$('#'+name);b.classList.toggle('selected',s.tool===name);
    if(name==='SEW')b.classList.toggle('v35-sew-ready',tutorial?tutorialJoin35():!!s.snap);
    b.disabled=(name==='CUT'&&!p.cutsLeft)||(name==='SEW'&&(!p.sewsLeft||p.waitsForTrim));
  }
  $('#undo').disabled=!p.history.length;
  const done=s.ready&&(!tutorial||s.step===7);
  $('#finish').setAttribute('aria-disabled',String(!done));$('#finish').classList.toggle('v35-ready',done);
  $('#mode').textContent=`${s.tool} · 작업대`;
  const status=$('#workStatus35');
  status.textContent=s.snap?'붙일 수 있어요 · SEW':`가위 ${p.cutsLeft} · 봉제 ${p.sewsLeft} · 장난 ${s.pranks}회`;
  if(!tutorial&&stage32===3&&p.sewsLeft&&!s.snap&&p.cuts===2){
    status.textContent=p.cutGuide()?'CUT · 민트선으로 자투리 다듬기':'보관함에서 머리 쪽 조각 꺼내기';
  }
  if(!tutorial&&stage32===3&&p.sewsLeft&&!s.snap&&!p.cutsLeft){
    status.textContent=p.loose?'조각을 왼쪽 가방 자리에 대기':'보관함에서 다듬은 가방 조각 꺼내기';
  }
  if(tutorial)tutorialCue35();
  if(done&&!s.wasReady&&!tutorial)cue35('W-READY');s.wasReady=done;
  draw35();
}
function tick35() {
  if(phase!=='WORK'||work35.lock)return;
  const s=work35,t=now35(),left=s.deadline-t;
  if(left<=0){finish35(false);return}
  const watch=$('#watch');watch.textContent=tutorial?'∞':clock35(left);
  watch.classList.toggle('urgent',left<=5000);
  if(left<=5000&&!s.warned){s.warned=true;cue35('W-TIME')}
  if(s.lensUntil&&t>=s.lensUntil){s.lensUntil=0;draw35()}
  if(s.sewFx){if(t>=s.sewUntil)s.sewFx=null;draw35()}
  if(s.pieceHintAt&&t>=s.pieceHintAt){s.pieceHintAt=0;if(!tutorial&&!s.prank&&!s.gesture)cue35('W-PIECE')}
  if(s.cutFx&&t>=s.cutFx.until){s.cutFx=null;draw35()}
  if(s.prank&&!s.prank.shown&&t>=s.prank.starts){
    s.prank.shown=true;
    if(!tutorial)cue35('P-'+s.prank.type);
    draw35();
  }
  if(s.prank&&t>=s.prank.until)clearPrank35(false);
  if(tutorial&&s.lessonEcho&&t>=s.lessonEcho.until){s.lessonEcho=null;tutorialCue35()}
  if(!tutorial&&s.cueUntil&&t>=s.cueUntil){
    s.cueUntil=0;
    if(!s.prank)say35('',1);
  }
  if(s.gesture||s.animation||s.prank||s.sewFx||s.lensUntil)return;
  if(tutorial){
    if(s.step===4&&s.tutorialPrankAt&&t>=s.tutorialPrankAt){s.step=5;beginPrank35('B')}
    if(s.step===6&&t>=s.tutorialAfter){s.step=7;tutorialCue35();update35(false)}
    return;
  }
  if(t>=s.nextPrankAt&&!s.ready)beginPrank35(s.prankTypes[s.pranks%s.prankTypes.length]);
}
function startWork35(isTutorial=false) {
  tutorial=isTutorial;
  const level=SiluLevels35[isTutorial?0:stage32];
  puzzle35=new F35.Puzzle(level);
  const started=now35();deadline=isTutorial?Infinity:started+level.durationMs;
  show(view17(fdata(isTutorial?'UI04_TUTORIAL':'UI07_WORK_TABLE')),'WORK');
  const c=$('#canvas');c.width=F35.W;c.height=F35.H;
  const status=document.createElement('div');status.id='workStatus35';status.className='v35-work-status';$('#board').append(status);
  $('.tutorial-guide')?.remove();
  const target=[...puzzle35.target],bounds=F35.extent(target);
  work35={canvas:c,context:c.getContext('2d'),target,tool:'MOVE',deadline,started,step:1,practiceFolds:0,
    prankTypes:stage32===1?['B','C']:['B','C','A'],nextPrankAt:started+prankInterval35,
    prankCenter:[(bounds.left+bounds.right)/2,(bounds.top+bounds.bottom)/2],
    pranks:0,prankCanvas:surface35(),lensPoint:[170,230],lensUntil:0,lensCanvas:surface35(),lock:false};
  const badge=$('.stagebadge span');if(badge&&!isTutorial)badge.textContent=D35.stages[stage32].title;
  $('#watch').classList.add('v35-clock');
  if(typeof applyMaster30==='function')applyMaster30(phone.firstElementChild,isTutorial?'UI04_TUTORIAL':'UI07_WORK_TABLE');
  install35();for(const name of ['CUT','MOVE','SEW'])bind(name,()=>chooseTool35(name));
  bind('siluTap',useLens35);
  bind('undo',()=>{if(available35()&&!work35.gesture&&!work35.animation&&!work35.prank&&puzzle35.undo()){
    cue35('W-UNDO');if(tutorial&&work35.step>=2){work35.step=puzzle35.closedCount?1:puzzle35.sews?work35.step:puzzle35.cuts?3:2;tutorialCue35()}update35();
  }});
  bind('reset',()=>{if(available35()&&!work35.gesture&&!work35.animation&&!work35.prank){
    puzzle35.reset();work35.tool='MOVE';cue35('W-RESET');if(tutorial){work35.step=1;work35.practiceFolds=0;work35.tutorialPrankAt=0;tutorialCue35()}update35();
  }});
  bind('finish',()=>finish35(true));
  bind('rotate',()=>{if(available35()&&!work35.prank&&!work35.gesture&&puzzle35.turn())update35()});
  if(tutorial)tutorialEcho36('T-01',3);else say35('',1);
  imageHand35(1);imageHand35(2);imageHand35(3);imageHand35(4);imageHand35(5);imageHand35(6);
  fit35();update35();tick35();timer=setInterval(tick35,80);
}
function finish35(requested) {
  const s=work35;if(phase!=='WORK'||!s||s.lock)return;
  const t=now35(),record=puzzle35.measure(),canFinish=record.ready&&(!tutorial||s.step===7)&&!s.prank&&!s.animation&&!s.gesture&&!s.sewFx;
  const outcome=F35.outcome(t,s.deadline,requested,canFinish);
  if(!outcome){if(requested)cue35('W-NOTFIT');return}
  s.lock=true;s.prank=null;s.gesture=null;s.animation=null;clearTimers();
  if(tutorial){story36Shot('UI03_OPENING','T-09',15,door36,client35,{next:'첫 손님 만나기'});return}
  const actual=targetImage35([...puzzle35.material()]);
  const initial=new F35.Puzzle(puzzle35.level);
  const originalCanvas=surface35(),originalContext=originalCanvas.getContext('2d');
  for(const face of initial.layers()){
    paintTile35(originalContext,face.pixels,face.closed?'back':'front',F35.matrix(face));
  }
  result35({...record,outcome,elapsed:Math.min(t-s.started,puzzle35.level.durationMs),remaining:Math.max(0,s.deadline-t),
    actual,target:targetImage35(s.target,'target'),original:originalCanvas.toDataURL(),level:puzzle35.level,delivered:false});
}
