// Domestic scenarios. Heat and moisture balances are per square metre of floor.
const HomeFloor=(()=>{
  const climate={room:26,rh:88,initial:55,cold:17,ach:.8,release:0,water:0,depth:80};
  const feet={pitch:450,spring:140,load:65,position:50,removeAt:0,creep:[15,15,15,15,15],
    heights:[0,0,0,0,0],stiffness:[100,100,100,100,100]};
  const sat=T=>6.112*Math.exp(17.67*T/(T+243.5)); // hPa
  function dew(p){
    const r=Math.log(p/6.112);return 243.5*r/(17.67-r);
  }
  function moisture(s){
    const volume=s.depth/1000,dt=1/60;
    // Well-mixed cavity at room temperature. Condensate / initial liquid may re-evaporate.
    const massFactor=216.7*volume/(273.15+s.room);
    const intake=s.rh/100*sat(s.room)*massFactor;
    const exchange=1-Math.exp(-s.ach*dt);
    const timeConstant=2400*880*s.rc/1000/(6*3600); // lumped heat transfer 6 W/(m² K)
    let vapor=s.initial/100*sat(s.room)*massFactor,water=s.water;
    let hours=0,condensed=0,first=null;
    const series=[];
    for(let i=0;i<=48*60;i++){
      const time=i*dt,temp=s.room+(s.cold-s.room)*Math.exp(-time/timeConstant);
      const cap=Math.min(sat(temp),sat(s.room))*massFactor;
      if(i)vapor+=(intake-vapor)*exchange+s.release*dt;
      const potential=dew(vapor/massFactor);
      // Surface exchange approaches saturation with a finite time constant.
      const flux=i?Math.max(-water,(vapor-cap)*(1-Math.exp(-6*dt)),vapor-sat(s.room)*massFactor):0;
      if(flux>1e-6){condensed+=flux;if(first===null)first=time;}
      water+=flux;vapor-=flux;
      if(water>.001&&i)hours+=dt;
      if(i%5===0)series.push({time,temp,rh:100*vapor/(sat(s.room)*massFactor),
        dew:dew(vapor/massFactor),wet:potential>=temp,water,hours,condensed,first});
    }
    return {series,peak:Math.max(...series.map(x=>x.water)),first};
  }
  // Rigid five-station strip with translation and rotation. Solve every contact set,
  // retaining the one satisfying equilibrium and non-negative spring compression.
  function support(s,loadFraction=1){
    const xs=[-2,-1,0,1,2],h=s.heights,k=s.stiffness.map(v=>v*s.spring/100);
    const self=Taiko.panelMass(s)*9.81*(s.pitch/1000)**2;
    const live=s.load*9.81*loadFraction;
    const weight=self*5+live,moment=live*(s.position-50)/20.4;
    for(let mask=31;mask>0;mask--){
      let a=0,b=0,d=0,r=weight,q=moment;
      xs.forEach((x,i)=>{
        if(!(mask&(1<<i)))return;
        a+=k[i];b+=x*k[i];d+=x*x*k[i];r-=k[i]*h[i];q-=k[i]*x*h[i];
      });
      const det=a*d-b*b;if(det<1e-6)continue;
      const mid=(r*d-q*b)/det,tilt=(q*a-r*b)/det;
      const compression=xs.map((x,i)=>mid+tilt*x+h[i]);
      if(compression.some((v,i)=>(mask&(1<<i))?v< -1e-7:v>1e-7))continue;
      const forces=compression.map((v,i)=>Math.max(0,v)*k[i]);
      const cv=100*Math.sqrt(forces.reduce((z,n)=>z+(n*5/weight-1)**2,0)/5);
      const active=forces.filter(v=>v>1e-5).length;
      const effective=k.reduce((z,v,i)=>z+(forces[i]>1e-5?v:0),0)/5;
      return {forces,compression,cv,active,mid,tilt,weight,effective,spread:Math.max(...h)-Math.min(...h)};
    }
    throw Error('未找到支撑平衡位置');
  }
  // A generalized Kelvin chain for each pad. Retardation times and compliance
  // weights are illustrative, not fitted to any specific flooring product.
  // Under constant force, creep[i] is extra strain at 10 years in % of
  // immediate elastic strain. Internal strains persist through load changes.
  function history(s){
    const tau=[.04,.5,5,30],dt=.02;
    const norm=tau.reduce((sum,a)=>sum+1-Math.exp(-10/a),0);
    const step=tau.map(a=>1-Math.exp(-dt/a));
    const delayed=s.heights.map(()=>tau.map(()=>0));
    const series=[];
    for(let n=0;n<=1000;n++){
      const year=n*dt,unloaded=s.removeAt>0&&n>=s.removeAt*50;
      const settlement=delayed.map(modes=>modes.reduce((a,b)=>a+b,0));
      const heights=s.heights.map((v,j)=>v-settlement[j]);
      const r=support({...s,heights},unloaded?0:1);
      series.push({...r,year,settlement,unloaded});
      delayed.forEach((modes,j)=>{
        const target=Math.max(0,r.compression[j])*s.creep[j]/(100*norm);
        for(let k=0;k<tau.length;k++)modes[k]+=(target-modes[k])*step[k];
      });
    }
    return {series,peak:Math.max(...series.map(p=>p.cv))};
  }
  function band(speed){
    // Goertzel energy, 1 s record, integer bins within the 63 Hz octave.
    let sum=0;
    for(let f=45;f<=89;f++){
      const w=2*Math.cos(2*Math.PI*f/Taiko.rate);let a=0,b=0;
      for(let i=0;i<speed.length;i++){
        const v=speed[i]+w*a-b;b=a;a=v;
      }
      sum+=a*a+b*b-w*a*b;
    }
    return sum;
  }
  function referenceFloor(s){
    return {...Taiko.defaults,edge:'direct',rc:s.rc,position:s.position};
  }
  function solve(s,source,japaneseTest=false){
    const model=Taiko.solve(s,source);
    // Match the excitation, impact position and structural slab. Only the
    // published Japanese test uses the bare RC slab as reference.
    const reference=Taiko.solve(japaneseTest?{...s,edge:'bare'}:referenceFloor(s),source);
    model.change=10*Math.log10(band(model.signal.speed)/band(reference.signal.speed));
    model.relativeAt=f=>20*Math.log10(Taiko.gain(model.p,f)/Taiko.gain(reference.p,f));
    model.curve=model.curve.map(({f})=>({f,db:model.relativeAt(f)}));
    model.peak=model.curve.reduce((a,b)=>a.db>=b.db?a:b);
    return model;
  }
  return {climate,feet,moisture,support,history,referenceFloor,solve};
})();
