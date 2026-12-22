// The two simulators share this cut-paper cast and scenery. All coordinates
// inside a puppet are relative to the soles of its shoes, at 120 units tall.
const PaperStage = (() => {
  const ink = '#231e28', shade = '#3a1c342b', white = '#fffdf4', pine = '#1b675b';
  const pathCache = new Map();
  function tools(c) {
    function fill(color, line, width) {
      if (color) { c.fillStyle=color; c.fill(); }
      if (line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(); }
    }
    function oval(x,y,a,b,color,line,width=1,angle=0) {
      c.beginPath(); c.ellipse(x,y,a,b,angle,0,2*Math.PI); fill(color,line,width);
    }
    function box(x,y,w,h,color,r=0,line,width=1) {
      c.beginPath(); c.roundRect(x,y,w,h,r); fill(color,line,width);
    }
    function poly(p,color,line,width=1) {
      c.beginPath(); c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      if(color)c.closePath();
      fill(color,line,width);
    }
    function shape(d,color,line,width=1) {
      let p=pathCache.get(d);
      if(!p){p=new Path2D(d); pathCache.set(d,p);}
      if(color){c.fillStyle=color;c.fill(p);}
      if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
    }
    function group(x,y,s,fn,rotate=0,sy=s) {
      c.save(); c.translate(x,y); c.rotate(rotate); c.scale(s,sy); fn(); c.restore();
    }
    return {oval,box,poly,shape,group};
  }

  const people = {
    jumper:    ['#ea4a39','#583027','#ffce9f','#ffc73d','crop'],
    walker_a:  ['#268c8f','#512e32','#f5bf91','#f9ad38','sweep'],
    walker_b:  ['#e59928','#332334','#ffcf9e','#b22e50','bob'],
    kid_ball:  ['#854fbd','#3d2529','#edaf7c','#f7ba33','puffs'],
    reader:    ['#684592','#713931','#ffcca0','#ef7c50','bun'],
    pianist:   ['#9c3c68','#402936','#f6bd8c','#ffeec1','bob'],
    bassist:   ['#327f80','#ad4b30','#ffcb94','#f3bd32','sweep'],
    drummer:   ['#db5338','#503032','#ffca96','#ecc03b','crop'],
    violinist: ['#355c9a','#362032','#b97550','#ffdf8f','puffs']
  };
  function actor(c,role,x,y,height,t,opt={}) {
    const {oval,box,poly,shape,group}=tools(c);
    const [coat,hair,skin,accent,style]=people[role];
    const jump=role==='jumper', read=role==='reader', walk=role.startsWith('walker');
    const drum=role==='drummer', piano=role==='pianist', ball=role==='kid_ball';
    const bass=role==='bassist', violin=role==='violinist';
    const air=opt.air||0, shock=opt.shock||0, bend=opt.bend||0;
    const stride=walk?(opt.stride??Math.sin(t*Math.PI*(role==='walker_a'?2.56:2.72))):0;
    const beat=Math.sin(t*13), sway=Math.sin(t*5);
    const blink=opt.blink??(t%3.1>2.96);
    const u=height/120;
    c.save(); c.translate(x,y); c.scale(opt.flip?-u:u,u);
    c.lineJoin='round'; c.lineCap='round';
    // Short legs hinge independently so the planted foot stays at the contact point.
    if(!read&&!drum)for(const side of [-1,1]){
      const fx=side*(11+stride*7+air*3+bend*4);
      const fy=-Math.max(0,side*stride)*8-air*(side>0?3:0);
      poly([side*8,-26+bend*7,fx,fy-6],null,'#283248',16);
      group(fx,fy,side,()=>{
        shape('M-11 0L-10 -7Q-8 -11 4 -10Q16 -9 16 0Z',ink);
        if(jump||ball)box(-10,-4,25,2.5,white,1);
      },0,1);
    }
    if(read)for(const side of [-1,1]){
      box(side*12-8,-13,16,24,'#303047',5);
      oval(side*13,10,10,6,ink);
    }
    const lift=10*bend-2*Math.abs(stride)-3*shock+(piano||drum?sway:0);
    c.translate(stride*3,lift);
    function mitten(x,y,col){
      oval(x,y,8.5,8,col,'#321a242f',1.3);
      oval(x-Math.sign(x)*6,y-3,4.1,4.5,col);
    }
    for(const s of [-1,1]) {
      const raise=jump?air:0;
      const mx=s*(29+13*raise+5*bend+stride*5);
      const my=-21-37*raise+s*stride*7;
      poly([s*14,-43,s*(24+6*raise),-36-10*raise,mx,my],null,coat,16);
      if(!read&&!piano&&!drum&&!bass&&!violin&&!(ball&&s>0))mitten(mx,my,accent);
    }
    shape('M-25 -15Q-25 -47 -15 -53L16 -53Q26 -43 25 -15Q3 -9 -25 -15Z',coat,'#30182b45');
    shape('M0 -48L0 -13',null,'#36182d96',1.4);
    for(let i=0;i<3;i++)oval(-4,-36+9*i,1.6,1.6,ink);
    if(jump||ball){
      shape('M7 -33L19 -33L19 -23L13 -20L7 -23Z',accent);
      shape('M7 -32L13 -28L19 -32',null,'#83332d',1.5);
    }
    if(walk||bass||read)shape('M-20 -48L-2 -33L0 -43L5 -33L21 -48Z',white);
    if(jump)shape('M-23 -49Q-3 -36 23 -48L20 -40Q0 -30 -21 -41Z','#246f81');
    function head(){
      if(style==='bob')shape('M-39 -8Q-37 -43 1 -42Q40 -41 38 2L43 32L-41 31Z',hair);
      if(style==='bun'){
        oval(-21,-31,19,15,hair); oval(-20,-26,16,9,accent);
      }
      if(style==='puffs')for(const s of [-1,1]){
        oval(s*35,-20,17,18,hair); oval(s*32,-15,6,10,accent);
      }
      oval(1.6,2.7,37,35,shade);
      oval(0,0,37,35.2,skin,'#36191636',1);
      if(style==='crop'){
        shape('M-36 0L-40 -13L-34 -13L-37 -24L-26 -23L-28 -33L-15 -31L-17 -38L-2 -35L6 -42L11 -36L24 -38L23 -32L35 -28L32 -22L40 -14L35 3L30 -11L21 -10L22 -17L10 -13L12 -19L-2 -13L-5 -19L-21 -10L-20 -16L-31 -10Z',hair);
      }else if(style==='sweep'){
        shape('M-35 5Q-46 -30 -16 -36L-22 -42L-2 -39Q31 -43 39 -19L32 -19L39 -9L32 -9L33 5L26 -12L20 -21Q4 -10 -13 -11L-6 -18Q-18 -12 -30 -10Z',hair);
      }else if(style==='bob'){
        shape('M-36 12L-36 -15Q-30 -42 5 -38Q37 -34 37 14L29 -6L23 -12L19 -19L17 -11L-15 -12L-17 -20L-21 -12L-30 -11Z',hair);
        box(-33,-18,11,4,accent,2);
      }else{
        shape('M-36 3Q-47 -35 -4 -39Q34 -42 38 -9L35 3L29 -8Q7 -9 -3 -22Q-11 -10 -30 -8Z',hair);
        if(read)for(const s of [-1,1])oval(s*33,15,3.4,4.5,'#ffcd55');
      }
      if(drum){
        shape('M-36 -1Q-38 -40 0 -40Q36 -40 36 -1',null,ink,5);
        for(const s of [-1,1])box(s*36-5,-10,11,22,'#342f4c',5);
      }
      const glance=read?-1:ball?3.4:walk?2:0;
      for(const s of [-1,1]){
        const ex=s*12.4, ey=3;
        if(blink)poly([ex-10,ey+3,ex,ey-1,ex+10,ey+4],null,ink,2.2);
        else{
          oval(ex,ey,13,15.8,'white','#4c302a55',.8,s*.27);
          oval(ex-s*4.5+glance,ey+(read?5-12*shock:ball?4:jump?-1:0),2.15,2.5,'#15121b');
        }
        if(read){
          oval(ex+s*1.8,ey+3,13.8,13.5,null,'#532937',2);
          poly([s*28,ey+2,s*35,ey-3],null,'#532937',2.4);
          poly([s*7,-14-6*shock,s*19,-11-7*shock],null,hair,2.2);
        }
      }
      if(shock>.32||drum&&beat>.5)oval(0,24,4.3,5,ink);
      else if(air>.1||ball||bass){
        shape('M-10 21Q-1 23 10 20Q8 30 -2 29Q-8 28 -10 21Z',ink);
        shape('M-6 22L6 22L5 24L-5 24Z',white);
      }else if(read||bend>.2)shape('M-6 25Q-1 21 7 24',null,ink,1.9);
      else shape('M-7 22Q0 27 8 21',null,ink,1.9);
      if(walk&&style==='sweep')shape('M-12 27Q0 33 12 26',null,'#bc7863',1);
    }
    group(0,-78-2*shock,1,head,read ? 0.08-.18*shock:walk?stride*.043:jump?air*.11-.05:sway*.04);
    if(read){
      group(0,4*shock,1,()=>{
        shape('M0 -34L-26 -40L-26 -13L0 -7L26 -13L26 -40Z','#fdf0c9',ink,1);
        shape('M0 -31L-27 -37L-27 -11L0 -5L27 -11L27 -37Z','#127d76');
        box(-1,-31,2,26,'#145254');
        poly([6,-26,21,-29],null,'#ffdc74',3);
        for(const s of [-1,1])mitten(s*26,-17,skin);
      },-.04+shock*.09);
    }else if(ball){
      const by=-38-14*Math.cos(t*4.2*Math.PI);
      poly([18,-41,32,by],null,coat,15); mitten(32,by,skin);
    }else if(bass||violin){
      group(violin?8:-4,violin?-41:-26,violin ? 0.65:1,()=>{
        box(0,-4,66,8,'#612e26',3,ink);
        shape('M-29 -10Q-18 -21 -8 -12Q-3 -9 4 -12Q17 -16 14 0Q15 15 4 12Q-3 9 -10 14Q-31 20 -29 -10Z',violin?'#bd5921':'#f8b535',ink,2);
        oval(-6,0,6,6,'#472931');
        for(const s of [-1,1])poly([-19,s*2,62,s*2],null,white,.9);
        box(56,-6,15,12,'#ae582a',3,ink);
        mitten(29,3,skin);
        if(violin)poly([-17+7*beat,36+10*beat,23+7*beat,-39+10*beat],null,ink,4);
        mitten(-16,violin?24+10*beat:5+4*beat,skin);
      },violin ? 0.07:-.38+.05*sway);
    }
    c.restore();
  }

  // Snow caps and roofs are separate shapes so the outside view can follow the clock.
  function landscape(c,x,y,w,h,sky=['#66c6e5','#97daec',0]){
    const {box,oval,poly,group}=tools(c);
    const dark=sky[2]>.5;
    group(x,y,w/140,()=>{
      c.beginPath(); c.rect(0,0,140,90); c.clip();
      box(0,0,140,90,sky[0]); box(0,27,140,62,sky[1]);
      if(dark){
        for(let i=0;i<23;i++)oval((i*71.8)%140,(i*12.9)%42,.8,.8,white);
        oval(106,16,8,8,'#fff5af'); oval(109,13,7,7,sky[0]);
      }else{
        for(const [xx,yy] of [[17,15],[68,9],[108,22]]){
          oval(xx,yy,13,3.5,white); oval(xx-3,yy-3,7,4,white); oval(xx+6,yy-1,5,4,white);
        }
      }
      poly([-4,43,27,21,49,36,81,14,111,39,126,28,144,41,144,83,-4,84],dark?'#344966':'#638ba8');
      poly([45,45,81,14,71,39,59,55],'#203e5a44');
      const snow=dark?'#b9cde1':'#fcffff';
      poly([59,29,81,14,99,29,87,25,83,29,77,24,68,30,70,26],snow);
      poly([14,30,27,21,40,30,31,28,27,31,23,27],snow);
      poly([-2,43,15,37,55,51,97,36,138,49,147,92,-3,92],dark?'#1a4447':'#367d6c');
      poly([0,58,46,50,105,55,140,49,140,90,0,90],snow);
      for(const [xx,yy,col] of [[15,66,'#c5473e'],[55,69,'#ebae51'],[86,64,'#64abbc']]){
        box(xx,yy-15,24,15,col);box(xx+16,yy-24,4,10,'#904742');
        poly([xx-4,yy-14,xx+11,yy-24,xx+28,yy-14],'#543843');
        poly([xx-5,yy-16,xx+11,yy-27,xx+30,yy-16,xx+26,yy-16,xx+11,yy-23,xx,yy-15],snow);
        box(xx+4,yy-10,6,6,dark?'#ffda63':'#2a5061');box(xx+14,yy-11,6,11,'#743a37');
      }
      for(const [a,b,s] of [[4,69,.9],[41,70,.8],[112,61,.6],[77,76,.5],[127,81,1.25],[19,82,1.06],[101,83,.77]]){
        group(a,b,s,()=>{
          box(-1.6,-12,3,12,'#754636');
          for(const i of [0,1,2]){
            const top=-25-i*8, r=14-i*3;
            poly([-r,top+20,0,top,r,top+20],dark?'#123f45':pine);
            poly([-r+2,top+17,0,top-1,r-2,top+17,3,top+13,0,top+16,-4,top+12],snow);
          }
        });
      }
      poly([0,82,65,78,104,85,140,78,140,90,0,90],dark?'#92abc3':'#d7eef6');
    },0,h/90);
  }

  // Work in a 200-unit high room. Sound sim anchors use its original projection
  // in metres, including the TV mask, pillow measurement and instrument feet.
  function room(c,kind,x,y,w,h,opts={}){
    const {box,oval,poly,shape,group}=tools(c);
    const W=200*w/h, mid=W/2, m=opts.meta;
    const child=kind==='up_kids', lounge=kind==='den', down=kind==='dn_bedroom';
    const bed=down||kind==='up_bedroom', music=kind.startsWith('up_music_');
    const wall=child?'#81c9c4':lounge?'#f5c382':bed?'#95c6db':music?'#b2accf':'#efbd8d';
    const projected=(px,py,pz)=>{
      const scale=m.DC/(py+m.DC);
      return [mid+(px/m.W-.5)*W*scale,100+(0.5-pz/m.H)*200*scale];
    };
    c.save(); c.translate(x,y); c.scale(h/200,h/200);
    c.beginPath(); c.rect(0,0,W,200); c.clip(); c.lineJoin=c.lineCap='round';

    function windowView(left,top,width,height){
      const trim=child?'#d4483f':music?'#3b6788':bed?'#236e77':'#257b79';
      box(left-4,top-2,width+12,height+12,shade);
      box(left-6,top-5,width+12,height+10,'#734138');
      box(left-3,top-3,width+6,height+6,white);
      landscape(c,left,top,width,height,opts.sky);
      box(left+width*.5-1.7,top,3.4,height,white);
      box(left,top+height*.41,width,3.4,white);
      box(left-10,top+height+3,width+20,6,'#794436',1);
      box(left-11,top+height+2,width+22,3,'#ffd291');
      box(left-13,top-10,width+26,3.5,'#64362e',1);
      for(const side of [-1,1]){
        group(left+(side<0?0:width),top,-side*Math.min(1,width/115),()=>{
          shape('M-6 -8L24 -8Q21 24 7 49L14 101L-9 98Z',trim);
          shape('M8 -8L10 12L5 47L2 52L7 93L-3 92L1 47Z','#45143438');
          box(-8,47,17,5,'#ffbb54',1);
        },0,(height+5)/94);
      }
    }
    function clock(x,y,r){
      oval(x+2,y+3,r,r,shade);oval(x,y,r,r,'#814036');
      oval(x,y,r*.8,r*.8,'#ffefc4');
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6; oval(x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66,1,1,'#593e33');
      }
      const a=((opts.hour??10)%12)*Math.PI/6;
      poly([x+r*.46*Math.sin(a),y-r*.46*Math.cos(a),x,y,x,y-r*.62],null,ink,1.7);
      oval(x,y,1.9,1.9,'#be4036');
    }
    function plant(x,y,s){
      group(x,y,s,()=>{
        oval(1,0,18,3,shade);
        shape('M0 -17Q-27 -64 -7 -76Q9 -59 0 -17','#307957');
        for(const side of [-1,1])group(0,-18,side,()=>{
          shape('M0 0Q-4 -31 22 -42Q26 -19 0 0',side<0?'#579749':pine);
          shape('M0 -2Q6 -27 29 -21Q24 -7 0 -2',side<0?pine:'#559b55');
        },side*.08,side<0 ? 0.83:1);
        poly([-17,-24,17,-24,12,0,-12,0],'#bc4c3c');box(-19,-26,38,7,'#f07a45',1);
      });
    }
    function lamp(x,y,s){
      group(x,y,s,()=>{
        oval(2,1,24,4,shade); oval(0,-2,19,4,'#824630'); box(-2,-85,4,82,'#754430');
        oval(0,-85,6,11,'#a26043');box(14,-90,1,22,'#78452e');oval(14,-68,2,3,'#b66423');
        poly([-15,-114,16,-114,27,-82,-27,-82],'#f3a331');
        poly([-8,-114,3,-114,7,-82,-16,-82],'#ffd960');
        box(-27,-84,54,3,'#bd582b');
      });
    }
    function shelf(x,y,s){
      group(x,y,s,()=>{
        box(-40,-78,86,80,shade);box(-43,-82,86,82,'#985233');box(-38,-76,76,70,'#64312b');
        box(-44,-82,88,5,'#e6a357');box(-40,-42,80,5,'#cd783c');
        const books=['#f2b636','#c84240','#f8df95','#408d94','#344e83','#82b557'];
        for(let i=0;i<7;i++){
          const h=19+i*7%14,xx=-35+7*i;
          box(xx,-42-h,6.6,h,books[i%6]);box(xx+1,-40-h,4.5,2,white);
        }
        box(16,-51,19,9,'#d6523a');box(16,-59,19,7,'#eac66e');
        box(-33,-31,32,25,'#308d86',2);box(4,-31,30,25,'#db8040',2);
        box(-23,-27,12,4,'#163f4b',2);box(13,-27,12,4,'#8f4531',2);
        if(child){
          group(-12,-86,1,()=>{
            for(const side of [-1,1]){
              oval(side*10,-21,6,6,'#925131');oval(side*10,-21,3,3,'#f0a96c');
              oval(side*11,-3,6,6,'#925131');
            }
            oval(0,-8,11,10,'#bb6e32');oval(0,-17,13,11,'#c07c40');
            oval(0,-13,7,5,'#ffda95');oval(0,-15,3,2,ink);
            for(const side of [-1,1])oval(side*5,-20,1.5,1.5,ink);
            box(-7,-7,14,3,'#da3e42');
          });
          poly([11,-82,17,-96,27,-96,34,-82],'#eb5036');box(16,-88,13,7,'#eb5036');
          oval(17,-83,3.5,3.5,ink);oval(29,-83,3.5,3.5,ink);
        }else plant(1,-82,.6);
      });
    }
    function art(x,y,s){
      group(x,y,s,()=>{
        box(-28,-19,62,46,shade);box(-31,-22,62,46,'#8b4935');box(-27,-18,54,37,'#ffedc1');
        box(-23,-14,46,29,child?'#304676':'#6ebed4');
        if(child){
          oval(12,-7,4,4,'#ffde72');
          for(const [a,b] of [[-15,-8],[-9,9],[8,3],[16,9],[-2,-10]])oval(a,b,1,1,white);
          group(-4,0,.7,()=>{
            poly([-9,12,-4,3,4,3,9,12],'#e14a34');
            shape('M-6 9Q-9 -7 0 -18Q9 -7 6 9Z',white);
            poly([-4,11,0,18,4,11],'#ffaf3e');oval(0,-4,3,3,'#407a91');
          },.64);
        }else{
          oval(12,-7,5,5,'#ffe68f');
          poly([-23,8,-8,-8,12,12,20,5,23,6,23,15,-23,15],pine);
          poly([-15,0,-8,-8,1,1,-8,-2],white);
          poly([-23,8,-4,4,23,11,23,15,-23,15],'#87ab53');
        }
      },-.035);
    }
    function sofa(x,y,s){
      group(x,y,s,()=>{
        oval(0,0,116,8,shade);
        for(const a of [-88,80])box(a,-17,9,18,'#623934');
        box(-96,-92,192,77,'#8e3541',14);
        for(const a of [-92,2])box(a,-94,90,66,'#c44b4e',11);
        box(-105,-44,210,35,'#a83744',9);
        box(-88,-54,176,22,'#e26a59',7);box(-87,-33,176,5,'#7c3440',2);
        for(const s of [-1,1]){
          box(s*93-14,-61,28,49,'#ca4945',9);
          group(s*60,-62,1,()=>{
            shape('M-20 -17Q0 -13 18 -18L16 16Q-3 12 -19 17Z',s<0?'#ffbf43':'#59b4b0');
            poly([-14,-3,-7,4,0,-3,6,3,13,-3],null,'#fff3c6',3);
          },s*.22);
        }
      });
    }
    function bedFrame(left,right,y){
      const bw=right-left;
      group(left,y,bw/150,()=>{
        oval(76,0,86,6,shade);
        box(-4,-73,12,73,'#784539',3);box(143,-39,10,39,'#814538',3);
        box(0,-22,150,16,'#a4613a');box(6,-42,144,22,white,6);
        box(8,-52,44,14,'#fff8dc',6);
        shape('M43 -46L139 -46Q146 -45 146 -36L145 -18L36 -18L36 -38Z','#277e8b');
        box(51,-46,6,28,'#85c9bf');box(122,-46,6,28,'#85c9bf');
        box(35,-47,14,31,'#e89a41',3);
        for(const a of [73,94,116])poly([a-5,-32,a,-38,a+5,-32,a,-26],'#ffe7a6');
      },0,1);
    }

    function musicProps(){
      if(m.speaker){
        const [a,b]=projected(...m.contacts[0]);
        group(a,b,1,()=>{
          box(-12,-45,51,45,'#302e3b',2);box(-9,-41,45,8,'#bcb6a5');
          for(let i=0;i<5;i++)oval(i*6-5,-37,1.8,1.8,ink);
          oval(13,-16,15,15,'#101322');oval(13,-16,12,12,'#505264');oval(13,-16,5,5,ink);
          box(26,-39,7,3,'#fd8246');
        });
      }
      if(!m.seat||kind.endsWith('drums'))return;
      const [left,b]=projected(...m.contacts[0]), [right]=projected(...m.contacts[1]);
      group((left+right)/2,b,(right-left)/90,()=>{
        oval(0,0,62,5,shade);
        for(const a of [-45,45]){box(a-3,-35,6,35,ink);oval(a,-1,4,2,'#f3b12b');}
        if(kind.endsWith('grand')){
          poly([-54,-51,61,-83,78,-81,-17,-48],ink);
          poly([44,-67,48,-47],null,'#7c5731',3);
          box(-51,-51,118,22,'#363340',6);
        }else{
          box(-50,-70,100,60,'#302534',3);box(-53,-73,106,5,ink);
          box(-46,-65,92,22,'#594453',1);box(-46,-23,92,10,'#473646');
        }
        box(-53,-43,106,14,ink,2);
        box(-10,-13,20,3,'#d69a35');
      },0,1);
    }
    if(kind==='up_music_drums_fg'){
      const [xx,yy]=projected(...m.contacts[0]);
      group(xx,yy,Math.min(1,W/205),()=>{
        for(const s of [-1,1]){
          poly([s*56,0,s*56,-64],null,'#474150',2.5);
          poly([s*66,0,s*56,-11,s*46,0],null,'#474150',2);
          oval(s*56,-62,21,4,'#d88f26',ink,.7,s*.15);oval(s*56,-64,5,3,'#ffce43');
          box(s*34-16,-43,32,22,'#b83943',3,ink);box(s*34-16,-43,32,4,white);
          box(s*34-16,-24,32,4,'#d3d9df');
          for(const j of [-1,1])box(s*34+j*10,-41,2,18,'#efb463');
        }
        oval(0,-23,24,24,'#332f40');oval(0,-23,21,21,'#fffbde');oval(0,-23,18,18,'#423a4d');
        poly([1,-37,-9,-21,-1,-21,-4,-10,10,-27,3,-27,7,-37],'#ffbf37');
      });
      c.restore();return;
    }

    box(0,0,W,200,wall);
    box(0,144,W,56,lounge?'#b77952':'#cf8e5a');
    box(0,134,W,11,'#884637');box(0,134,W,3,'#e2a465');
    for(let i=0;i<4;i++){
      const row=145+14*i;
      box(0,row,W,1,'#873b343e');
      for(let a=32+i*45%87;a<W;a+=96)box(a,row,.9,14,'#752d343e');
    }
    if(m){
      const edge=W*.11;
      for(const s of [-1,1])group(s<0?0:W,0,-s,()=>{
        poly([0,0,edge,14,edge,145,0,182],'#38294f25');
        poly([0,171,edge,134,edge,145,0,183],'#834c38');
        poly([0,171,edge,134],null,'#d99359',2);
      },0,1);
      poly([0,0,W,0,W-edge,14,edge,14],'#fff5cd');
    }else{
      box(0,0,W,8,'#995938');box(0,6,W,4,'#bc7640');box(0,10,W,3,shade);
    }
    if(!m&&child){
      windowView(54,34,122,87);
      clock(326,45,16);art(406,40,.89);
      shelf(405,162,.88);plant(95,167,.64);
      // A handful of paper blocks on the playroom floor.
      for(const [a,b,col] of [[128,171,'#cf483a'],[142,171,'#eead32'],[135,157,'#327799'],[362,176,'#318890']]){
        box(a,b,14,13,col,1);box(a,b,14,3,'#ffffff52');
      }
      poly([133,156,142,144,151,156],'#e45642');
    }else if(lounge){
      windowView(317,33,122,88);
      art(139,48,1.03);clock(291,41,15);
      oval(mid,178,163,20,'#8f4744');oval(mid,178,149,17,'#e89152');oval(mid,178,142,14,'#a94e4a');
      lamp(76,170,.95);plant(418,176,1.03);sofa(mid,177,1.03);
    }else if(bed){
      if(!down)windowView(W*.18,44,Math.min(W*.38,142),72);
      else{
        // The actual window opening on the right wall is drawn by the simulator.
        art(mid+W*.14,93,Math.min(1,W/290));clock(W*.34,80,14);
      }
      if(!down)art(W*.74,58,Math.min(.86,W/320));
      const [left,base]=projected(.06,1.41,0),[right]=projected(2.06,1.41,0);
      if(down)lamp(projected(...m.lamp)[0],155,.49);
      if(W>348)shelf(W*.81,158,.61);
      else if(down&&W>247)plant(W*.78,162,.7);
      bedFrame(left,right,base);
    }else if(child){
      windowView(W*.16,45,Math.min(135,W*.35),72);
      art(W*.77,53,Math.min(.79,W/305));
      shelf(W*.8,159,Math.min(.82,W/420));
      for(const [i,col] of ['#e8af36','#ca4033','#218585'].entries())box(W*.76+12*i,166,11,11,col);
    }else if(kind==='up_living'){
      windowView(W*.18,47,Math.min(134,W*.34),70);
      sofa(W*.27,161,Math.min(.81,W/526));clock(W*.74,67,14);
      const tv=m.tv,[a,b]=projected(tv.x0,tv.y,tv.z1),[d,e]=projected(tv.x1,tv.y,tv.z0);
      box(a-6,e+7,d-a+12,16,'#894630');box(a-8,e+5,d-a+16,4,'#b7733d');
      box(a-3,b-3,d-a+6,e-b+6,'#292433',2);box(a,b,d-a,e-b,'#5c7096');
    }else if(music){
      windowView(W*.56,43,Math.min(125,W*.27),75);
      for(let i=0;i<2;i++){
        const xx=W*(.21+i*.11);
        box(xx-9,51,20,37,'#63425b',1);box(xx-6,54,14,31,i?'#db573d':'#297c80');
        oval(xx,69,6,6,ink);oval(xx,69,2,2,'#ffc440');
      }
      if(W>355)shelf(W*.85,156,.68);
      else plant(W*.83,154,.57);
      musicProps();
    }else{
      windowView(mid-Math.min(70,W*.2),42,Math.min(140,W*.4),76);
    }
    // Deterministic paper fibres. Only applied when a new backdrop is cached.
    let seed=58;
    const next=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<W*20;i++){
      c.fillStyle=i%2?'#22152e0a':'#fffae214';
      c.fillRect(next()*W,next()*200,.5+next(),.5+next()*.6);
    }
    c.restore();
  }

  // Hands are in front of the keyboards and drum rims. Use the same scale
  // and seat origin as the puppet, even when the room changes aspect ratio.
  function play(c,drum,x,y,height,t,show,left,right){
    const {box,oval,poly}=tools(c);
    const u=height/120;
    c.save();c.translate(x,y);c.scale(u,u);c.lineCap='round';
    if(!drum){
      const start=(left-x)/u, width=(right-left)/u;
      box(start-10,-32,width+20,20,ink,3);
      box(start-5,-30,width+10,13,white);
      for(let i=0;i<24;i++){
        const a=start+i*width/24;
        box(a,-30,1,13,'#655960');
        if(i%7!==2&&i%7!==6)box(a-1.5,-30,3.5,8,ink);
      }
    }
    if(show)for(const s of [-1,1]){
      const beat=Math.sin(t*13)*s;
      const mx=drum?s*31:s*18+5*Math.sin(t*5), my=drum?-34-6*beat:-32+3*beat;
      if(drum){
        const stick=[mx,my,s*(56+6*beat),-44-20*beat];
        poly(stick,null,'#673a2c',5);poly(stick,null,'#ffe79b',2.6);
      }
      oval(mx,my,8,8,drum?'#ffca96':'#f6bd8c','#52253559',1.2);
    }
    c.restore();
  }

  function sleeper(c,x,y,u,t){
    const {oval,poly,shape,group}=tools(c);
    const breath=Math.sin(t*2);
    group(x+u*.12,y-u*.034,u/100,()=>{
      oval(0,0,25,23,'#633a36');
      oval(0,1,23,21,'#ffcca1');
      shape('M-24 2L-20 -18L-9 -22L13 -22L23 -10L22 0L15 -9L6 -6L7 -12L-8 -6L-8 -10Z','#633a36');
      for(const s of [-1,1])poly([s*7-6,1,s*7,4,s*7+5,1],null,ink,1.8);
      oval(0,11,2.8,2.4+breath,ink);
      shape('M5 22Q12 12 18 -1L24 -6L29 21Z','#277e8b');
      oval(17,15,5,5,'#ffca96');
    },-.24);
  }

  function prop(c,name,x,y,unit){
    const {box,poly,oval}=tools(c);
    c.save();c.translate(x,y);c.scale(unit/100,unit/100);c.lineJoin='round';
    if(name==='chair'){
      for(const a of [-24,14])box(a,-41,6,41,'#663726');
      box(-29,-86,7,51,'#81462e');box(-29,-86,42,12,'#985037',2);box(9,-85,5,45,'#894f37');
      box(-31,-47,55,10,'#ad5a39',2);
    }else{
      const ac=name==='ac_wall';
      box(-44,-36,88,36,ac?white:'#a8b6bc',4,'#493e4a',1.4);
      box(-40,-11,80,8,'#364353',2);
      for(let i=0;i<3;i++)box(-38,-10+i*3,76,1,'#bbcdd2');
      oval(34,-21,2.5,2.5,'#37b680');
      if(!ac)for(let i=0;i<8;i++)box(-34+i*7,-31,3,15,'#637887');
    }
    c.restore();
  }
  return {room,actor,landscape,prop,play,sleeper};
})();
