'use strict';
const scene35Mount = mount18;
// Keep the scene renderer while v35 owns the stage transitions.
mount18=function(id,markup,state){const node=scene35Mount(id,markup,state);fit35();return node};
const menu35Base=menu;
menu=function(){
  stage32=1;
  const rendered=menu35Base();
  function wire(){bind('start',opening35);fit35()}
  if(rendered?.then)return rendered.then(wire);wire();
};
const display35 = (d,name,text,align='center') => text18(node18(d,name),text,undefined,align);
const openingFloor35=620;
function shot35(id,who,pose,back,text,done,options={}) {
  const d=sceneData18(id),isGuest=who==='손님',hasActor=options.actor||pose;
  const slot=node18(d,isGuest?'CHAR_CLIENT':'CHAR_SILU')||d.find(x=>['CHAR_CLIENT','CHAR_SILU'].includes(x.name));
  const grounded=id==='UI03_OPENING';
  const actorSlot=slot&&grounded?{...slot,y:94,height:openingFloor35-94}:slot;
  const actor=hasActor&&slot?image18(actorSlot,options.actor||(isGuest?cust(pose):sil(pose)),'contain',undefined,
    grounded?'cast18 v35-grounded':'cast18'):'';
  const name=who==='SYSTEM'?'이야기':who;
  const next=options.next||'다음';
  const scene=mount18(id,base18(d,back)+chapter18(d,options.caption)+actor+dialog18(d,name,text)+
    btn18(d,'ACTION_NEXT','next',next)+(options.skip?skip18(d):''),options.state||'DIALOG');
  if(options.cue)scene.setAttribute('data-cue',options.cue);
  if(options.storyScene)scene.setAttribute('data-story-scene',String(options.storyScene));
  bind('next',done);if(options.skip)bind('skip',options.skip);
}
function pages35(body,max=74){
  const text=body.trim().replace(/\s+/g,' ');
  if(text.length<=max)return [text];
  // Keep a spoken cue together. Only long passages split at sentence endings.
  const pages=[];
  let page='';
  for(const sentence of text.split(/(?<=[.!?])\s+/)){
    const next=page?page+' '+sentence:sentence;
    if(page&&next.length>max){pages.push(page);page=sentence}
    else page=next;
  }
  if(page)pages.push(page);
  return pages;
}
const street36='낯 시간의 마을 거리',shop36='재단소 내부',bench36='그림자 재단 작업대',
  dusk36='해 질 무렵의 마을 거리',door36='실루의 그림자 재단소 외관';
