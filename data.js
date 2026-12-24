(function(root){
  'use strict';
  function generate(n,order,settings,random=Math.random){
    const {min,max,rate,feature}=settings;
    if(!Number.isInteger(n)||n<1||!Number.isInteger(min)||!Number.isInteger(max)||min<0||max>100||min>max||!Number.isFinite(rate)||rate<0||rate>100||!['score','morphology','division'].includes(feature))throw new Error('Geçersiz veri ayarları');
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const distinct=Math.min(max-min+1,Math.max(1,n-Math.round(n*rate/100)));
    const pool=shuffle(Array.from({length:max-min+1},(_,i)=>min+i)).slice(0,distinct);
    const values=pool.slice();while(values.length<n)values.push(pool[Math.floor(random()*pool.length)]);
    const records=values.map((value,i)=>{
      const record={id:'E'+String(i+1).padStart(6,'0'),score:Math.floor(random()*101),morphology:Math.floor(random()*101),division:Math.floor(random()*101)};
      record[feature]=value;record.sortValue=value;
      // Illustrative trajectories, not a clinical score or health classifier.
      record.cells=record.division>=70?[2,4,8]:record.division>=40?[2,3,6]:[1,2,4];
      return record;
    });
    shuffle(records);
    if(order!=='random')records.sort((a,b)=>(order==='sorted'?b.sortValue-a.sortValue:a.sortValue-b.sortValue)||a.id.localeCompare(b.id,'en'));
    return records;
  }
  const api={generate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LabData=api;
})(typeof globalThis!=='undefined'?globalThis:this);
