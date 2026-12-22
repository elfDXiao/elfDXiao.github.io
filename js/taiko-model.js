// Dry raised floor, SI units per square metre. Pure functions also used by the offline tests.
const Taiko = (() => {
  const rate = 12000, tau = 2 * Math.PI;
  // Toda Technical Report 36, section 3.2. Display L_treated - L_bare (opposite to ΔL).
  const edges = {
    sealed: ['周边密闭', 7.3, 5.9], lip: ['软胶边贴合', 6.6, 4.3],
    flush: ['木踢脚线紧贴', 6.5, 3.9], vent: ['木踢脚线留缝', 2.9, 2.9],
    open: ['无踢脚线', 1.9, -0.8], bare: ['裸楼板', 0, 0]
  };
  // Illustrative force durations and impulses, not JIS force waveforms.
  const sources = { tire:['轮胎重击', .020, 14], ball:['橡胶球', .018, 6],
    jump:['小孩跳落', .032, 11], walk:['成人脚步', .045, 5],
    key:['钥匙落地', .002, .15], weight:['重物落地', .009, 8], sweep:['连续扫频',0,0] };
  const defaults = {edge:'vent', gap:2, depth:80, rc:120, wood:12, ply:0, board:20,
    spring:140, pitch:450, wool:false, bridge:false, damping:8, leak:1, position:50};
  const japan = {...defaults, rc:200, ply:12};
  const leveling=20; // mm of bonded mortar, assumed 2000 kg/m³
  const bare = s => s.edge==='bare';
  const raised = s => !bare(s) && s.edge!=='direct';
  const gap = s => !raised(s)?0:s.edge==='vent'?s.gap:s.edge==='open'?12:0;
  function label(s) {
    if(s.edge==='direct')return '常规地面 · 无架空';
    if(raised(s)&&s.bridge)return '墙边刚性接触';
    return edges[s.edge][0]+(s.edge==='vent'?' '+s.gap+' mm':'');
  }
  const panelMass=s=>s.wood*.65+s.ply*.55+s.board*.78;
  function coefficients(s) {
    // Single equivalent slab mode for the same plan, f proportional to thickness.
    const slabMass=2.4*s.rc, W = tau*51*s.rc/200;
    const M = slabMass+(s.edge==='direct'?2*leveling:0);
    const m = raised(s)?panelMass(s):s.wood*.65;
    const air = raised(s)?1.2*343**2/(s.depth/1000):0;
    const feet = raised(s)?s.spring*1000/(s.pitch/1000)**2:0;
    const wall = raised(s)?(s.bridge?1.6e6:0)+(s.edge==='flush'?4e5:0):0;
    const K = raised(s)?feet+wall:32e6;
    const c = 2*(s.damping/100+(s.wool&&raised(s)?.045:0))*Math.sqrt(m*(K+air));
    const leak = s.bridge?0:(gap(s)*190+(s.edge==='lip'?20:0))*s.leak*80/s.depth;
    const pos=Math.sin(Math.PI*s.position/100);
    return {M,m,K,c,air,feet,wall,leak,pos,slabMass,ks:slabMass*W*W,cs:.085*slabMass*W,
      airHz:air?Math.sqrt(air/m)/tau:0};
  }
  // Dynamic stiffness of joint J = K + iωc + k_air iω/(λ + iω).
  // Relative slab velocity for the same harmonic force, compared with the bare slab.
  function response(p,f) {
    const w=tau*f, a=w*w, q=p.air/(p.leak**2+a);
    const x=p.K+q*a, y=w*(p.c+q*p.leak), u=p.ks-p.M*a, v=p.cs*w;
    const re=x*u-y*v, im=x*v+y*u;
    const dr=re-p.m*a*(u+x*p.pos**2),di=im-p.m*a*(v+y*p.pos**2);
    const magnitude=Math.hypot(dr,di);
    // Complex phasors for a unit load. Coordinates: top, modal slab, pressure, relative displacement.
    const divide=(r,j)=>[(r*dr+j*di)/magnitude**2,(j*dr-r*di)/magnitude**2];
    const slab=divide(p.pos*x,p.pos*y);
    // Reference is the structural slab without the bonded leveling mass.
    return {gain:Math.hypot(x,y)*Math.hypot(p.ks-p.slabMass*a,v)/magnitude,slab,
      top:p.m?divide(u+x*p.pos**2,v+y*p.pos**2):slab,
      relative:p.m?divide(u,v):[0,0],
      pressure:divide(q*(a*u-w*p.leak*v),q*(a*v+w*p.leak*u))};
  }
  const gain=(p,f)=>response(p,f).gain;
  function solve(s,source) {
    const p=coefficients(s);
    if(bare(s)) p.m=0;
    const curve=Array.from({length:241},(_,i)=>{
      const f=10*40**(i/240);
      return {f,db:20*Math.log10(gain(p,f))};
    });
    const peak=curve.reduce((a,b)=>a.db>b.db?a:b);
    // Integrate the floor/slab ODE and first-order cavity pressure relaxation.
    // 2x oversampling, semi-implicit Euler, exact relaxation for constant relative speed.
    const dt=.5/rate, relax=Math.exp(-p.leak*dt);
    const kdt=p.air*(p.leak?(1-relax)/p.leak:dt);
    const [,duration,impulse]=sources[source==='sweep'?'tire':source];
    const input=impulse*Math.PI/(2*duration);
    const signal={}, maxima={};
    for(const key of ['top','slab','pressure','speed','foot','wall']){
      signal[key]=new Float32Array(rate); maxima[key]=0;
    }
    let x=0,v=0,z=0,u=0,pressure=0,foot=0,wall=0;
    const pos=p.pos;
    for(let i=0;i<rate;i++){
      for(let j=0;j<2;j++){
        const t=(2*i+j)*dt;
        const force=t<duration?input*Math.sin(Math.PI*t/duration):0;
        const d=x-pos*z, r=v-pos*u;
        pressure=pressure*relax+kdt*r;
        foot=(p.K-p.wall)*d+p.c*r;
        wall=p.wall*d;
        const transfer=p.m?foot+pressure+wall:force;
        if(p.m)v+=(force-transfer)*dt/p.m;
        u+=(pos*transfer-p.ks*z-p.cs*u)*dt/p.M;
        z+=u*dt;
        if(p.m)x+=v*dt; else {x=pos*z;v=pos*u;}
      }
      signal.top[i]=x;signal.slab[i]=z;signal.pressure[i]=pressure;
      signal.speed[i]=u;signal.foot[i]=foot;signal.wall[i]=wall;
    }
    for(const key in signal)for(const value of signal[key])maxima[key]=Math.max(maxima[key],Math.abs(value));
    return {p,curve,peak,signal,maxima};
  }
  function measured(edge,source) {
    return edges[edge][source==='tire'?1:2];
  }
  return {rate,edges,sources,defaults,japan,leveling,panelMass,raised,gap,label,solve,gain,response,measured};
})();