const opening36=[
  ['01',1,street36,1],['02',1,street36,1],['02A',1,street36,1],
  ['03',2,street36,1],['04',2,street36,1],
  ['05',3,bench36,3],['06',3,bench36,6],['06A',3,bench36,1],['07',3,shop36,1],
  ['08',4,street36,1],['08A',4,street36,1],['09',4,shop36,1],
  ['10',5,shop36,1],['11',5,shop36,1],['11A',5,shop36,1],
  ['12',5,shop36,20],['12A',5,shop36,5],
  ['13',6,bench36,3],['13A',6,bench36,3],
  ['13B',6,shop36,20],['13C',6,shop36,1],['13D',6,bench36,3],
  ['14',6,bench36,3],['14C',6,bench36,3],['14D',6,shop36,20],
  ['14A',6,shop36,1],['14B',6,shop36,20],['15',6,shop36,1],
  ['15A',6,shop36,1],['16',6,shop36,20],
  ['17',7,street36,1],['18',7,dusk36,1],['18A',7,dusk36,1],['19',7,dusk36,10],
  ['20',8,door36,1],['21',8,shop36,2],['22',8,shop36,3]
];
const ownerScenes45=new Set(['01','02','02A','03','04','08A','10','11','11A','13C','14A','15','15A','17','18','18A']);
const ownerPortrait45='opening-art/OPEN_05_HESITANT_OWNER.webp';
function story36Shot(screen,cue,pose,back,done,options={}){
  const [who,line]=story36Cues[cue];
  const pages=pages35(line);
  let page=0;
  function draw(){
    const last=page===pages.length-1;
    shot35(screen,who,pose,back,pages[page],()=>{if(last)done();else{page++;draw()}},
      {...options,cue,next:last?options.next:'다음'});
  }
  draw();
}
const story36Results=new Map();
function tutorialIntro40(){
  const lesson=[
    '발표하고 싶지만 실패가 무서우면, 이미 가진 용기도 그림자 안쪽에 접혀.',
    '햇빛이 마음과 그림자를 이어줘. 접힌 면을 펼치면, 안에 있던 용기를 꺼내기 쉬워져.',
    '내가 펼치는 건 그림자야. 첫 문장을 말하는 건 손님이지. 이제 네가 펼쳐 봐!'
  ];
  function showLesson(index=0){
    const last=index===lesson.length-1;
    shot35('UI03_OPENING','실루',3,bench36,lesson[index],
      last?()=>startWork35(true):()=>showLesson(index+1),
      {cue:'T-EXAMPLE-'+(index+1),next:last?'그림자 살펴보기':'다음'});
  }
  showLesson();
}
function opening35() {
  story36Results.clear();
  const training=tutorialIntro40;
  const summaries=pages35(story36Summary);
  function summary(i=0){
    const last=i===summaries.length-1;
    shot35('UI03_OPENING','SYSTEM',1,i<2?street36:dusk36,summaries[i],last?training:()=>summary(i+1),
      {next:last?'연습 시작':'다음'});
  }
  function paint(index=0){
    const [number,scene,back,pose]=opening36[index];
    const cue='OPEN-'+number,last=index===opening36.length-1;
    const actor=ownerScenes45.has(number)?ownerPortrait45:undefined;
    story36Shot('UI03_OPENING',cue,pose,back,last?training:()=>paint(index+1),
      {skip:()=>summary(),next:last?'연습 시작':'다음',actor,storyScene:scene});
  }
  paint();
}
function client35() {
  const stage=D35.stages[stage32],prefix='S'+stage32;
  const tail=['IN-01','IN-02','IN-03','IN-04','BR-01','BR-01A','BR-02'];
  const poses=[3,stage.bad,stage.bad,stage.bad,stage32===3?20:5,stage32===3?20:5,10];
  function next(index=0){
    const last=index===tail.length-1;
    story36Shot(index<4?'UI05_CLIENT_DIALOGUE':'UI06_SILU_BRIEFING',prefix+'-'+tail[index],poses[index],shop36,
      last?()=>startWork35(false):()=>next(index+1),{next:last?'작업 시작':'다음'});
  }
  next();
}
function metrics35(record) {
  return [['형태 일치율',`${(record.iou*100).toFixed(1)}%`],['남은 접힘',`${record.closed}면`],
    ['작업 시간',`${clock35(record.elapsed)} / ${clock35(record.level.durationMs)}`],
    ['가위질',`${record.cuts} / ${record.level.cutBudget}`],['봉제',`${record.sews} / ${record.level.sewBudget}`]];
}
function deliver41(record){
  story36Shot('UI10_CLIENT_RESULT','R-DELIVER',20,shop36,()=>{
    record.delivered=true;
    customerResult35(record);
  },{state:'RESULT',next:'손님의 첫 시도'});
}
function result35(record) {
  const id='UI09_EVALUATION',d=sceneData18(id),ok=record.outcome==='SUCCESS';
  const title=ok?'맞춤 재단 완료':'시간 초과 · 미완성';
  const targetBox=node18(d,'YOUR_CUT_RESULT');
  const imageA={...targetBox,x:39,width:70},imageT={...targetBox,x:109,width:70};
  const actor=node18(d,'CHAR_SILU_EVALUATION');
  const rows=d.filter(n=>n.name.startsWith('RATING_')&&n.type==='FRAME');
  const stats=metrics35(record).map(([label,val],i)=>{
    const p=rows[i].path+'/';
    return text18(node18(d,'LABEL',p),label)+text18(node18(d,'VALUE',p),val,undefined,'right');
  }).join('');
  const caption=(x,text)=>text18({x,y:291,width:70,height:23,fontSize:11},text,undefined,'center');
  story36Results.set(record.level.id,record);
  const cues=['E-INTRO',ok?'E-OK':'E-FAIL'];
  let step=0,page=0;
  function paint(){
    const cue=cues[step],pages=pages35(story36Line(cue));
    const portrait=step?(ok?15:20):19;
    const advance=step===0||page<pages.length-1;
    const scene=mount18(id,base18(d,'재단소 내부')+box18(node18(d,'RESULT_HEAD_BG'),null,'panel18')+
    display35(d,'RESULT_TITLE','실루의 검품 기록')+display35(d,'RESULT_BRANCH',title)+box18(node18(d,'ART_BG'),'#f6ead680','panel18')+
    image18(imageA,record.actual)+image18(imageT,record.target)+caption(39,'작업 그림자')+caption(109,'목표 그림자')+
    image18(actor,sil(portrait))+image18(node18(d,'EVALUATION_FRAME'),ui('결과 평가 패널'),'fill')+
    text18({...node18(d,'GRADE'),width:259,fontSize:25},title)+stats+
    display35(d,'EVAL_COMMENT',pages[page],'left')+
    btn18(d,'ACTION_DELIVER','reaction',advance?'다음':ok?'그림자 전달하기':'손님 만나기'),'EVALUATE');
    scene.setAttribute('data-cue',cue);
    bind('reaction',()=>{if(++page<pages.length){paint();return}
      if(step===0){step=1;page=0;paint()}else if(ok)deliver41(record);else customerResult35(record)});
  }
  paint();
}
function customerResult35(record) {
  const ok=record.outcome==='SUCCESS',stage=D35.stages[stage32];
  const back=ok?stage.back:'재단소 내부';
  const asset=ok?get(record.level.source.path):cust(stage.bad);
  const id=ok?'UI10_PRESENTATION':'UI10_CLIENT_RESULT';
  story36Shot(id,'S'+stage32+'-RES-'+(ok?'OK':'FAIL'),ok?stage.good:stage.bad,back,()=>{
    const id='UI10_CLIENT_RESULT',d=sceneData18(id),cue=ok?'R-OK':'R-FAIL';
    const pages=pages35(story36Line(cue));
    let page=0;
    function reply(){
      const last=page===pages.length-1;
      const scene=mount18(id,base18(d,shop36)+chapter18(d,ok?'맞춤 재단 완료':'오늘의 작업 기록')+
        cast18(d,'실루',20)+dialog18(d,'실루',pages[page])+
        (last?btn18(d,'ACTION_NOTE','picks','실루의 노트'):'')+
        btn18(d,'ACTION_NEXT','end',last?(stage32===3?'일몰':'다음 손님'):'다음'),'RESULT');
      scene.setAttribute('data-cue',cue);
      if(last)bind('picks',()=>notebook35(record));
      bind('end',last?nextStage35:()=>{page++;reply()});
    }
    reply();
  },{actor:asset,state:'RESULT'});
}
function notebook35(record) {
  const id='UI11_SILUS_NOTE',d=sceneData18(id),book=node18(d,'펼쳐진 작업 노트 2');
  function card(x,src,label,cls){return image18({x,y:431,width:110,height:107},src,'contain',undefined,cls)+
      text18({x,y:533,width:110,height:24,fontSize:11},label,undefined,'center')}
  const details=`${clock35(record.elapsed)} 작업  ·  가위 ${record.cuts}회  ·  봉제 ${record.sews}회`;
  const cues=record.outcome==='SUCCESS'?['NOTE']:['NOTE','NOTE-FAIL'];
  const pages=cues.flatMap(cue=>pages35(story36Line(cue)).map(text=>({cue,text})));
  const unmet=[
    record.closed?'접힘 '+record.closed+'면 남음':'',
    record.missing>.02||record.excess>.02?'목표 윤곽 불일치':'',
    record.cuts!==record.level.cutBudget?'재단 횟수 미충족':'',
    record.sews!==record.level.sewBudget?'봉제 횟수 미충족':''
  ].filter(Boolean);
  let page=0;
  function paint(){
  const scene=mount18(id,base18(d,'재단소 내부')+image18(book,ui('펼쳐진 작업 노트'),'fill')+
    box18(node18(d,'NOTE_HEADER_BG'),null,'panel18')+image18(node18(d,'NOTE_COVER'),ui('실루의 작업 노트 표지'))+
    display35(d,'NOTE_TITLE','실루의 재단 노트','left')+display35(d,'YOUR_CUT_TITLE','나의 작업')+
    image18({...node18(d,'YOUR_CUT_SHADOW'),height:204},record.actual)+
    display35(d,'YOUR_CUT_BRANCH',record.outcome==='SUCCESS'?'맞춤 재단 완료':'시간 초과 · 미완성')+
    display35(d,'PICK_TITLE','그림자 비교')+card(66,record.original,'의뢰 원본','v35-note-original')+card(219,record.target,'목표 그림자')+
    text18({x:55,y:556,width:280,height:26,fontSize:11},details,undefined,'center')+
    (record.outcome==='TIMEOUT'&&unmet.length?text18({x:55,y:583,width:280,height:30,fontSize:11},unmet.join(' · '),undefined,'center'):'')+
    dialog18(d,'실루',pages[page].text)+btn18(d,'ACTION_NEXT','end',page<pages.length-1?'다음':stage32===3?'일몰':'다음 손님'),'NOTE');
  scene.setAttribute('data-cue',pages[page].cue);
  bind('end',()=>{if(++page<pages.length)paint();else nextStage35()});
  }
  paint();
}
function nextStage35(){
  if(stage32===3){ending35();return}
  story36Shot('UI10_CLIENT_RESULT','NEXT',14,shop36,()=>{stage32++;client35()},{state:'RESULT',next:'다음 손님'});
}
function ending35(){
  const successes=[...story36Results.values()].filter(r=>r.delivered);
  const shots=[['END-01',10,dusk36],['END-02',20,dusk36],
    ...successes.map(r=>['S'+r.level.id+'-SUNSET-OK',0,dusk36,
      get(r.level.source.path)]),
    [successes.length?'END-03':'END-03-ALLFAIL',20,dusk36],['END-04',21,shop36],['END-05',0,dusk36]];
  function draw(index=0){
    const [cue,pose,back,actor]=shots[index],last=index===shots.length-1;
    story36Shot('UI12_FINAL_ENDING',cue,pose,back,last?()=>menu():()=>draw(index+1),
      {next:last?'메인 메뉴':'다음',state:'END',actor});
  }
  draw();
}

