(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const T=Taiko, section=createSection($('scene'));
  const lessons=[
    ['周边密闭','裸楼板和二重床','A 只留混凝土楼板。B 的四周封闭，地板下压时，空腔里的空气也会推着楼板振动。','tire',{edge:'bare'},{edge:'sealed'}],
    ['踢脚线留缝','墙边的出气口','踢脚线下的缝隙能让空气进出。切到「墙边特写」能看清气流方向。','jump',{edge:'sealed'},{}],
    ['空腔高度','地板下的空气层','两组都封边。A 的净高是 30 mm，B 是 100 mm。空腔越浅，空气弹簧越硬。','jump',{edge:'sealed',depth:30},{edge:'sealed',depth:100}],
    ['吸音棉','空腔填棉','B 铺了吸音棉，振动衰减会快一些。支撑脚仍会传振。','ball',{edge:'sealed'},{edge:'sealed',wool:true}],
    ['支撑脚软硬','橡胶垫的刚度','A 用硬垫，B 用软垫。两组的架空高度和墙边留缝相同。','walk',{spring:320},{spring:65}]
  ];
  const ranges={
    depth:['空气层净高',20,300,5,'mm'],gap:['踢脚线底缝',.5,10,.5,'mm'],spring:['单脚动态刚度',40,450,5,'kN/m'],
    rc:['RC 楼板厚度',90,300,5,'mm'],wood:['木地板',6,20,1,'mm'],ply:['加铺合板',0,24,1,'mm'],board:['构造板',15,30,1,'mm'],
    pitch:['支撑脚间距',300,600,10,'mm'],damping:['阻尼比',3,25,1,'%'],leak:['通气系数',.25,2,.05,'×'],position:['撞击位置',22,78,1,'%']
  };
  let state,models,t=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last=0,listen=0,audio,voice,gainNode,recorder,streamDest,timer,stacked=false;
  const mobile=matchMedia('(max-width:590px)');
  $('stack').onclick=()=>{
    stacked=!stacked;
    $('stack').textContent=stacked?'左右对照 · 缩小剖面':'上下对照 · 放大剖面';
    paint();
  };
  mobile.onchange=()=>paint();
  const active=()=>state.sides[state.edit];
  const fixed=()=>state.fixed&&!state.real;
  // Preserve both custom sides when switching views. Only the load, environment
  // and structural slab are shared with the fixed domestic reference.
  function displayState(){
    if(!fixed())return state;
    const b=state.sides[1];
    const a={...HomeFloor.referenceFloor(b),room:b.room,rh:b.rh,
      cold:b.cold,load:b.load,removeAt:b.removeAt};
    return {...state,sides:[a,b]};
  }
  function enforcePair(){
    if(!fixed())return;
    state.edit=1;
    if(!T.raised(active()))active().edge='vent';
  }
  $('comparison').onchange=()=>{
    state.fixed=$('comparison').value==='fixed';
    if(state.topic===1&&state.lesson===1&&!state.releaseEdited)state.sides[1].release=state.fixed ? .28 : 0;
    for(const m of memory)if(m)m.fixed=state.fixed;
    if(domestic)domestic.fixed=state.fixed;
    refresh();
  };
  const sweep=()=>state.source==='sweep';
  const freq=()=>10*40**t;
  const signed=n=>Math.abs(n)<.05?'0.0':(n>0?'+':'')+n.toFixed(1);
  const duration=()=>state.topic===1?16:state.topic===2?20:sweep()?9:4.5;
  const choices=(obj,key)=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+v[0]+'</option>').join('');
  function notice(msg){
    $('status').hidden=false;$('status').textContent=msg;
    clearTimeout(timer);timer=setTimeout(()=>$('status').hidden=true,3200);
  }
  function highlight(id,index){
    [...$(id).children].forEach((b,i)=>{b.classList.toggle('on',i===index);b.setAttribute('aria-pressed',i===index);});
  }
  function group(id,handler){
    $(id).onclick=e=>{
      const b=e.target.closest('button');if(b&&!recorder)handler([...$(id).children].indexOf(b));
    };
  }
  let rc=120;
  const localCases=[lessons,[
    ['回南天','湿空气遇到冷楼板','B 的换气比 A 快。室内空气潮湿时，换气也会把水汽带到冷楼板上。',{ach:.05},{}],
    ['基层余湿','找平层还没干','A 的基层持续散湿，B 的基层已经干燥。两组室内湿度相同。',{rh:58,ach:.2,release:.28,cold:20},{rh:58,ach:.2,cold:20}],
    ['渗漏积水','漏水停止后','两组起初都有 10 g/m² 积水，B 的换气更快。曲线降到零时，板面上的水刚好蒸发完。',{water:10,ach:.08,cold:23,rh:50},{water:10,ach:2,cold:23,rh:50}],
    ['室内除湿','室内开除湿机','两组换气次数相同，B 的室内相对湿度降到了 50%。',{}, {rh:50}]
  ],[
    ['调平偏差','支撑脚高低不齐','正值表示装高了，负值表示装低了。偏低的脚可能碰不到楼板。',{}, {heights:[0,.6,-1.5,.3,0]}],
    ['单脚悬空','中间一只脚偏短','B 的 3 号脚短了 3 mm。加大荷载后，它有可能重新接触楼板。',{}, {heights:[0,0,-3,0,0]}],
    ['橡胶软硬','同样高的支撑脚','B 的几块橡胶垫软硬不同。即使装得一样高，每只脚承受的力也有差别。',{}, {stiffness:[100,55,150,65,100]}],
    ['偏心荷载','重物靠边放','A 的重物放在正中，B 的偏向左边。受力不均也可能跟重物的位置有关。',{}, {position:26}],
    ['长期受压','橡胶垫慢慢压缩','两组初装时一样高。B 的 3 号脚蠕变较大，时间长了，旁边几只脚分担的重量会增加。',{load:140,creep:[12,12,12,12,12]},{load:140,creep:[12,12,45,12,12]}],
    ['移开重柜','第 5 年移走柜子','卸载后橡胶垫逐渐回弹。点「移开时」可以看清哪只脚先悬空。',{load:140,removeAt:5,creep:[12,12,12,12,12]},{load:140,removeAt:5,creep:[12,12,45,12,12]}]
  ]];
  const climateFields={room:['室内气温',10,38,1,'°C'],rh:['室内相对湿度',25,100,1,'%'],initial:['初始床下湿度',20,100,1,'%'],
    cold:['初始板面温度',4,35,.5,'°C'],ach:['床下换气次数',0,4,.05,'次/h'],release:['基层散湿',0,1,.01,'g/m²·h'],water:['初始存水',0,50,1,'g/m²'],
    load:['持续荷载',0,160,5,'kg'],removeAt:['移开年份',0,20,1,'年']};
  Object.assign(ranges,climateFields);
  const homeDefaults=topic=>topic===1?HomeFloor.climate:topic===2?HomeFloor.feet:{};
  const memory=[];
  let domestic;
  let timeline=[],reactionBars=false;
  const frameAt=()=>Math.min(1000,Math.round(t*1000));
  const removalYear=()=>active().removeAt||(fixed()?0:state.sides[1-state.edit].removeAt);
  group('years',i=>{
    t=[0,1,5,10,20,removalYear()][i]/20;
    playing=false;playIcon();paint();
  });
  function switchTopic(topic){
    if(topic===state.topic)return;
    $('status').hidden=true;
    state.progress=t;memory[state.topic]=state;
    if(memory[topic]){
      state=memory[topic];state.sides.forEach(s=>s.rc=state.real?200:rc);t=state.progress||0;refresh();
    }else loadLesson(topic===2?4:topic?0:1,topic);
  }
  const uiFont=getComputedStyle(document.body).getPropertyValue('--sans');
  function metric(title,n,unit){
    $('metric').textContent=title;
    $('number').textContent=n;
    $('unit').textContent=unit;
  }
  function setupTopics(){
    highlight('topic',state.topic);
    $('pairRow').hidden=state.real;
    $('comparison').value=fixed()?'fixed':'custom';
    $('edit').hidden=fixed();$('baseline').hidden=!fixed();
    const list=localCases[state.topic];
    $('lessons').hidden=state.real;
    $('lessons').classList.toggle('four',list.length===4);
    $('lessons').classList.toggle('five',list.length===5);
    $('lessons').style.setProperty('--count',list.length);
    $('lessons').innerHTML=list.map((l,i)=>'<button><b>0'+(i+1)+'</b>'+(!state.topic&&!fixed()&&i===0?'裸板对照':l[0])+'</button>').join('');
    $('slab').innerHTML=[90,100,110,120,130,140,150,160,180,200,220,250].map(v=>'<option value="'+v+'">'+v+' mm</option>').join('');
    $('slab').value=state.real?200:rc;$('slab').disabled=state.real;
    for(const name of ['sourceRow','mode','lenses','listen'])$(name).hidden=!!state.topic;
    $('paramTitle').textContent=['地面构造','温度与湿度','支撑脚与荷载'][state.topic];
    $('caseTitle').textContent=state.real?'户田建设 · 63 Hz':state.topic===1?'48 小时':state.topic===2?'20 年':T.sources[state.source][0];
    $('readout').nextElementSibling.textContent=state.topic===1?'只计算板面存水，未计木材吸湿。':state.topic===2?'蠕变参数为假设值。':'画面放大了位移和缝隙。试听为合成音。';
    $('scene').dataset.rotate=state.lens===3?'yes':'no';
    $('scene').setAttribute('aria-label',state.topic===1?'床下受潮剖面对比':state.topic===2?'支撑脚受力剖面对比':'撞击声传播剖面对比');
    $('scan').hidden=state.topic===1||state.real;
    $('years').hidden=state.topic!==2;
    $('seek').setAttribute('aria-label',['动画进度','模拟时间，0 到 48 小时','使用年限，0 到 20 年'][state.topic]);
    $('resultType').textContent=state.real?'TEST DATA':state.topic?'CURRENT':'SIMULATION';
    $('graph').hidden=state.real;
    $('measured').hidden=!state.real;
    $('graphTitle').innerHTML=state.real?'各类收口的实测值 <small>63 Hz · dB</small>':state.topic===1?'板面存水量 <small>48 小时</small>':state.topic===2?(reactionBars?'各脚反力 <small>N</small>':'受力变异系数 <small>CV · 20 年</small>'):'振动频响 <small>10 – 400 Hz</small>';
    $('graph').setAttribute('aria-label',$('graphTitle').textContent);
  }
  $('slab').onchange=()=>{
    rc=+$('slab').value;state.sides.forEach(s=>s.rc=rc);calc();
  };
  function syncGapSwitch(){
    const b=state.sides[1];
    $('bGap').hidden=!fixed()||state.topic!==0||b.bridge||!['flush','vent'].includes(b.edge);
    if($('bGap').hidden)return;
    const width=T.gap(b);
    $('gapLabel').textContent=width&&width!==2?'底缝 '+width+' mm':'踢脚线';
    highlight('gapSwitch',width===0?0:width===2?1:-1);
  }
  group('gapSwitch',i=>{
    if($('bGap').hidden)return;
    const b=state.sides[1];
    b.edge=i?'vent':'flush';
    if(i)b.gap=2;
    refresh();
  });
  $('scene').addEventListener('rotate',()=>paint());
  group('topic',switchTopic);
  function deck(s,editable){
    if(!T.raised(s))return '';
    const control=editable?'<label class="field">铺法<select data-key="deck"><option value="base">构造板上直接铺贴</option><option value="extra" '+(s.ply?'selected':'')+'>构造板上加合板</option></select></label>':'';
    return control+'<div id="stackInfo" class="subnote">'+deckText(s)+'</div>';
  }
  function deckText(s){
    return s.wood+' mm 木地板 + '+(s.ply?s.ply+' mm 合板 + ':'')+s.board+' mm 构造板';
  }
  function homeControls(){
    const wet=state.topic===1,j=state.leg,s=active(),l=localCases[state.topic][state.lesson];
    const adv=$('params').querySelector('details')?.open;
    const legParam=(key,title,min,max,step,unit)=>'<div class="srow"><label class="sl" for="p-'+key+'">'+title+'<output>'+s[key][j]+' '+unit+'</output></label><input id="p-'+key+'" type="range" data-key="'+key+'" data-unit="'+unit+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[key][j]+'"></div>';
    $('params').innerHTML=wet?['room','rh','cold','ach','release','water'].map(range).join('')+
      '<details '+(adv?'open':'')+'><summary>空腔初始条件</summary>'+range('depth')+range('initial')+'</details>':
      '<div class="strip" id="feetChoice">'+[1,2,3,4,5].map(n=>'<button>'+n+' 号</button>').join('')+'</div>'+
      legParam('heights','安装偏差',-5,5,.1,'mm')+legParam('stiffness','相对刚度',40,180,5,'%')+
      legParam('creep','10 年蠕变比例',0,60,1,'%')+range('load')+range('removeAt')+
      '<details '+(adv?'open':'')+'><summary>荷载位置与支撑参数</summary>'+range('position').replace('撞击位置','荷载位置')+range('spring').replace('单脚动态刚度','单脚基准刚度')+range('pitch')+'</details>';
    $('params').insertAdjacentHTML('afterbegin',deck(s,!wet));
    if(!wet){
      $('removal').hidden=!removalYear();
      $('removal').textContent=removalYear()+' 年移开时';
      highlight('feetChoice',j);
      group('feetChoice',i=>{state.leg=i;homeControls();paint();});
    }
    $('hint').textContent=wet?'床下与室内换气，楼板逐渐回温。换气次数要单独设定，不能只看踢脚线缝宽。':'支撑脚从左往右编号。10 年蠕变比例指恒定荷载下，10 年间多压缩的部分占初始压缩量的百分比。移开年份设为 0，重物就一直放着。';
    const scenario=fixed()?(wet?[
      '室内的湿空气从墙边进入空腔。楼板温度低于露点时，板面上就可能结水珠。',
      '新做的基层还在往外散湿。把散湿量调到零，就能对比基层干透后的情况。',
      '漏水已经停了。拖动进度条，看看板面上的积水要多久才能干。',
      '除湿后，进入空腔的水汽也少了。楼板温度高于露点时，板面就不容易结露。'
    ]:[
      '点选一只脚调整安装高度。正值表示偏高，负值表示偏低。',
      '3 号脚偏短。加大荷载，看看它什么时候重新接触楼板。',
      '支撑脚装得一样高，橡胶垫却有软有硬。每只脚分担的重量也会不同。',
      '重物越靠近一侧，这一侧的支撑脚分担得越多。荷载位置可以在左侧展开调整。',
      '对照「初装」和「10 年」。3 号脚的橡胶垫压缩得多，旁边几只脚就得多承重。',
      '点「移开时」看柜子搬走的那一刻，再点播放，看橡胶垫回弹后哪些脚重新受力。'
    ])[state.lesson]:l[2];
    $('caption').innerHTML='<strong>'+(state.lesson===5?'移开重柜':l[1])+'　</strong>'+scenario;
    $('scan').textContent='用当前支撑状态模拟撞击声 →';
  }
  let lastRow,lastChart,lastLeg;
  function homeResults(rows){
    if(rows[1]===lastRow&&reactionBars===lastChart&&state.leg===lastLeg)return;
    lastRow=rows[1];lastChart=reactionBars;lastLeg=state.leg;
    const wet=state.topic===1,g=$('graph').getContext('2d');
    $('resultTitle').textContent=wet?'床下水分':'支撑脚受力';
    metric(wet?'B 板面存水':'B 受力变异系数',wet?rows[1].water.toFixed(2):rows[1].cv.toFixed(1),wet?'g/m²':'%');
    $('values').innerHTML=rows.map((r,i)=>fixed()&&!i?
      '<div class="a"><div class="reading"><b>A 无二重床地面</b></div><div class="axis">'+(wet?'没有架空层，未计算地板下的积水。':'砂浆找平层连续承托地板，没有支撑脚。')+'</div></div>':'<div class="'+(i?'b':'a')+'"><div class="reading"><b>'+(fixed()?'B 二重床':i?'B 组':'A 组')+'</b><strong>'+
      (wet?r.water.toFixed(2)+' g/m²':r.active+' / 5 接触')+'</strong></div><div class="axis">'+
      (wet?'露点 '+r.dew.toFixed(1)+' °C　板温 '+r.temp.toFixed(1)+' °C<br>板面有水的时间共 '+r.hours.toFixed(1)+' 小时':
      '有效高差 '+r.spread.toFixed(2)+' mm　CV '+r.cv.toFixed(1)+'%<br>最大反力 '+Math.max(...r.forces).toFixed(0)+' N')+'</div></div>').join('');
    const shown=rows.slice(fixed()?1:0);
    const trend=!wet&&!reactionBars;
    if(wet){
      $('outcome').textContent=models.slice(fixed()?1:0).map((m,i)=>(i||fixed()?'B':'A')+(m.first===null?' 在 48 小时内未结露。':' 约在第 '+Math.round(m.first*60)+' 分钟开始结露。')).join(' ');
    }else{
      const year=rows[1].year,n=state.leg;
      $('outcome').textContent=(n+1)+' 号脚的蠕变压缩量　'+shown.map((r,i)=>(i||fixed()?'B ':'A ')+r.settlement[n].toFixed(3)+' mm'+(r.compression[n]<-1e-6?'（悬空）':'')).join(' · ');
      highlight('years',[0,1,5,10,20].findIndex(y=>Math.abs(y-year)<.001));
    }
    const peak=wet?Math.max(.1,...models.slice(fixed()?1:0).map(m=>m.peak)):trend?Math.max(1,...timeline.slice(fixed()?1:0).map(m=>m.peak)):Math.max(...shown.flatMap(m=>m.forces));
    g.clearRect(0,0,660,390);g.font='25px '+uiFont;g.fillStyle='#513a26';
    g.fillText(peak.toFixed(wet?2:trend?1:0)+(wet?' g/m²':trend?' %':' N'),10,30);
    g.fillStyle='#72522d55';for(let y=50;y<=310;y+=65)g.fillRect(30,y,600,2);
    rows.forEach((r,i)=>{
      if(!r)return;
      const color=i?'#09605c':'#a4391c';g.strokeStyle=color;g.fillStyle=color;g.lineWidth=5;
      if(wet||trend){
        const series=(wet?models:timeline)[i].series;g.beginPath();g.setLineDash(i?[13,5]:[]);
        series.forEach((p,j)=>g.lineTo(30+600*j/(series.length-1),310-(wet?p.water:p.cv)/peak*260));
        g.stroke();g.setLineDash([]);g.fillRect(30+600*(wet?r.time/48:r.year/20),42,3,270);
      }else r.forces.forEach((n,j)=>g.fillRect((fixed()?63:54+i*38)+j*120,310-n/peak*260,fixed()?54:34,n/peak*260));
    });
    g.fillStyle='#513a26';g.textAlign='center';
    for(let j=0;j<5;j++)g.fillText(wet?j*12+' h':trend?j*5+' 年':(1+j)+' 号',wet||trend?42+j*145:90+j*120,352);
    g.textAlign='left';
    $('peaks').innerHTML=(fixed()?'<b class="b">B 有二重床</b>　':'<b class="a">A 组</b>　<b class="b">B 组</b>　')+(wet?'包含起初的积水。':trend?'CV 越小，受力越均匀。':'已计入地板自重。');
  }
  function compareFeet(){
    const sides=state.sides.map((s,i)=>{
      if(fixed()&&!i)return {...T.defaults,rc};
      const r=timeline[i].series[frameAt()];
      return {...T.defaults,rc,wood:s.wood,board:s.board,ply:s.ply,position:s.position,pitch:s.pitch,spring:+r.effective.toFixed(2),contact:r.active};
    });
    state.progress=t;memory[2]=state;
    domestic=null;
    state={...state,topic:0,lesson:4,source:'jump',sides};t=0;refresh();
  }
  function loadLesson(i,topic=state?.topic||0){
    const l=localCases[topic][i];reactionBars=false;
    if(!topic)domestic=null;
    $('status').hidden=true;
    state={lesson:i,topic,leg:2,real:false,fixed:state?.fixed??true,source:topic?'jump':l[3],
      sides:l.slice(topic?3:4).map((o,j)=>structuredClone({...T.defaults,...homeDefaults(topic),...o,rc,
        ...(topic===1&&i===1&&j===1&&(state?.fixed??true)?{release:.28}:{})})),
      edit:1,lens:0,labels:true,film:false,portrait:false,flags:[true,true,true]};
    t=playing?0:topic===1?.16:topic===2?.5:.29;$('speed').value='1';refresh();
  }
  function range(k){
    let [name,min,max,step,u]=ranges[k];
    const value=active()[k];
    if(k==='spring'&&active().contact){min=1;max=810;step=.01;name='折算单脚刚度';}
    return '<div class="srow"><label class="sl" for="p-'+k+'">'+name+'<output>'+value+' '+u+'</output></label>'+
      '<input type="range" id="p-'+k+'" data-key="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></div>';
  }
  function toggle(k,name){
    return '<label class="field">'+name+'<input type="checkbox" data-key="'+k+'" '+(active()[k]?'checked':'')+'></label>';
  }
  function controls(){
    enforcePair();setupTopics();syncGapSwitch();
    const s=active(),mode=state.real,raised=T.raised(s),advanced=$('params').querySelector('details')?.open;
    highlight('mode',mode?0:1);highlight('edit',state.edit);highlight('lessons',state.lesson);
    $('ages').hidden=state.topic!==2;
    if(state.topic){$('paths').hidden=true;homeControls();highlight('ages',reactionBars?1:0);return;}
    $('source').innerHTML=choices(T.sources,state.source);
    const edges=mode?T.edges:fixed()?Object.fromEntries(Object.entries(T.edges).filter(([k])=>k!=='bare')):{...T.edges,direct:['无二重床地面直铺']};
    let html='<label class="field">'+(fixed()?'收口':'构造')+'<select data-key="edge">'+choices(edges,s.edge)+'</select></label>';
    if(mode){
      html+='<div class="rule"></div><div class="axis">钢筋混凝土楼板　200 mm<br>频带中心频率　63 Hz<br>基准　同一块裸楼板</div>';
    }else{
      if(raised){
        html+=deck(s,true);
        if(s.edge==='vent'&&!s.bridge)html+=range('gap');
        html+=range('depth')+range('spring')+toggle('wool','空腔铺吸音棉')+toggle('bridge','墙边刚性接触');
      }
      html+='<details '+(advanced?'open':'')+'><summary>撞击位置与材料参数</summary>'+range('position');
      if(s.edge!=='bare')html+=range('wood')+range('damping');
      if(raised)html+=(s.ply?range('ply').replace('min="0"','min="1"'):'')+range('board')+range('pitch')+(!s.bridge&&['lip','vent','open'].includes(s.edge)?range('leak'):'');
      html+='</details>';
    }
    $('params').innerHTML=html;
    $('hint').textContent=mode?'轮胎和橡胶球有实测数据。换用其他撞击源会回到国内模拟。':fixed()?'两边的楼板厚度、撞击源和撞击位置相同。地板构造只调 B。':'两边共用同一厚度的楼板，地面构造和撞击位置可以分开调。';
    $('scan').textContent=sweep()?'■　结束扫频':'▷　扫频 10 – 400 Hz';
    const lesson=lessons[state.lesson];
    $('caption').innerHTML=state.lens===3?'左右拖动可旋转构造。点选材料层，查看名称和用途。':
      state.real?'<strong>日本试验　</strong>右表列出户田建设测得的声级差。剖面和气流为示意，试听按声级差合成。':
      sweep()?'从 10 Hz 扫到 400 Hz。拖动进度条可以停在任一频率，读出两组的振速级差。':
      (fixed()?active().contact:state.sides.every(s=>s.contact))?'按接触楼板的支撑脚折算刚度。悬空脚再次撞到楼板的声音未计入。':
      fixed()?[
        '<strong>太鼓效应　</strong>踩下地板时，封在下面的空气也会推着楼板振动，有些低频声音反而更响。',
        s.edge==='vent'&&!s.bridge?
          '<strong>踢脚线留缝　</strong>地板下压时，空气从踢脚线下排出。切到「墙边特写」能看清气流方向。':
          s.edge==='flush'?'<strong>踢脚线不留缝　</strong>木踢脚线紧贴地板，既挡住了出气口，也会把振动传到墙边。':
          '<strong>墙边收口　</strong>切到「墙边特写」查看地板和墙边的连接。左侧可以更换收口做法。',
        '<strong>空腔高度　</strong>封边后，地板下的空气像一根弹簧。净空越小，这根弹簧越硬，振动最强的频率也会变。',
        '<strong>吸音棉　</strong>铺棉后振动衰减得快一些，支撑脚仍会把振动传给楼板。',
        '<strong>支撑脚软硬　</strong>把单脚刚度调小，相当于换上更软的橡胶垫。曲线上的峰值会随之移动。'
      ][state.lesson]:'<strong>'+lesson[1]+'　</strong>'+lesson[2];
    highlight('lenses',state.lens);highlight('listen',listen);
    $('paths').hidden=state.lens!==1;
    [...$('paths').querySelectorAll('input')].forEach((b,i)=>b.checked=state.flags[i]);
  }
  function calc(){
    if(state.topic===1)models=state.sides.map((s,i)=>fixed()&&!i?null:HomeFloor.moisture(s));
    else if(state.topic===2){
      timeline=state.sides.map((s,i)=>fixed()&&!i?null:HomeFloor.history(s));
      $('removal').hidden=!removalYear();
      $('removal').textContent=removalYear()+' 年移开时';
    }
    else if(!state.topic){
      models=displayState().sides.map(s=>HomeFloor.solve(s,state.source,state.real));results();
    }
    paint();
  }
  function refresh(){silence();controls();calc();playIcon();}
  function data(){
    return models.map((m,i)=>state.real?T.measured(state.sides[i].edge,state.source):
      sweep()?m.relativeAt(freq()):m.change);
  }
  function format(n){return signed(n)+' dB';}
  function results(){
    const a=data(),delta=a[1]-a[0];
    $('resultTitle').textContent=state.real?'63 Hz 撞击声级差':sweep()?'扫频振速级差':'63 Hz 振速级差';
    metric(state.real?'B 相对裸楼板':sweep()?'B · '+freq().toFixed(1)+' Hz':'B · 63 Hz',signed(a[1]),'dB');
    const max=state.real?8:Math.max(18,...a.map(Math.abs)),zero=state.real?15:50;
    $('values').innerHTML='<div class="axis">'+(state.real?'裸楼板为 0 dB':'相对无二重床地面（0 dB）'+(sweep()?' · '+freq().toFixed(1)+' Hz':''))+'</div>'+
      a.map((n,i)=>{
        const v=Math.max(-zero,Math.min(100-zero,n/max*(state.real?82:49)));
        return '<div class="'+(i?'b':'a')+'"><div class="reading"><b>'+(fixed()?(i?'B 二重床':'A 无二重床地面'):(i?'B 组':'A 组'))+'</b><strong>'+format(n)+'</strong></div>'+
        '<div class="meter" style="--zero:'+zero+'%"><i style="left:'+(zero+Math.min(v,0))+'%;width:'+Math.abs(v)+'%"></i></div></div>';
      }).join('');
    const compare=n=>Math.abs(n)<.05?'与 A 基本相同':'比 A '+(n<0?'低 ':'高 ')+Math.abs(n).toFixed(1)+' dB';
    $('outcome').textContent=state.real?
      'B 的撞击声级'+compare(delta)+'。':
      (fixed()?'B 的楼板振速级'+compare(a[1])+'。':'A、B 分别与同一撞击位置的无二重床地面比较。')+
      '楼下实际听到的音量还取决于房间的隔声和吸声。';
    if(state.real){
      const cell=(edge,k)=>'<td class="'+(state.source===k?'selected':'')+'">'+signed(T.measured(edge,k))+'</td>';
      $('measured').innerHTML='<table><thead><tr><th>构造</th><th>轮胎</th><th>橡胶球</th></tr></thead><tbody>'+
        Object.keys(T.edges).map(edge=>'<tr><th scope="row">'+T.label({...T.japan,edge})+'</th>'+cell(edge,'tire')+cell(edge,'ball')+'</tr>').join('')+'</tbody></table>';
      $('peaks').textContent='户田建设技术研究报告第 36 号，图 6。正值表示比裸楼板响。';
      return;
    }
    $('peaks').innerHTML='<b class="a">A 实线</b>　<b class="b">B 虚线</b>　金色为 63 Hz 频带'+
      (sweep()?'':'<br>峰值振速　'+models.map(m=>(m.maxima.speed*1000).toFixed(2)).join(' / ')+' mm/s');
    graph();
  }
  function graph(){
    const g=$('graph').getContext('2d');
    const x=f=>68+561*Math.log(f/10)/Math.log(40);
    const dbs=models.flatMap(m=>m.curve.map(p=>p.db));
    const lo=Math.floor(Math.min(-20,...dbs)/20)*20,hi=Math.ceil(Math.max(20,...dbs)/20)*20;
    const y=db=>315-(db-lo)*275/(hi-lo);
    g.clearRect(0,0,660,390);
    g.font='24px '+uiFont;g.fillStyle='#65472a';g.fillText('相对无二重床地面 / dB',68,26);
    g.fillStyle='#be802e24';g.fillRect(x(63/Math.SQRT2),40,x(63*Math.SQRT2)-x(63/Math.SQRT2),275);
    function line(X,Y,X2,Y2,color,w=2){
      g.beginPath();g.moveTo(X,Y);g.lineTo(X2,Y2);g.strokeStyle=color;g.lineWidth=w;g.stroke();
    }
    g.fillStyle='#593d23';
    for(let d=lo;d<=hi;d+=20){line(67,y(d),631,y(d),d?'#72522d40':'#72522d99');g.fillText(String(d),6,y(d)+8);}
    g.textAlign='center';
    for(const f of [10,20,40,63,125,250,400]){line(x(f),40,x(f),316,'#72522d33');g.fillText(f,x(f),349);}
    g.fillText('频率 / Hz',345,386);g.textAlign='left';
    g.save();g.beginPath();g.rect(65,35,570,286);g.clip();
    models.forEach((m,i)=>{
      g.beginPath();g.setLineDash(i?[14,6]:[]);
      m.curve.forEach(p=>g.lineTo(x(p.f),y(p.db)));
      g.strokeStyle=i?'#00655f':'#ad401d';g.lineWidth=6;g.stroke();
    });
    g.setLineDash([]);if(sweep())line(x(freq()),36,x(freq()),317,'#1c242aff',4);
    g.restore();
  }
  function paint(){
    if(!state.film)state.portrait=stacked&&mobile.matches;
    if(state.topic){
      const wet=state.topic===1;
      if(!wet)models=timeline.map(h=>h?.series[frameAt()]);
      const rows=wet?models.map(m=>m?.series[Math.round(t*(m.series.length-1))]):models;
      homeResults(rows);
      section.frame(displayState(),models,t,freq(),rows.map(r=>!r?'不适用':wet?r.water.toFixed(2)+' g/m²':Math.max(...r.forces).toFixed(0)+' N'));
      $('seek').value=Math.round(t*1000);
      $('readout').textContent=wet?'青色箭头表示换气，黄色箭头表示基层散湿。':'使用 '+rows[1].year.toFixed(2)+' 年，悬空的脚按零反力计算。';
      return;
    }
    section.frame(displayState(),models,t,freq(),data().map(format));
    $('seek').value=Math.round(t*1000);
    $('readout').textContent=state.lens===3?'拖动旋转，点选材料看说明。':sweep()?freq().toFixed(1)+' Hz · 对数扫频':state.lens===0?'红色为正压，蓝色为负压，青色箭头表示气流方向。':'点剖面可重播。';
  }
  function playIcon(){$('play').textContent=playing?'Ⅱ 暂停':'▶ 播放';}
  function switchSource(key){
    if(!['ball','tire'].includes(key)&&state.real){$('status').hidden=true;restoreDomestic();}
    if(!sweep())state.previous=state.source;
    state.source=key;t=0;playing=true;refresh();
  }
  group('lessons',loadLesson);
  group('ages',i=>{reactionBars=!!i;controls();paint();});
  group('edit',i=>{state.edit=i;controls();paint();});
  function restoreDomestic(){
    if(domestic){
      state=domestic;domestic=null;t=state.progress;
      state.sides.forEach(s=>s.rc=rc);
    }else{
      state.real=false;
      state.sides=state.sides.map(s=>({...T.defaults,rc,edge:s.edge}));
    }
  }
  function japanTest(){
    state={...state,real:true,source:['ball','tire'].includes(state.source)?state.source:'tire',
      sides:state.sides.map(s=>({...T.japan,edge:s.edge==='direct'?'bare':s.edge}))};
    t=0;
  }
  group('mode',i=>{
    if(!i&&!state.real){
      domestic={...state,progress:t};japanTest();
      notice('日本试件的楼板厚 200 mm，踢脚线留缝 2 mm。');
    }
    if(i&&state.real){$('status').hidden=true;restoreDomestic();}
    refresh();
  });
  group('lenses',i=>{state.lens=i;controls();paint();});
  $('paths').onchange=()=>{state.flags=[...$('paths').querySelectorAll('input')].map(b=>b.checked);paint();};
  $('source').onchange=e=>switchSource(e.target.value);
  $('params').oninput=e=>{
    const el=e.target,k=el.dataset.key;if(!k)return;
    if(k==='release'&&state.edit===1)state.releaseEdited=true;
    if(k==='deck'){
      active().ply=el.value==='extra'?12:0;
      controls();calc();return;
    }
    if(el.dataset.unit){
      active()[k][state.leg]=+el.value;
      el.previousElementSibling.querySelector('output').textContent=el.value+' '+el.dataset.unit;
      calc();return;
    }
    active()[k]=el.type==='range'?+el.value:el.type==='checkbox'?el.checked:el.value;
    if(k==='gap')syncGapSwitch();
    if(el.type==='range')el.previousElementSibling.querySelector('output').textContent=el.value+' '+ranges[k][4];
    else controls();
    if($('stackInfo'))$('stackInfo').textContent=deckText(active());
    calc();
  };
  $('scan').onclick=()=>state.topic===2?compareFeet():switchSource(sweep()?(state.previous||'jump'):'sweep');
  $('reset').onclick=()=>{
    if(state.real){
      state.sides=[{...T.japan,edge:'sealed'},{...T.japan}];state.source='tire';state.edit=1;t=0;refresh();
    }else loadLesson(state.lesson);
  };
  $('seek').oninput=e=>{playing=false;silence();t=+e.target.value/1000;playIcon();paint();if(sweep())results();};
  $('play').onclick=()=>{if(playing){playing=false;silence();}else{if(t>=1)t=0;playing=true;}playIcon();};
  $('again').onclick=()=>{silence();t=0;playing=true;playIcon();paint();};

  function silence(){
    if(voice){voice.stop();voice.disconnect();voice.volume?.disconnect();voice=null;}
  }
  function setupAudio(){
    if(!audio){
      audio=new AudioContext();
      gainNode=audio.createGain();gainNode.gain.value=.65;gainNode.connect(audio.destination);
      streamDest=audio.createMediaStreamDestination();gainNode.connect(streamDest);
    }
    if(audio.state==='suspended')audio.resume();
  }
  function sound(){
    silence();if(state.topic||!listen||!audio)return;
    const i=listen-1;
    if(sweep()){
      voice=audio.createOscillator();voice.frequency.value=freq();
      const vol=audio.createGain();vol.gain.value=.01;
      voice.connect(vol);vol.connect(gainNode);voice.volume=vol;
    }else{
      const buf=audio.createBuffer(1,T.rate,T.rate),out=buf.getChannelData(0);
      const common=.48/.013;
      const amp=.17*10**(data()[i]/20);
      for(let k=0;k<T.rate;k++){
        const x=k/T.rate;
        out[k]=state.real?amp*Math.sin(2*Math.PI*x*63)*(1-Math.exp(-240*x))*Math.exp(-9*x):
          Math.tanh(models[i].signal.speed[k]*common);
      }
      voice=audio.createBufferSource();voice.buffer=buf;voice.connect(gainNode);
    }
    voice.start();
  }
  group('listen',i=>{
    listen=i;highlight('listen',i);silence();
    if(!listen)return;
    setupAudio();if(!sweep()){t=.18;playing=true;playIcon();}
    else {if(t>=1)t=0;playing=true;playIcon();sound();}
    notice(state.real?'63 Hz 合成试听 · 同一参考音量':'模型合成试听 · 建议使用耳机');
  });
  function download(blob,name){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='二重床-'+name;
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  $('save').onclick=()=>download(new Blob([JSON.stringify({version:1,state:{...state,progress:t}},null,2)],{type:'application/json'}),'实验.json');
  $('restore').onclick=()=>$('upload').click();
  const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
  $('upload').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    e.target.value='';
    try{
      if(file.size>32000)throw Error();
      const {state:s,version}=JSON.parse(await file.text());
      // The retired sixth noise preset used the vented floor. Keep the saved source and both sides.
      if(version===1&&s?.topic===0&&s.lesson===5)s.lesson=1;
      if(version!==1||!s||!index(s.topic,3)||!index(s.leg,5)||!index(s.lesson,localCases[s.topic].length)||(s.topic&&(s.real||s.source!=='jump'||s.lens!==0))||!index(s.lens,5)||!index(s.edit,2)||
        !Array.isArray(s.flags)||s.flags.length!==3||!s.flags.every(x=>typeof x==='boolean')||
        typeof s.real!=='boolean'||typeof s.source!=='string'||!Object.hasOwn(T.sources,s.source)||
        (s.real&&!['ball','tire'].includes(s.source))||!Array.isArray(s.sides)||s.sides.length!==2)throw Error();
      s.fixed??=false;
      if(typeof s.fixed!=='boolean')throw Error();
      for(const side of s.sides){
        if(s.topic===2){
          side.removeAt??=0;side.creep??=[15,15,15,15,15];
          if(!Array.isArray(side.creep)||side.creep.length!==5||side.creep.some(v=>!Number.isFinite(v)||v<0||v>60)||!Number.isInteger(side.removeAt))throw Error();
        }
        if(typeof side.edge!=='string'||(!Object.hasOwn(T.edges,side.edge)&&(s.real||side.edge!=='direct')))throw Error();
        if(side.contact!==undefined&&(s.topic||!index(side.contact,6)||side.contact<1))throw Error();
        for(const [k,[,min,max]] of Object.entries(ranges)){
          if(!(k in T.defaults||k in homeDefaults(s.topic)))continue;
          const extended=k==='spring'&&side.contact;
          if(!Number.isFinite(side[k])||side[k]<(extended?1:min)||side[k]>(extended?810:max))throw Error();
        }
        if(!Array.from($('slab').options).some(o=>+o.value===side.rc))throw Error();
        if(s.topic===2)for(const k of ['heights','stiffness'])if(!Array.isArray(side[k])||side[k].length!==5||side[k].some(v=>!Number.isFinite(v)||(k==='heights'?Math.abs(v)>5:v<40||v>180)))throw Error();
        if(typeof side.wool!=='boolean'||typeof side.bridge!=='boolean')throw Error();
      }
      if(s.real)s.sides=s.sides.map(o=>({...T.japan,edge:o.edge}));
      if(!s.real){
        rc=s.sides[0].rc;s.sides[1].rc=rc;
        if(s.topic===1&&s.lesson===1)s.releaseEdited??=s.sides[1].release!==(s.fixed ? .28 : 0);
      }
      if(!s.topic)domestic=null;
      if(typeof s.previous!=='string'||!Object.hasOwn(T.sources,s.previous)||s.previous==='sweep')delete s.previous;
      reactionBars=false;
      state={...s,film:false,portrait:false,labels:true};t=Number.isFinite(s.progress)?Math.max(0,Math.min(1,s.progress)):0;playing=false;refresh();notice('已读取实验');
    }catch{notice('无法读取，请使用本程序保存的 V1 实验文件。');}
  };
  function film(on){
    if(recorder)return;
    state.film=on;state.portrait=false;state.labels=true;$('status').hidden=true;
    document.body.classList.toggle('film',on);document.body.classList.remove('portrait');
    $('directorBar').hidden=!on;$('ratio').textContent='切到 9:16';$('labels').textContent='隐藏标注';
    paint();window.scrollTo(0,0);
  }
  $('director').onclick=()=>film(true);$('leave').onclick=()=>film(false);
  $('ratio').onclick=()=>{
    state.portrait=!state.portrait;document.body.classList.toggle('portrait',state.portrait);
    $('ratio').textContent=state.portrait?'切到 16:9':'切到 9:16';paint();
  };
  $('labels').onclick=()=>{state.labels=!state.labels;$('labels').textContent=state.labels?'隐藏标注':'显示标注';paint();};
  $('snap').onclick=()=>$('scene').toBlob(b=>download(b,'剖面对比.png'));
  function stopRecord(){if(recorder?.state==='recording')recorder.stop();}
  $('record').onclick=()=>{
    if(recorder){stopRecord();return;}
    try{
      const stream=$('scene').captureStream(30);
      if(!state.topic&&listen){setupAudio();stream.addTrack(streamDest.stream.getAudioTracks()[0]);}
      const chunks=[];
      recorder=new MediaRecorder(stream,{videoBitsPerSecond:8000000});
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>{
        stream.getVideoTracks().forEach(track=>track.stop());
        const clip=new Blob(chunks,{type:recorder.mimeType});
        // Some encoders only return a file header when stopped during startup.
        if(clip.size>1024)download(clip,'对比.'+(recorder.mimeType.includes('mp4')?'mp4':'webm'));
        else notice('这次没录到画面，请等动画开始后再停止。');
        recorder=null;$('record').textContent='● 录制一轮';
        document.querySelectorAll('.viewer [disabled]').forEach(b=>b.disabled=false);
      };
      recorder.start();
      $('again').click();
      document.querySelectorAll('.viewer button:not(#record),.viewer input,.viewer select').forEach(b=>b.disabled=true);
      $('record').textContent='■ 停止录制';
    }catch{recorder=null;notice('当前浏览器不支持此录制方式，可使用 Chrome 或 Edge。');}
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('about').open&&state.film){if(recorder)stopRecord();else film(false);}
  });
  function show(html){silence();$('info').innerHTML=html;$('about').showModal();}
  $('about').querySelector('button').onclick=()=>$('about').close();
  $('scene').onclick=e=>{
    if(recorder)return;
    if(state.lens!==3){$('again').click();return;}
    const [name,jp,desc]=section.materials[section.layerIndex(e,state)];
    show('<h2>'+name+'</h2><p>'+jp+'</p><p>'+desc+'</p>');
  };
  $('notes').onclick=()=>show(`
    <h2>二重床和普通地面怎么比</h2>
    <p>默认的 A 是无二重床地面，12 mm 木地板铺在 20 mm 的水泥砂浆找平层上。B 在楼板上架起支撑脚，托住 20 mm 构造板，上面直接铺 12 mm 木地板。也可以在中间加一层合板。</p>
    <p>两边共用同一厚度的混凝土楼板，默认 120 mm。按图纸选厚度时，只算结构板，面层和找平层另算。想比较两种二重床做法，选「两组自定义」。</p>
    <h3>为什么楼下有时听着更响</h3>
    <p>人踩下去，地板和楼板之间的空气受到挤压。支撑脚和空气一起把力传给楼板，有些低频振动会被放大，这就是常说的太鼓效应。踢脚线下留条缝，空气就有了出路。留缝的效果随构造和撞击方式而变。</p>
    <p>国内模拟以同厚度、同撞击位置的无二重床地面为基准。0 dB 表示振速级相同，正值表示振动更强。两组自定义时，A 和 B 各自与这个基准比较。图上的金色区域是 63 Hz 倍频带。扫频时显示单个频率的差值。</p>
    <p>点击「听 A」或「听 B」可试听合成的撞击声。请从低音量开始。模型没有计算房间混响和完整声场，不能据此判断楼下的实际声压级或隔声是否达标。</p>
    <h3>日本实测的基准不同</h3>
    <p>户田建设的试验用了 200 mm 厚的实心混凝土楼板。表中列的是 63 Hz 倍频带的楼下撞击声级，减去裸楼板的声级。符号与原报告中的低减量相反。2 mm 是其中一种收口的试验缝宽。切回国内模拟后，基准恢复为铺好地板的普通地面。</p>
    <h3>床下受潮</h3>
    <p>室内空气进入床下，遇到比露点还冷的楼板，就可能结露。图中画的是 48 小时内每平方米板面剩下的水，起初的积水也算在内。A 没有架空层，木地板底下有没有受潮，这里没有计算。</p>
    <h3>支撑脚一致性</h3>
    <p>图中一排有五只脚。受力变异系数 CV 越小，五只脚分担的力越接近。悬空的脚按零反力计算。地板自重、重物位置、支撑脚的高低和软硬都会影响结果。</p>
    <p>橡胶垫受压久了会慢慢变薄。比如 10 年蠕变比例为 15%，一开始压下去 1 mm，在恒定荷载下，10 年后就会再压下去 0.15 mm。移走重物后，橡胶垫会逐渐回弹。预设数值只用来比较工况，不能推算某款产品的寿命。</p>
    <details><summary>计算方法和假设</summary>
      <p><b>振动</b>　上层板材和楼板各取一个自由度，板材按厚度和密度折算质量。构造板按刨花板估算，忽略胶层。找平砂浆按 2,000 kg/m³ 计入楼板质量，忽略附加抗弯刚度。直铺地板采用等效弹性连接。</p>
      <p>每平方米密闭空气的等效刚度为 ρc²/h。按相对速度和一阶泄压计算压强，支撑脚按间距折算刚度。墙边刚性接触增加并联刚度，吸音棉使等效阻尼比增加 4.5 个百分点。材料、通气和楼板模态参数未按具体产品标定。</p>
      <p>用半正弦脉冲模拟撞击，取 45 到 89 Hz 各频点的振速能量之和，与基准相比取 10 倍常用对数。扫频采用等幅正弦力。画面慢放撞击后约 220 ms 的响应，位移和缝隙已放大。国内试听按振速合成，日本试验按实测差值调节 63 Hz 衰减音。</p>
      <p><b>水分</b>　每分钟计算一次换气、基层散湿、结露和蒸发。室温恒定，楼板温度按指数趋近室温。混凝土密度取 2,400 kg/m³，比热取 880 J/(kg·K)，等效传热系数取 6 W/(m²·K)。未计持续冷源、木材吸湿和持续渗漏，无法判断木材含水率或霉变。</p>
      <p><b>支撑</b>　用五个只受压的弹簧托住刚性板条，按竖向力和力矩平衡求接触状态。CV 为反力标准差除以平均值。有效高差已扣除蠕变压缩量。每隔 0.02 年更新一次受力，四组黏弹性单元的时间常数取 0.04、0.5、5 和 30 年。未计永久变形、化学老化、松动和板材长期挠曲。</p>
      <p>转到撞击噪声时，把当时接触楼板的支撑脚刚度相加再除以五。未模拟悬空脚重新撞到楼板的声音。</p>
    </details>
    <h3>参考资料</h3><p>
    <a href="https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook128.pdf#page=20" target="_blank" rel="noopener">NBS · 隔振橡胶的蠕变</a><br>
    <a href="https://www.bankyofloor.com/web/activity/faq.html" target="_blank" rel="noopener">万协地板 · 重物下沉及支撑脚耐久性说明</a><br>
    <a href="https://zjt.hubei.gov.cn/zfxxgk/zc/qtzdgkwj/202312/P020231220422290658379.pdf#page=39" target="_blank" rel="noopener">湖北省住建厅 · 住宅工程隔声推荐做法</a><br>
    <a href="https://jsj.yueyang.gov.cn/54027/54029/54058/54068/content_1398101.html" target="_blank" rel="noopener">岳阳住建 · 现浇楼板厚度参考</a><br>
    <a href="https://www.ym.gov.cn/ymxzfxxgk/zhxxqx/20240318/1521238.html" target="_blank" rel="noopener">回南天与露点温度</a><br>
    <a href="https://www.toda.co.jp/tech/assets/pdf/v560.pdf#page=5" target="_blank" rel="noopener">户田建设 · 技术研究报告第 36 号，图 6</a><br>
    <a href="https://www.gbrc.or.jp/assets/documents/gbrc/GBRC149_747.pdf#page=3" target="_blank" rel="noopener">日本建筑综合试验所 · 空气弹簧与踢脚线试验</a><br>
    <a href="https://www.jstage.jst.go.jp/article/aijt/19/42/19_619/_pdf#page=4" target="_blank" rel="noopener">日本建筑学会 · 撞击源及端部开闭的影响</a></p>`);
  function tick(now){
    const dt=Math.min(100,now-last);last=now;
    if(playing&&!document.hidden&&!$('about').open){
      const before=t;t+=dt*.001*Number($('speed').value)/duration();
      if(t>=1){
        if(recorder||state.topic===2){t=1;playing=false;stopRecord();playIcon();silence();}
        else t%=1;
      }
      if(sweep()&&playing&&listen){
        if(!voice)sound();
        voice.frequency.setTargetAtTime(freq(),audio.currentTime,.012);
        voice.volume.gain.setTargetAtTime(.01*Math.min(4,10**(models[listen-1].relativeAt(freq())/20)),audio.currentTime,.012);
      }else if(!sweep()&&before<.215&&t>=.215)sound();
      if(sweep())results();paint();
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();stopRecord();}});
  loadLesson(1);document.fonts.ready.then(paint);requestAnimationFrame(tick);
})();
