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
      bar.style.setProperty('--score',item.score); bar.title=item.id+' · '+item.score;
      if (items.length<=24) {
        const label=document.createElement('span'); label.textContent=item.id; bar.appendChild(label);
        const score=document.createElement('small'); score.textContent='Puan '+item.score; bar.appendChild(score);
      }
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
      else { paused=false; $('pause').textContent='Duraklat'; if (current==='merge' && $('both').dataset.running==='yes') { $('both').dataset.running=''; measure(); } }
      return;
    }
    steps++; $('status').textContent=next.value.message; draw(next.value);
  }
  function start(keys) { stopTimer(); queue=keys.slice(1); paused=false; $('both').dataset.running=keys.length===2?'yes':''; $('pause').textContent='Duraklat'; begin(keys[0]); }
  $('generate').onclick=generate; $('reset').onclick=reset;
  $('quick').onclick=()=>start(['quick']); $('merge').onclick=()=>start(['merge']); $('both').onclick=()=>start(['quick','merge']);
  $('pause').onclick=()=>{ if(!iterator) return; paused=!paused; stopTimer(); $('pause').textContent=paused?'Devam et':'Duraklat'; if(!paused) schedule(); };
  $('step').onclick=()=>{ if(!iterator) return; paused=true; stopTimer(); $('pause').textContent='Devam et'; advance(); };
  function chart(title, unit, values) {
    const max=Math.max(...values,0.000001);
    const format=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:unit==='ms'?3:0});
    const ticks=Array.from({length:5},(_,i)=>'<span style="left:'+(i*25)+'%">'+format(max*i/4)+'</span>').join('');
    const bars=values.map((v,i)=>'<div class="chart-row"><span>'+names[i===0?'quick':'merge']+'</span><div class="chart-plot"><div class="chart-bar '+(i===0?'quick-bar':'merge-bar')+'" style="width:'+(100*v/max)+'%"></div></div><strong>'+format(v)+' '+unit+'</strong></div>').join('');
    return '<figure class="report-chart" aria-label="'+title+' grafiği"><figcaption>'+title+' <small>('+unit+')</small></figcaption>'+bars+'<div class="chart-axis">'+ticks+'</div></figure>';
  }
  function measure() {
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
      const fastest=results.quick.ms<results.merge.ms?'quick':'merge';
      const fewest=results.quick.stats.comparisons<results.merge.stats.comparisons?'quick':results.quick.stats.comparisons>results.merge.stats.comparisons?'merge':null;
      const cards=['quick','merge'].map(k=>'<article class="report-card"><h3>'+names[k]+'</h3><div class="time">'+results[k].ms.toFixed(3)+' ms</div><div class="track"><div class="fill" style="width:'+(100*results[k].ms/max)+'%"></div></div><p>Karşılaştırma · '+results[k].stats.comparisons.toLocaleString('tr-TR')+'</p><p>Ana listeye yazma · '+results[k].stats.writes.toLocaleString('tr-TR')+'</p></article>').join('');
      const timeText=results.quick.ms===results.merge.ms?'Ölçülen süreler eşit.':names[fastest]+' bu ölçümde '+Math.abs(results.quick.ms-results.merge.ms).toFixed(3)+' ms daha kısa sürdü.';
      const countText=fewest?names[fewest]+' daha az karşılaştırma yaptı.':'İki algoritma eşit sayıda karşılaştırma yaptı.';
      const charts=chart('Çalışma süresi','ms',[results.quick.ms,results.merge.ms])+chart('Karşılaştırma sayısı','adet',[results.quick.stats.comparisons,results.merge.stats.comparisons]);
      $('results').innerHTML='<p>'+n.toLocaleString('tr-TR')+' sentetik kayıt · 5 ölçümün ortancası</p><div class="report-grid">'+cards+'</div><div class="chart-grid">'+charts+'</div><div class="verdict"><strong>Ölçüm yorumu</strong><p>'+timeText+' '+countText+'</p><p>Sonuç listeleri '+(equal?'aynı':'farklı')+'. Süreler cihaz ve tarayıcıya göre değişebilir.</p></div>';
    },20);
  }
  $('benchmark').onclick=measure;
  generate();
})();
