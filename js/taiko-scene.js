// The rooms are drawn once at 2x. Moving layers use the current time-domain solution.
function createSection(canvas) {
  let c=canvas.getContext('2d');
  const PI=Math.PI, wood='#835331', ink='#332c25', metal=['#4e5454','#a2b4b7','#edf6f1','#879798','#424848'];
  const cache=new Map();
  function grad(x,y,w,h,colors) {
    const g=c.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function box(x,y,w,h,color,r=0){
    c.fillStyle=color;
    if(!r)c.fillRect(x,y,w,h);
    else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
  }
  function dot(x,y,r,color,ry=r){
    c.beginPath();c.ellipse(x,y,r,ry,0,0,2*PI);c.fillStyle=color;c.fill();
  }
  function path(points,color,width=0){
    c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else{c.closePath();c.fillStyle=color;c.fill();}
  }
  const style=getComputedStyle(canvas);
  const serif=style.getPropertyValue('--serif'),sans=style.getPropertyValue('--sans'),mono=style.getPropertyValue('--mono');
  function txt(text,x,y,size,color,align='left',bold=true,font=sans){
    c.font=(bold?'600 ':'')+size+'px '+font;
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);
  }
  function arrow(x,y,X,Y,color,w=3){
    path([x,y,X,Y],color,w);
    c.save();c.translate(X,Y);c.rotate(Math.atan2(Y-y,X-x));
    path([2,0,-w*2.4,-w*1.55,-w*2.4,w*1.55],color);c.restore();
  }
  function room(){
    PaperStage.room(c,'up_kids',0,0,500,208);
    PaperStage.room(c,'den',0,300,500,200);
  }
  function person(source,t,pre,dy){
    const walk=source==='walk', after=Math.max(0,t-.215);
    const bend=walk?0:Math.sin(after*PI*7)*Math.exp(-after*10);
    const stride=pre>0?Math.sin(pre*PI*.72):-Math.sin(Math.min(1,after*3)*PI)*.6;
    PaperStage.actor(c,walk?'walker_a':'jumper',0,walk?0:dy*.46,walk?150:138,t,{
      air:walk?0:-dy/105, bend, stride,
      blink:Math.abs(t-.69)<.011||(!walk&&after>.018&&after<.05)
    });
  }
  function reader(x,y,scale,t){
    const dt=t-.215;
    const shock=dt>0?Math.min(1,dt*18)*Math.exp(-Math.max(0,dt-.18)*8):0;
    PaperStage.actor(c,'reader',x,y,103*scale,t,{shock,blink:Math.abs(dt-.018)<.012});
  }
  function texture(kind){
    if(cache.has(kind))return cache.get(kind);
    const saved=c,el=document.createElement('canvas');
    el.width=1000;el.height=kind==='room'?1000:160;c=el.getContext('2d');c.scale(2,2);
    let seed=7331;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    if(kind==='room')room();
    else if(kind==='rc'){
      box(0,0,500,80,grad(0,0,0,80,['#999994','#c2bdb2','#93928c']));
      for(let j=0;j<1800;j++){
        const x=rnd()*500,y=rnd()*80,r=rnd()**3*5;
        path([x-r,y,x+r*.6,y-r,x+r,y+r*.5,x,y+r],j%3?'#48494b55':'#fff8df66');
      }
      for(const y of [14,66]){
        box(0,y,500,2,'#494748');
        for(let x=32;x<500;x+=58){dot(x,y,5,'#424244');dot(x-1,y-1,3,'#797777');}
      }
    }else if(kind==='mortar'){
      box(0,0,500,80,grad(0,0,0,80,['#b7aa95','#e5dbbf','#b0a591']));
      for(let i=0;i<2200;i++)dot(rnd()*500,rnd()*80,rnd()*2,'#66564470');
    }else{
      box(0,0,500,80,kind==='board'?'#bc8953':'#d59a54');
      for(let j=0;j<2800;j++){
        const x=rnd()*500,y=rnd()*80;
        path([x,y,x+rnd()*19,y+(rnd()-.5)*(kind==='board'?24:4)],j%2?'#5f33176e':'#ffe8a388',rnd()*3);
      }
    }
    c=saved;cache.set(kind,el);return el;
  }
  function leg(x,y,h){
    box(x-20,y,40,6,'#463d35',1);
    box(x-6,y+5,12,h-15,grad(x-6,0,12,0,metal));
    for(let j=9;j<h-14;j+=4)path([x-6,y+j,x+6,y+j-2],'#454949',1.4);
    box(x-12,y+h-20,24,8,grad(x-12,0,24,0,metal),1);
    box(x-18,y+h-13,36,14,grad(x-18,0,36,0,['#1a2226','#566267','#1a2226']),4);
    box(x-21,y+h-4,42,5,'#20282b',1);
  }
  function impact(source,x,y,t){
    const pre=Math.max(0,1-t/.215);
    const bounce=t<.215?1-pre:1;
    const dy=-105*(1-bounce**2);
    dot(x,y,32-13*pre,'#48260755',5);
    c.save();c.translate(x,y);
    if(source==='tire'){
      for(const side of [-1,1]){
        box(side*56-4,-177,8,175,grad(side*56-4,0,8,0,metal));
        box(side*56-12,-6,24,6,ink);
        box(side*56-8,-146,16,18,'#cf6528');
      }
      box(-65,-168,130,12,'#41474b');box(-64,-166,128,4,'#dda235');
      c.translate(0,dy-42);
      box(-59,-4,118,8,'#485556');
      dot(0,0,42,'#22272a');dot(-1,-1,36,'#3b4144');dot(0,0,31,'#242a2d');
      for(let j=0;j<32;j++){c.rotate(PI/16);box(-2,-43,5,6,'#24282b');}
      dot(0,0,23,grad(-17,-21,34,42,metal));dot(0,0,16,'#70401d');dot(0,0,12,'#efa43a');
      for(let j=0;j<6;j++){c.rotate(PI/3);dot(0,12,2,ink);}
    }else if(source==='ball'){
      const g=c.createRadialGradient(-8,dy-36,0,0,dy-24,27);
      g.addColorStop(0,'#ffe5a2');g.addColorStop(.3,'#ffac4d');g.addColorStop(1,'#a03413');dot(0,dy-24,24,g);
    }else if(source==='jump'||source==='walk'){
      person(source,t,pre,dy);
    }else if(source==='key'){
      dot(-7,dy-9,10,'#805522');dot(-7,dy-9,6,'#efd794');box(1,dy-12,31,6,'#b77a24');box(23,dy-7,6,6,'#805522');
    }else{
      const off=source==='sweep'?0:dy;
      box(-27,off-44,54,44,grad(-27,0,54,0,metal),5);
      box(-20,off-32,40,20,ink,3);txt(source==='sweep'?'∿':'kg',0,off-23,18,'#ffdf9d','center');
    }
    c.restore();
  }

  // Draw the material in small strips following the instantaneous deflection.
  function layer(y,h,kind,deflect){
    for(let x=0;x<500;x+=5){
      const b=y+deflect(x+2.5);
      if(kind==='ply'){
        box(x,b,5.4,h,'#eed3a2');
        for(let j=2;j<h;j+=3)box(x,b+j,5.4,1,'#905739');
      }else c.drawImage(texture(kind),2*x,0,10,160,x,b,5.4,h);
      box(x,b,5.4,1.3,'#302519b5');
    }
  }
  function apartment(s,state,m,t,f){
    const {lens,source,flags,labels}=state;
    const raised=Taiko.raised(s),vent=s.bridge?0:Taiko.gap(s);
    const w=s.edge==='bare'?0:5+s.wood*.6, ply=raised?s.ply*.8:0,board=raised?s.board*.75:0;
    const air=raised?29+s.depth*.29:0,rc=25+s.rc*.16;
    const mortar=s.edge==='direct'?20:0;
    // Keep both occupants in frame even with the deepest cavity and thickest slab.
    const roomEnd=lens===1&&labels?458:500;
    const y=Math.min(200,roomEnd-135-(w+ply+board+air+mortar+rc));
    const top=y+w+ply+board, floor=top+air+mortar,base=floor+rc;
    const bend=x=>m.top*Math.sin(PI*x/500)*(.45+.55*Math.exp(-(((x-s.position*5)/130)**2)));
    const move=x=>m.slab*Math.sin(PI*x/500);
    const close=lens===2,under=lens===4;
    c.save();c.beginPath();c.rect(0,0,500,500);c.clip();
    if(close){c.scale(2.3,2.3);c.translate(0,-(y-56));}
    if(under){c.translate(250,165);c.scale(1.65,1.65);c.translate(-250,-base);}
    const bg=texture('room');
    box(0,-200,500,900,'#bd9364');
    c.drawImage(bg,0,0,1000,416,0,0,500,y+8);
    if(base<300)box(0,base-8,500,315-base,grad(0,base-8,0,315-base,['#493926','#625643']));
    const lowerY=(under?base:Math.max(300,base))-7;
    const lowerH=under?210:roomEnd-lowerY;
    c.drawImage(bg,0,600,1000,400,0,lowerY,500,lowerH);
    if(raised){
      box(0,top-10,500,air+24,grad(0,top,0,air,['#162425','#365056','#192931']));
      if(s.wool){
        box(0,floor-air*.5,500,air*.5,'#d0ad64');
        for(let x=0;x<510;x+=6)dot(x,floor-air*.26,4,'#f6d48c',air*.24);
      }
      const v=Math.min(1,Math.abs(m.pressure));
      if(lens===0||close){
        const g=c.createRadialGradient(s.position*5,top+air*.5,1,s.position*5,top+air*.5,330);
        const rgb=m.pressure>=0?'255,76,29':'36,173,255';
        g.addColorStop(0,'rgba('+rgb+','+v+')');g.addColorStop(1,'rgba('+rgb+',0)');
        box(0,top-4,500,air+5,g);
        for(let row=1;row<4;row++)for(let x=18;x<493;x+=16){
          const factor=(x-250)/250;
          dot(x+m.pressure*(vent?12:3)*factor,top+air*row/4+bend(x)*(1-row/4),1.3,'#f4fff79e');
        }
      }
      const n=Math.round(1800/s.pitch)+1;
      for(let j=0;j<n;j++){
        const x=46+j*408/(n-1);
        leg(x,top+bend(x)-1,air+move(x)-bend(x)+2);
        if(lens===1&&flags[0])arrow(x-20,top-10,x-20,floor+15,'#ff9d2e',3+3*m.foot);
      }
      if(lens===1&&flags[1])for(let x=90;x<480;x+=102)arrow(x,top+10,x,floor+8,'#5cdeff',3+4*Math.abs(m.pressure));
    }
    layer(floor,rc,'rc',move);
    if(mortar)layer(top,mortar+1,'mortar',move);
    if(board)layer(y+w+ply,board,'board',bend);
    if(ply)layer(y+w,ply,'ply',bend);
    if(w)layer(y,w,'wood',mortar?move:bend);
    if(raised||w){
      for(let x=24;x<500;x+=65)box(x,y+(mortar?move:bend)(x),1,w,wood);
    }
    for(const flip of [false,true]){
      c.save();if(flip){c.translate(500,0);c.scale(-1,1);}
      box(0,0,15,floor,'#54371f');box(3,0,9,floor,'#ac7b4c');
      box(15,y-1,9,top-y+6,s.bridge?'#91654c':'#213139');
      const gap=vent?Math.min(14,3+vent*1.8):0;
      if(s.edge!=='open'){
        box(15,y-39,18,39-gap,grad(15,0,18,0,['#97643a','#deac74','#966035']),1);
        if(s.edge==='lip')box(15,y-4,21,4,'#42362c');
      }
      if(vent&&!s.bridge){
        const route=[51,top+air*.4,20,top+air*.38,20,y-gap*.5,61,y-gap*.5];
        path(route,'#81f8f8',1.6);
        if(m.pressure>=0)arrow(37,y-gap*.5,63,y-gap*.5,'#8affff',2);
        else arrow(20,top+air*.38,51,top+air*.4,'#8affff',2);
        const phase=(t*19)%1;
        if(Math.abs(m.pressure)>.015)dot(21,y-gap*.5+(top+air*.38-y+gap*.5)*(m.pressure>=0?1-phase:phase),2.8,'white');
      }
      if(raised&&lens===1&&flags[2]&&(s.bridge||s.edge==='flush'))arrow(9,173,9,base+30,'#d693ff',4+3*m.wall);
      c.restore();
    }
    if(lens===1&&mortar&&flags[0])for(let x=70;x<500;x+=90)arrow(x,y-3,x,floor+8,'#e08724',3);
    if(!close){
      const x=s.position*5;
      c.save();c.translate(x,y+(w&&!mortar?bend(x):move(x)));
      c.scale(y/200,y/200);impact(source,0,0,t);c.restore();
      const amplitude=Math.min(1,m.wave);
      for(let j=0;j<4;j++){
        const k=(j+t*15)%4;
        c.beginPath();c.ellipse(250,base+4,32+k*36,9+k*16,0,.12*PI,.88*PI);
        c.lineWidth=4;c.strokeStyle='rgba(180,52,16,'+amplitude*(1-k*.19)+')';c.stroke();
      }
      reader(250,lowerY+lowerH*.82,Math.min(1.04,lowerH/190),t);
    }
    c.restore();
    if(!labels)return;
    if(close){
      const msg=!raised?'无架空层':s.bridge?'边缘刚性接触':s.edge==='flush'?'踢脚线紧贴地板 · 0 mm':vent?'通气路径 · '+(s.edge==='open'?'无踢脚线':vent+' mm'):'边缘封闭';
      box(154,29,318,55,'#211e1adb',5);txt(msg,313,56,23,'#ffefd0','center');
      path([72,120,132,56,154,56],'#7c451a',2);dot(72,120,5,'#e77336');
    }else if(under){
      box(15,18,219,42,'#172224db',4);txt('楼下 · 振动声辐射',124,39,21,'#ffeccb','center');
    }else{
      const tagX=s.position<42?347:16;
      box(tagX,15,137,38,'#19211de0',4);txt(Taiko.sources[source][0],tagX+68,35,21,'#fff0cd','center');
      if(mortar&&labels){
        box(35,floor+rc*.5-15,245,30,'#28241eda',3);
        txt('砂浆找平 '+Taiko.leveling+' mm · 无架空',157,floor+rc*.5,17,'#ffefd0','center');
      }
      const title=raised?'空气层 '+s.depth+' mm':Taiko.label(s);
      if(raised){box(191,top+air*.5-15,119,30,'#132323dc',3);txt(title,251,top+air*.5,16,'#defdff','center');}
      box(310,floor+rc*.5-15,173,30,'#242428da',3);txt('RC 楼板 '+s.rc+' mm',397,floor+rc*.5,17,'#fff7dc','center');
      if(lens===1){
        box(0,458,500,42,'#151b1bef');
        if(!raised)txt(mortar?'找平层传振 · 无支撑脚':'直接撞击楼板',250,479,19,'#ffb456','center');
        else ['支撑传振','空气压力','墙边接触'].forEach((name,i)=>txt(name,85+i*165,479,19,flags[i]?['#ffb456','#83ebff','#ebb1ff'][i]:'#8e8e8e','center'));
      }
    }
  }
  const materials=[
    ['木地板','フローリング','面层直接承受冲击。增加厚度也会改变地板的质量和弯曲刚度。'],
    ['加铺合板','合板','合板铺在木地板和构造板之间。默认没有这一层，加铺时只计算它增加的重量。'],
    ['构造板','パーティクルボード','本例按刨花板模拟。构造板由支撑脚承托，国内默认把木地板直接铺在构造板上。'],
    ['支撑脚与防振橡胶','支持脚・防振ゴム','支撑脚承重，底部橡胶提供弹性与阻尼。刚度会随荷载、形状与频率而改变。'],
    ['混凝土楼板','鉄筋コンクリートスラブ','两侧均使用钢筋混凝土结构板。振动通过楼板向楼下房间辐射声音。'],
    ['砂浆找平层','モルタル下地','常规做法示例使用 20 mm 水泥砂浆找平，木地板下方连续支承，无架空层和独立支撑脚。']
  ];
  // Orthographic projection. Rotate all five layers around a shared vertical axis.
  let angle=.38;
  function levels(s){
    if(s.edge==='direct')return [{id:0,v:s.wood,y:91},{id:5,v:Taiko.leveling,y:241},{id:4,v:s.rc,y:391}];
    const depths=[s.edge!=='bare'&&s.wood,Taiko.raised(s)&&s.ply,Taiko.raised(s)&&s.board,Taiko.raised(s)&&s.depth,s.rc];
    const ids=depths.map((v,i)=>v?i:-1).filter(i=>i!==-1);
    const step=Math.min(122,384/Math.max(1,ids.length-1));
    return ids.map((id,j)=>({id,v:depths[id],y:241+step*(j-(ids.length-1)/2)}));
  }
  function exploded(s,labels){
    box(0,0,500,500,grad(0,0,0,500,['#2b4144','#132224']));
    for(let j=0;j<20;j++){path([0,j*26,500,j*26],'#ffffff0b',1);path([j*26,0,j*26,500],'#ffffff0b',1);}
    const sx=Math.sin(angle),cx=Math.cos(angle);
    const point=(x,z,y)=>[173+x*cx-z*sx,y+.225*(z*cx+x*sx)];
    const corners=[[-133,-76],[133,-76],[133,76],[-133,76]];
    for(const [x,z] of corners){
      c.setLineDash([4,6]);path([...point(x,z,55),...point(x,z,440)],'#ffeebe88',1.5);c.setLineDash([]);
    }
    for(const {id:i,v,y} of levels(s).reverse()){
      if(i===3){
        const legs=[];
        const n=Math.round(1200/s.pitch)+1;
        for(const z of [-52,52])for(let j=0;j<n;j++)legs.push(point(-108+216*j/(n-1),z,y-30));
        for(const [x,Y] of legs.sort((a,b)=>a[1]-b[1])){
          c.save();c.translate(x,Y);c.scale(.78,1);leg(0,0,62);c.restore();
        }
      }else{
        const h=i===4?18+v*.07:6+v*.45;
        const pts=corners.map(([x,z])=>point(x,z,y));
        path(pts.flat(),['#e6b26c','#ecd1a3','#be8953',null,'#babdb7','#e0d1b7'][i]);
        if(i===0)for(let a=-110;a<133;a+=31)path([...point(a,-76,y),...point(a,76,y)],'#a26c3a',1.5);
        for(let j=0;j<4;j++){
          const [x1,y1]=pts[j],[x2,y2]=pts[(j+1)%4];
          if(x2>=x1)continue;
          c.save();c.translate(x2,y2);
          c.transform((x1-x2)/500,(y1-y2)/500,0,1,0,0);
          c.drawImage(texture(['wood','wood','board',null,'rc','mortar'][i]),0,0,500,h);
          if(j%2)box(0,0,500,h,'#24160855');
          c.restore();
        }
      }
      if(labels){txt(materials[i][0].split('与')[0],345,y-3,22,'#fff0cc');txt(v+' mm'+(i===3?' 净空':''),345,y+24,18,'#91d5cd');}
    }
  }
  let start;
  canvas.addEventListener('pointerdown',e=>{
    if(canvas.dataset.rotate!=='yes')return;
    canvas.setPointerCapture(e.pointerId);start={x:e.clientX,angle};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!start)return;
    angle=start.angle+(e.clientX-start.x)*.015;
    canvas.dispatchEvent(new Event('rotate'));
  });
  canvas.addEventListener('pointerup',e=>{
    if(start&&Math.abs(e.clientX-start.x)>4)canvas.addEventListener('click',e=>e.stopImmediatePropagation(),{once:true,capture:true});
    start=null;
  });
  canvas.addEventListener('pointercancel',()=>start=null);

  // Moisture and support views share a slab datum and end at its underside.
  function slabSection(s){
    const rc=66+s.rc*.22;
    return {rc,floor:500-rc};
  }
  function slabCaption(s,floor,detail){
    const center=(floor+500)/2;
    box(35,center-35,430,70,'#152426ee',5);
    txt('混凝土楼板 '+s.rc+' mm',250,center-15,17,'#d4dfd8','center');
    txt(detail,250,center+13,21,'#fff3d4','center');
  }
  function conventional(state,s,t){
    const wet=state.topic===1,labels=state.labels;
    const {floor,rc}=slabSection(s),y=floor-62;
    const crop=416*500/y;
    c.drawImage(texture('room'),(1000-crop)/2,0,crop,416,0,0,500,y);
    layer(y,22,'wood',()=>0);layer(y+22,40,'mortar',()=>0);layer(floor,rc,'rc',()=>0);
    const unloaded=s.removeAt>0&&Math.round(t*1000)>=s.removeAt*50;
    if(!wet&&s.load&&!unloaded){
      const x=s.position*5;
      box(x-38,y-47,76,47,grad(x-38,0,76,0,metal),5);
      box(x-36,y-40,72,29,'#172d36',3);
      txt(s.load+' kg',x,y-25,18,'#fff2d4','center');
      for(let j=-2;j<=2;j++)arrow(x+12*j,y+2,x+32*j,floor-6,'#aa6225',2.4);
    }
    if(!labels)return;
    box(77,24,346,54,'#152529ec',4);
    txt(wet?'室内 '+s.room+' °C　相对湿度 '+s.rh+'%':unloaded?'已移开重物':s.load?'持续加载 · '+s.load+' kg':'仅地板自重',250,51,22,'#fff2cd','center');
    const tagX=!wet&&s.position<50?394:106;
    box(tagX-91,floor-35,182,30,'#252628e0',4);
    txt('砂浆找平 '+Taiko.leveling+' mm',tagX,floor-20,18,'#fff1d9','center');
    slabCaption(s,floor,wet?'无架空层，未计算地板下积水':'砂浆找平层承托，无支撑脚');
  }
  function domestic(state,s,model,t){
    const wet=state.topic===1,labels=state.labels;
    const row=wet?model.series[Math.round(t*(model.series.length-1))]:model;
    const bg=texture('room');
    const {floor,rc}=slabSection(s);
    c.save();c.beginPath();c.rect(0,0,500,500);c.clip();
    const ground=wet?194-(s.depth-80)*.17:165;
    c.drawImage(bg,0,0,1000,416,0,0,500,ground-9);
    box(0,ground-10,500,floor-ground+15,grad(0,160,0,200,['#1b232b','#294956','#1a2f39']));
    layer(floor,rc,'rc',()=>0);
    const tilt=x=>wet?0:(row.mid+(x-250)/102*row.tilt)*3;
    const ply=s.ply*.8, underside=ground+ply+s.board*.85;
    layer(ground-10,11,'wood',tilt);
    if(ply)layer(ground,ply,'ply',tilt);
    layer(ground+ply,s.board*.85,'board',tilt);
    if(wet){
      const start=underside;
      box(0,start,500,floor-start,'rgba(65,184,220,'+row.rh/210+')');
      for(let j=0;j<5;j++)leg(46+j*102,start,floor-start);
      for(let i=0;i<row.rh*.8;i++){
        const x=(i*83+t*s.ach*200)%500;
        dot(x,start+6+(i*59)%(floor-start-10),1+(i%3)*.4,'#d4fdff91');
      }
      if(s.ach>0){
        for(const flip of [false,true]){
          c.save();if(flip){c.translate(500,0);c.scale(-1,1);}
          box(8,ground-14,14,45,'#0a4855');
          path([15,ground-48,15,start+18,50,start+18],'#9cffff',3);
          if(flip)arrow(15,ground-25,15,ground-48,'#9cffff',3);
          else arrow(22,start+18,55,start+18,'#9cffff',3);
          c.restore();
        }
      }
      if(s.release>0)for(let x=70;x<490;x+=94)arrow(x,floor-3,x,floor-36,'#ffd992',3);
      if(row.water>.001){
        const v=Math.min(1,Math.sqrt(row.water)*.8);
        for(let i=0;i<32;i++){
          const x=(i*137)%500,r=(3+i%5)*v;
          dot(x,floor-3,r*1.3,'#5ccee9',r);dot(x-1,floor-r,1.6,'#e6ffff');
        }
        box(0,floor-v*5,500,v*6,'#2dadd5bc');
      }
      if(labels){
        box(72,30,356,89,'#132527e6',5);
        txt('室内 '+s.room+' °C　相对湿度 '+s.rh+'%',250,56,23,'#fff2cd','center');
        txt('换气 '+s.ach+' 次/h　散湿 '+s.release+' g/m²·h',250,91,19,'#b7e2e4','center');
        box(70,start+17,360,70,'#11242ce8',6);
        txt('床下相对湿度  '+row.rh.toFixed(1)+'%',250,start+38,23,'#b8f6ff','center');
        txt('露点 '+row.dew.toFixed(1)+' °C　板面 '+row.temp.toFixed(1)+' °C',250,start+68,19,'#fff5d3','center');
      }
    }else{
      const px=s.position*5;
      if(labels){
        box(105,15,290,45,'#152529ec',4);
        txt(row.unloaded?'已移开重物 · 恢复中':s.load?'持续加载 · '+s.load+' kg':'仅地板自重',250,38,21,'#ffefc4','center');
      }
      if(s.load&&!row.unloaded){
        box(px-38,ground+tilt(px)-57,76,47,grad(px-38,0,76,0,metal),5);
        box(px-36,ground+tilt(px)-50,72,29,'#172d36',3);
        txt(s.load+' kg',px,ground+tilt(px)-35,18,'#fff2d4','center');
      }
      for(let j=0;j<5;j++){
        const x=46+j*102,y=underside+tilt(x),gap=row.compression[j]<-1e-6?Math.min(46,7-row.compression[j]*12):0;
        leg(x,y,floor-y-gap);
        const force=row.forces[j],color=force<.001?'#ff8c68':force>row.weight*.30?'#ffd078':'#9cebd9';
        if(force>.001)arrow(x+20,y+6,x+20,y+16+Math.min(101,force/row.weight*220),color,3);
        if(gap)box(x-21,floor-gap,42,gap,'#ed5d384d');
        if(labels){
          box(x-41,255,82,57,'#101d22ed',4);
          txt((j+1)+' 号',x,270,16,state.leg===j?'#ffd268':'#eee2c5','center');
          txt(gap>.001?'悬空':Math.round(force)+' N',x,294,19,color,'center');
          box(x-41,220,82,25,'#101d22ee',3);
          txt(row.settlement[j].toFixed(2)+' mm',x,233,16,'#fff4c3','center');
          if(gap>.001){
            box(x-41,318,82,25,'#4c2417ee',3);
            txt((-row.compression[j]).toFixed(2)+' mm',x,331,16,'#ffdcc2','center');
          }
        }
      }
    }
    if(labels){
      if(!wet){box(123,191,254,26,'#17343be6',4);txt('各脚的蠕变压缩量',250,205,16,'#ffe4a5','center');}
      slabCaption(s,floor,wet?(row.water>.001?(row.wet?'板面有水 · 结露中':'板面有水'):'未见液态水'):'接触 '+row.active+'/5　受力变异系数 '+row.cv.toFixed(1)+'%');
    }
    c.restore();
  }
  function frame(state,models,t,f,values){
    const tall=state.portrait, film=state.film;
    const W=tall?1080:film?1920:2000,H=tall?1920:film?1080:2400/2;
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    const pw=tall?W:W/2,ph=tall?H/2:H;
    const scale=Math.min(pw/500,ph/600);
    box(0,0,W,H,'#161d1e');
    const peak=key=>Math.max(1e-10,...models.map(m=>m.maxima[key]));
    const idx=Math.floor(Math.max(0,t-.215)/.785*.22*Taiko.rate);
    models.forEach((model,i)=>{
      const fixed=state.fixed&&!state.real,reference=fixed&&!i;
      const s=state.sides[i],color=i?'#086760':'#9b411f';
      const sample=key=>model.signal[key][idx]/peak(key);
      const wave=()=>{let v=0;for(let k=Math.max(0,idx-390);k<=idx;k+=5)v=Math.max(v,Math.abs(model.signal.speed[k]));return v/peak('speed');};
      const m=state.topic?{}:{top:sample('top')*9,slab:sample('slab')*5,pressure:sample('pressure'),foot:Math.abs(sample('foot')),wall:Math.abs(sample('wall')),wave:wave()};
      const sweep=state.source==='sweep';
      if(sweep){
        const r=Taiko.response(model.p,f),phase=t*2*PI*28;
        const sample=([x,y])=>x*Math.cos(phase)-y*Math.sin(phase);
        m.top=8*Math.tanh(sample(r.top)*7e5);
        m.pressure=Math.tanh(sample(r.pressure)*.8);
        m.slab=6*Math.tanh(sample(r.slab)*2e7);
        m.wave=Math.tanh(Math.hypot(...r.slab)*f*4e5);
        m.wall=Math.tanh(Math.abs(sample(r.relative)*model.p.wall));
        m.foot=Math.tanh(Math.abs(sample(r.relative)*model.p.feet));
      }
      c.save();c.translate(tall?0:i*pw,tall?i*ph:0);
      c.beginPath();c.rect(0,0,pw,ph);c.clip();
      c.translate(pw/2,ph/2);c.scale(scale,scale);c.translate(-250,-300);
      const pad=(pw/scale-500)/2;
      box(-pad,0,500+2*pad,600,grad(0,0,0,600,['#f8eed7','#e6d6b1']));
      if(state.labels){
        box(12-pad,9,33,32,color,5);txt(i?'B':'A',28.5-pad,26,22,'#fff7de','center',true,mono);
        txt(fixed?(i?'二重床':'无二重床地面'):state.topic===1?'床下受潮':state.topic===2?'支撑脚一致性':Taiko.label(s),57-pad,26,22,ink,'left',false,!fixed&&s.edge==='vent'?sans:serif);
        txt(state.topic===1?(models[1].series[Math.round(t*(models[1].series.length-1))].time).toFixed(1)+' 小时':state.topic===2?models[1].year.toFixed(2)+' 年':state.real?'户田建设 · 63 Hz':sweep?f.toFixed(1)+' Hz':fixed?(i?Taiko.label(s):'砂浆找平 · 木地板'):'国内模拟',484+pad,26,17,color,'right',false);
      }
      c.save();c.translate(0,50);
      if(state.topic&&reference)conventional(state,s,t);
      else if(state.topic)domestic(state,s,model,t);
      else if(state.lens===3)exploded(s,state.labels);else apartment(s,state,m,t,f);
      c.restore();
      if(state.labels){
        const label=state.topic?(reference?(state.topic===1?'无架空层':'无支撑脚'):state.topic===1?'板面存水量':'最大单脚反力'):state.real?'楼下撞击声 · 相对裸板':reference?'无二重床地面 · 基准':(sweep?'扫频':'63 Hz')+' · 相对无二重床地面';
        txt(label,16-pad,575,18,ink,'left',false);
        if(!state.topic||!reference)txt(values[i],484+pad,575,26,color,'right',true,mono);
        if(state.portrait&&pad>10){
          c.save();c.translate(-pad/2,300);c.rotate(-PI/2);txt('地精实验室   /   日本二重床',0,0,tall?23:14,'#705730','center');c.restore();
          c.save();c.translate(500+pad/2,300);c.rotate(PI/2);txt(state.topic===1?'剖面示意   ·   板面存水':state.topic===2?'剖面示意   ·   高差放大':'剖面示意   ·   振幅放大',0,0,tall?23:14,'#705730','center');c.restore();
        }
      }
      c.restore();
    });
    if(!tall)box(pw-2,0,4,H,'#ac915d');else box(0,ph-2,W,4,'#ac915d');
  }
  function layerIndex(event,state){
    const rect=canvas.getBoundingClientRect();
    const y=(event.clientY-rect.top)/rect.height*(state.portrait?2:1)%1;
    const x=(event.clientX-rect.left)/rect.width;
    const side=state.sides[Number((state.portrait?(event.clientY-rect.top)/rect.height:x)>=.5)];
    const rendered=state.fixed&&!state.real&&side===state.sides[0]?{...Taiko.defaults,edge:'direct',rc:side.rc}:side;
    return levels(rendered).reduce((best,l)=>Math.abs(y*600-50-l.y)<Math.abs(y*600-50-best.y)?l:best).id;
  }
  return {frame,materials,layerIndex};
}