// Compact only the vertical room around the v33 layout. CSS-pixel board ratios
// remain uniform and the raster engine maps touches from its visible rect.
function viewport35(width,height,insets={}){
  const left=insets.left||0,right=insets.right||0,top=insets.top||0,bottom=insets.bottom||0;
  const w=Math.max(1,width-left-right),h=Math.max(1,height-top-bottom);
  const mobile=width<=600&&height>=width;
  const scale=Math.min(1,w/390,mobile?Infinity:h/844);
  const logical=mobile?Math.min(844,h/scale):844;
  return {scale,logical,x:left+(w-390*scale)/2,y:top+(h-logical*scale)/2,short:844-logical};
}
let safeProbe35;
function fit35(){
  const vv=window.visualViewport;
  if(!safeProbe35&&document.body){safeProbe35=document.createElement('div');safeProbe35.className='v35-safe';document.body.append(safeProbe35)}
  const safe=safeProbe35&&typeof getComputedStyle==='function'?getComputedStyle(safeProbe35):{};
  const v=viewport35(vv?.width||innerWidth,vv?.height||innerHeight,{top:parseFloat(safe.paddingTop),left:parseFloat(safe.paddingLeft),right:parseFloat(safe.paddingRight),bottom:parseFloat(safe.paddingBottom)});
  phone.classList.add('v35-phone');
  const set=(e,k,v)=>e.style.setProperty(k,typeof v==='number'?`${v}px`:v);
  set(phone,'--figma-scale',String(v.scale));set(phone,'--v35-height',v.logical);set(phone,'--v35-left',v.x+(vv?.offsetLeft||0));set(phone,'--v35-top',v.y+(vv?.offsetTop||0));
  set(phone,'--v35-hit',44/v.scale);
  const scene=phone.firstElementChild;if(!scene)return v;
  const id=scene.getAttribute('data-figma-screen');
  if(scene.classList.contains('work-v17')){
    const b=scene.querySelector('#board');
    const boardScale=Math.max(.18,(487-v.short)/487);
    set(b,'--v35-board-scale',String(boardScale));set(b,'--v35-board-inset',341*(1-boardScale)/2);
    set(b,'--v35-rotate-size',44/(v.scale*boardScale));
    set(scene,'--v35-bottom-shift',-v.short);
  } else if(scene.classList.contains('scene-v18')){
    for(const el of scene.children){
      const y=parseFloat(el.style.top),h=parseFloat(el.style.height);
      el.classList.remove('v35-placed');if(!Number.isFinite(y)||!Number.isFinite(h)||v.short<.1)continue;
      if(el.classList.contains('ref-bg18'))continue;
      const foot=id==='UI03_OPENING'?636:673;
      let shift=0,resize=h;
      if((id==='UI01_TITLE'||id==='UI02_MAIN_MENU')&&y>630)shift=-v.short;
      else if(id==='UI09_EVALUATION'){
        const artReduction=Math.min(v.short,162);
        const artScale=(252-artReduction)/252;
        const statsScale=Math.max(.40,(442-(v.short-artReduction))/442);
        if(y>=776)shift=-v.short;
        else if(y>=334){shift=-artReduction+(y-334)*(statsScale-1);if(el.tagName!=='SPAN')resize=h*statsScale;}
        else if(y>=82){shift=(y-82)*(artScale-1);if(el.tagName!=='SPAN')resize=h*artScale;}
      }else if(id==='UI11_SILUS_NOTE'){
        if(y>=671)shift=-v.short;
        else if(y>=75){const t=Math.max(.55,(596-v.short)/596);shift=(y-75)*(t-1);if(el.tagName!=='SPAN')resize=h*t;}
      }else if(y>=foot&&!el.classList.contains('cast18'))shift=-v.short;
      else if(el.classList.contains('cast18')){
        const t=Math.max(.35,(foot-90-v.short)/(foot-90));
        shift=Math.max(0,y-90)*(t-1);resize=Math.min(h*t,Math.max(1,foot-v.short-8-y-shift));
      }
      set(el,'--v35-translate',shift);set(el,'--v35-resize',resize);el.classList.add('v35-placed');
    }
  }
  return v;
}
window.addEventListener('resize',fit35);
window.visualViewport?.addEventListener('resize',fit35);
window.visualViewport?.addEventListener('scroll',fit35);
work=startWork35;
fit35();
if(phase==='TITLE'&&phone.firstElementChild?.getAttribute('data-figma-screen')==='UI01_TITLE')bind('start',menu);
