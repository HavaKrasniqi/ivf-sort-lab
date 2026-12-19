(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const algorithms = {quick:SortLab.quickSort, merge:SortLab.mergeSort};
  const names = {quick:'Quick Sort', merge:'Merge Sort'};
  let original = [], items = [], iterator = null, stats = {comparisons:0,writes:0};
  let timer = null, paused = false, queue = [], current = '', steps = 0;
  function makeData(n, order) {
    const a = Array.from({length:n}, (_, i) => ({id:'E'+String(i+1).padStart(6,'0'), score:40+Math.floor(Math.random()*61)}));
    for (let i=n-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    if (order !== 'random') a.sort((x,y) => (order==='sorted' ? y.score-x.score : x.score-y.score) || x.id.localeCompare(y.id,'en'));
    return a;
  }
  function draw(event) {
    const fragment = document.createDocumentFragment();
    items.forEach((item,i) => {
      const bar=document.createElement('div'); bar.className='bar';
      if (event && event.indices.includes(i)) bar.classList.add(event.type==='write'?'changed':'active');
      bar.style.height=item.score+'%'; bar.title=item.id+' · '+item.score;
      bar.textContent=items.length<=24 ? item.score : '';
      bar.setAttribute('aria-label',item.id+' puan '+item.score); fragment.appendChild(bar);
    });
    $('bars').replaceChildren(fragment);
    $('comparisons').textContent=stats.comparisons; $('writes').textContent=stats.writes; $('steps').textContent=steps;
  }
  function stopTimer() { if (timer !== null) clearTimeout(timer); timer=null; }
  function reset() {
    stopTimer(); iterator=null; queue=[]; paused=false; current=''; steps=0;
    items=original.slice(); stats={comparisons:0,writes:0};
    $('mode').textContent='Başlangıç listesi'; $('status').textContent='Başlatmak için bir algoritma seçin.';
    $('pause').textContent='Duraklat'; draw();
  }
  function generate() { original=makeData(Number($('count').value),$('order').value); reset(); }
  function begin(key) {
    stopTimer(); current=key; items=original.slice(); stats={comparisons:0,writes:0}; steps=0;
    iterator=algorithms[key](items,stats,true); $('mode').textContent=names[key]+' çalışıyor';
    $('status').textContent='Sıralama başladı.'; draw();
    if (!paused) schedule();
  }
  function schedule() { stopTimer(); if (iterator && !paused) timer=setTimeout(() => { advance(); schedule(); },Number($('speed').value)); }
  function advance() {
    if (!iterator) return;
    const next=iterator.next();
    if (next.done) {
      iterator=null; draw(); $('mode').textContent=names[current]+' tamamlandı'; $('status').textContent='Liste sıralandı.';
      if (queue.length) begin(queue.shift());
      else { paused=false; $('pause').textContent='Duraklat'; }
      return;
    }
    steps++; $('status').textContent=next.value.message; draw(next.value);
  }
  function start(keys) { stopTimer(); queue=keys.slice(1); paused=false; $('pause').textContent='Duraklat'; begin(keys[0]); }
  $('generate').onclick=generate; $('reset').onclick=reset;
  $('quick').onclick=()=>start(['quick']); $('merge').onclick=()=>start(['merge']); $('both').onclick=()=>start(['quick','merge']);
  $('pause').onclick=()=>{ if(!iterator) return; paused=!paused; stopTimer(); $('pause').textContent=paused?'Devam et':'Duraklat'; if(!paused) schedule(); };
  $('step').onclick=()=>{ if(!iterator) return; paused=true; stopTimer(); $('pause').textContent='Devam et'; advance(); };
  $('benchmark').onclick=()=>{
    const n=Number($('benchSize').value), data=makeData(n,$('order').value), results={};
    $('results').textContent='Ölçülüyor…';
    setTimeout(()=>{
      for(const key of ['quick','merge']) {
        SortLab.run(algorithms[key],data);
        const times=[]; let result;
        for(let i=0;i<5;i++) { const start=performance.now(); result=SortLab.run(algorithms[key],data); times.push(performance.now()-start); }
        times.sort((a,b)=>a-b); results[key]={ms:times[2], stats:result.stats, data:result.data};
      }
      const equal=results.quick.data.every((v,i)=>v.id===results.merge.data[i].id);
      const max=Math.max(results.quick.ms,results.merge.ms,0.001);
      $('results').innerHTML='<table><thead><tr><th>Algoritma</th><th>Ortanca süre</th><th>Karşılaştırma</th><th>Yazma</th></tr></thead><tbody>'+['quick','merge'].map(k=>'<tr><td>'+names[k]+'</td><td>'+results[k].ms.toFixed(3)+' ms<div class="track"><div class="fill" style="width:'+(100*results[k].ms/max)+'%"></div></div></td><td>'+results[k].stats.comparisons+'</td><td>'+results[k].stats.writes+'</td></tr>').join('')+'</tbody></table><p>Sonuç listeleri '+(equal?'aynı':'farklı')+'. Süre, beş çalıştırmanın ortancasıdır.</p>';
    },20);
  };
  generate();
})();
