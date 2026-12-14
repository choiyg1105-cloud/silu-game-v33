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
  const d=sceneData18(id),isGuest=who==='손님'||who==='첫 의뢰인',hasActor=options.actor||pose;
  const slot=node18(d,isGuest?'CHAR_CLIENT':'CHAR_SILU')||d.find(x=>['CHAR_CLIENT','CHAR_SILU'].includes(x.name));
  const grounded=id==='UI03_OPENING';
  const actorSlot=slot&&grounded?{...slot,y:94,height:openingFloor35-94}:slot;
  const actor=hasActor&&slot?image18(actorSlot,options.actor||(isGuest?cust(pose):sil(pose)),'contain',undefined,
    grounded?'cast18 v35-grounded':'cast18'):'';
  const name=who==='SYSTEM'?'이야기':who;
  const next=options.next||'다음';
  const dialogue=text===null?'':dialog18(d,name,text);
  const scene=mount18(id,base18(d,back)+chapter18(d,options.caption)+actor+(options.extra||'')+dialogue+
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
  ['01',1,street36,0],['02',1,street36,0],['02A',1,street36,0],
  ['03',2,street36,0],['04',2,street36,0],
  ['05',3,bench36,0],['06',3,bench36,0],['06A',3,bench36,0],['07',3,bench36,1],
  ['08',4,street36,1],['08A',4,street36,9],['09',4,street36,20],
  ['10',5,shop36,0],['11',5,shop36,0],['11A',5,shop36,0],
  ['12',5,shop36,20],['12A',5,shop36,0],
  ['13',6,bench36,3],['13A',6,bench36,3],
  ['13B',6,shop36,20],['13C',6,shop36,0],['13D',6,bench36,0],
  ['14',6,bench36,0],['14C',6,bench36,0],['14D',6,shop36,0],
  ['14A',6,shop36,0],['14B',6,shop36,20],['15',6,shop36,0],
  ['15A',6,shop36,0],['16',6,shop36,20],
  ['17',7,street36,0],['18',7,dusk36,0],['18A',7,dusk36,0],['19',7,dusk36,10],
  ['20',8,door36,1],['21',8,shop36,20],['22',8,shop36,3]
];
const firstGuest55='opening-art/OPEN_05_HESITANT_OWNER.webp';
const firstGuestScenes55=new Set(['01','02','02A','10','11','11A','13C','13D','14D','14A','15','15A','17','18','18A']);
const firstCutScenes55=new Set(['12A','13D','14','14C','14D']);
const earlySilu55=new Set(['03','04','05','06','06A']);
function artFrame55(body){
  return `<svg class="layer18 cast18 v55-story-art" style="left:35px;top:117px;width:320px;height:492px" viewBox="0 0 320 492" aria-hidden="true">${body}</svg>`;
}
function openingArt55(number){
  if(earlySilu55.has(number)){
    const sewing=number==='06',opening=number==='06A',cloth=number==='05'||sewing||opening;
    const passer=number==='04'?'<path d="M55 296h14v40h-7v31h-9v-31h-8v-35z" fill="#392838"/><circle cx="58" cy="285" r="11" fill="#392838"/>':'';
    return artFrame55(`${passer}<ellipse cx="161" cy="369" rx="83" ry="10" fill="#1c1421" opacity=".28"/>
      <path d="M104 354c-14-16-5-61 18-77 24-19 66-16 87 8 19 23 23 52 9 68-19 18-96 20-114 1z" fill="#241725"/>
      ${cloth?'<path d="M119 298q38 15 85-1l12 39q-54 17-105-1z" fill="#806487"/>':''}
      ${sewing?'<path d="M145 307l17 24 14-24" fill="none" stroke="#eed2ae" stroke-width="2" stroke-dasharray="3 4"/>':''}
      ${opening?'<path class="first44-unfold v55-cloth" d="M161 332q31 8 61-20l-8 29q-27 19-53 13z" fill="#ac91b0"/>':''}`);
  }
  const cut=firstCutScenes55.has(number),guest=firstGuestScenes55.has(number);
  if(!cut&&!guest)return '';
  const returnShadow=number==='14D', folded=['02A','11A','12A','13D','17','18','18A'].includes(number);
  const sceneCut=cut&&!returnShadow;
  const shadowX=sceneCut?192:guest?98:155, shadowY=sceneCut?293:443;
  const flap=number==='14'?'first44-unfold':['02A','11A'].includes(number)?'first44-retract':folded?'first44-closed':'';
  const paperBack=['11A','13C','13D','14D','14A','17','18','18A'].includes(number);
  const paper=guest&&['10','11','11A','13C','13D','14D','14A','15','15A','17','18','18A'].includes(number);
  const receiver=['10','11','11A','15','15A'].includes(number);
  return artFrame55(`
    ${guest?`<image href="${firstGuest55}" x="${sceneCut?5:28}" y="${sceneCut?19:79}" width="${sceneCut?90:160}" height="381" preserveAspectRatio="xMidYMax meet"/>`:''}
    ${receiver?'<g transform="translate(0 55)"><path d="M220 386v-71q0-19 16-26 24-9 41 12l11 85h-19l-7-58-4 58z" fill="#49374b" opacity=".72"/><circle cx="246" cy="269" r="23" fill="#49374b" opacity=".72"/></g>':''}
    ${paper?`<g transform="translate(${sceneCut?40:paperBack?92:144} ${sceneCut?268:328}) rotate(${paperBack?-12:12})">
      <rect width="35" height="43" rx="2" fill="#f9ebce" stroke="#caa06a"/><path d="M5 33l7-12 7 9 6-10 6 13z" fill="#8a768f"/>
    </g>`:''}
    <path d="M${guest?107:55} ${sceneCut?386:441} Q${shadowX-16} ${sceneCut?370:430} ${shadowX+17} ${shadowY+15}" fill="none" stroke="#f2c982"
      stroke-width="2" opacity=".82"/>
    <g transform="translate(${shadowX} ${shadowY})${sceneCut?'':' scale(1 .48)'}">
      <g class="${returnShadow?'first44-return':number==='13D'?'first44-transfer':''}">
        <circle cx="17" cy="10" r="10" fill="#3d2841"/>
        <path d="M13 20h11l8 25h-7l-3 18h-6l-1-18h-8z" fill="#3d2841"/>
        ${['02','02A','12A','13D','14','14C'].includes(number)?'<path d="M27 27l34-13 4 7-38 19z" fill="#e4c5e7" opacity=".58" stroke="#d8ac72" stroke-dasharray="3 3"/>':''}
        <g transform="translate(0 0)"><path class="first44-flap ${flap}" d="M27 27l34-13 4 7-38 19z" fill="#4c3352"/></g>
        ${['14','14C'].includes(number)?`<path class="${number==='14C'?'first44-scrap':''}" d="M12 44l-10 14 12-3 4-11z" fill="#7e5c81"/>`:''}
      </g>
    </g>
    ${number==='12A'?'<circle cx="220" cy="323" r="61" fill="none" stroke="#eacd8a" stroke-width="3"/>':''}
    ${returnShadow?'<path class="v55-return-light" d="M114 466Q138 444 119 391" fill="none" stroke="#fff2ab" stroke-width="4"/>':''}
  `);
}
function story36Shot(screen,cue,pose,back,done,options={}){
  const [who,line]=story36Cues[cue];
  const stage=cue.match(/^S([1-3])-BR-02$/);
  const runtimeLine=stage?line.replace(/제한시간은 [246]분/, `제한시간은 ${SiluLevels35[Number(stage[1])].durationMs/1000}초`)
    .replace('연한 목표 윤곽을 참고해','돋보기로 확인한 목표를 참고해'):line;
  const pages=pages35(runtimeLine);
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
    '실패가 무서우면 하고 싶은 모습도 그림자 안쪽에 접혀. 나도 처음 말을 걸 때 그랬어.',
    '내 돋보기로 접힌 모습을 찾을 수 있어. 그다음은 네가 직접 펼쳐보는 거야.',
    '한 번에 잘 안 돼도 괜찮아. 나도 내 모습을 여러 번 고쳤거든. 우리 같이 해보자.'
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
    const cue=story55.openingOrder[index],last=index===story55.openingOrder.length-1;
    const [number,scene,back,pose]=opening36.find(entry=>'OPEN-'+entry[0]===cue);
    story36Shot('UI03_OPENING',cue,pose,back,last?training:()=>paint(index+1),
      {skip:()=>summary(),next:last?'연습 시작':'다음',extra:openingArt55(number),storyScene:scene});
  }
  paint();
}
function client35() {
  const stage=D35.stages[stage32],prefix='S'+stage32;
  const tail=['IN-01','IN-02','IN-03','IN-04','BR-01','BR-01A','BR-02'];
  const poses=[20,stage.bad,stage.bad,stage.bad,stage32===3?20:5,stage32===3?20:5,10];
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
  const stage=D35.stages[record.level.id];
  const shadow=image18({x:102,y:443,width:186,height:195},record.actual,'contain',undefined,'cast18 v55-delivered-shadow');
  const glow=artFrame55('<path class="v55-return-light" d="M165 463Q171 426 157 356" fill="none" stroke="#fff2ab" stroke-width="4"/>');
  story36Shot('UI10_CLIENT_RESULT','R-DELIVER',20,shop36,()=>{
    record.delivered=true;
    shot35('UI10_PRESENTATION','손님',stage.good,stage.back,null,()=>customerResult35(record),
      {actor:get(record.level.source.path),caption:stage.title,state:'RESULT',next:'손님 이야기 듣기',cue:'ATTEMPT'});
  },{actor:cust(5)||cust(stage.bad),extra:shadow+glow,state:'RESULT',next:'손님의 첫 시도'});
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
  const details=`${(record.iou*100).toFixed(1)}% 일치  ·  ${clock35(record.elapsed)} 작업  ·  가위 ${record.cuts}회  ·  봉제 ${record.sews}회`;
  const cues=record.outcome==='SUCCESS'?['NOTE']:['NOTE','NOTE-FAIL'];
  const pages=cues.flatMap(cue=>pages35(story36Line(cue)).map(text=>({cue,text})));
  const unmet=[
    record.closed?'접힘 '+record.closed+'면 남음':'',
    record.iou<.97||record.missing>.02||record.excess>.02?'목표 윤곽 불일치':'',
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
    [successes.length?'END-03':'END-03-ALLFAIL',20,dusk36],['END-04',21,dusk36],['END-05',0,dusk36]];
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
  return {scale,logical,x:left+(w-390*scale)/2,y:top+(h-logical*scale)/2,short:844-logical,mobile};
}
function workViewport54(v){
  // Reserve separate space for the scrap tray and the two existing tool rows.
  const trayTop=v.logical-126-80;
  const boardHeight=v.mobile?Math.min(F35.H,Math.max(1,trayTop-144-6)):F35.H;
  return {trayTop,boardHeight,boardScale:boardHeight/F35.H};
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
    const {trayTop,boardHeight,boardScale}=workViewport54(v);
    scene.classList.toggle('v54-mobile-work',v.mobile);
    set(scene,'--v54-tray-top',trayTop);
    set(b,'--v54-board-height',boardHeight);
    set(b,'--v54-play-scale',String(boardScale));
    const frame=b.querySelector('.v54-board-frame');
    if(frame)set(b,'--v54-board-image',`url("${frame.src}")`);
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
