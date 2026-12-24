(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const algorithms = {quick:SortLab.quickSort, merge:SortLab.mergeSort};
  const names = {quick:'Quick Sort', merge:'Merge Sort'};
  let original = [], items = [], iterator = null, stats = {comparisons:0,writes:0};
  let timer = null, paused = false, queue = [], current = '', steps = 0;
  const featureNames = {score:'Genel puan', morphology:'Morfoloji', division:'Bölünme düzeni'};
  let activeSettings;
  function readSettings() {
    const settings={min:Number($('scoreMin').value),max:Number($('scoreMax').value),rate:Number($('duplicateRate').value),feature:$('sortFeature').value};
    if (['scoreMin','scoreMax','duplicateRate'].some(id=>$(id).value.trim()==='') || !Number.isInteger(settings.min) || !Number.isInteger(settings.max) || settings.min<0 || settings.max>100 || settings.min>settings.max || !Number.isInteger(settings.rate) || settings.rate<0 || settings.rate>100) {
      $('settingsError').textContent='Puanlar 0–100 arasında tam sayı olmalı; alt sınır üst sınırı geçmemeli. Tekrar oranını 0–100 arasında tam sayı girin.'; return null;
    }
    $('settingsError').textContent=''; return settings;
  }
  function makeData(n, order, settings) { return LabData.generate(n,order,settings); }
  function summary(data, settings) {
    const unique=new Set(data.map(x=>x.sortValue)).size;
    return featureNames[settings.feature]+' · '+settings.min+'–'+settings.max+' puan · Hedef tekrar %'+settings.rate+' · Gerçekleşen %'+((data.length-unique)*100/data.length).toLocaleString('tr-TR',{maximumFractionDigits:2})+' · '+unique+' farklı puan';
  }
  function draw(event) {
    const fragment = document.createDocumentFragment();
    items.forEach((item,i) => {
      const bar=document.createElement('div'); bar.className='bar';
      if (event && event.indices.includes(i)) bar.classList.add(event.type==='write'?'changed':'active');
      bar.style.setProperty('--score',item.sortValue); bar.title=item.id+' · Genel '+item.score+' · Morfoloji '+item.morphology+' · Bölünme '+item.division+' · Hücreler '+item.cells.join(' → ');
      if (items.length<=24) {
        const label=document.createElement('span'); label.textContent=item.id; bar.appendChild(label);
        const score=document.createElement('small'); score.textContent=featureNames[activeSettings.feature]+' '+item.sortValue; bar.appendChild(score);
        const detail=document.createElement('small'); detail.textContent=item.cells.join(' → ')+' hücre'; bar.appendChild(detail);
      }
      bar.setAttribute('aria-label',bar.title); fragment.appendChild(bar);
    });
    $('bars').replaceChildren(fragment);
    $('comparisons').textContent=stats.comparisons; $('writes').textContent=stats.writes; $('steps').textContent=steps;
  }
  function stopTimer() { if (timer !== null) clearTimeout(timer); timer=null; }
  function reset() {
    stopTimer(); iterator=null; queue=[]; paused=false; current=''; steps=0; $('both').dataset.running='';
    items=original.slice(); stats={comparisons:0,writes:0};
    $('mode').textContent='Başlangıç listesi'; $('status').textContent='Başlatmak için bir algoritma seçin.';
    $('pause').textContent='Duraklat'; draw();
  }
  function generate() { const settings=readSettings(); if(!settings)return; activeSettings=settings; original=makeData(Number($('count').value),$('order').value,settings); $('dataSummary').textContent=summary(original,settings); $('results').textContent='Ayarlar değişti. Yeni ölçüm başlatın.'; reset(); }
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
    const settings=readSettings(); if(!settings)return;
    const n=Number($('benchSize').value), data=makeData(n,$('order').value,settings), results={};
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
      $('results').innerHTML='<p>'+n.toLocaleString('tr-TR')+' sentetik kayıt · 5 ölçümün ortancası</p><p>'+summary(data,settings)+'</p><div class="report-grid">'+cards+'</div><div class="chart-grid">'+charts+'</div><div class="verdict"><strong>Ölçüm yorumu</strong><p>'+timeText+' '+countText+'</p><p>Sonuç listeleri '+(equal?'aynı':'farklı')+'. Süreler cihaz ve tarayıcıya göre değişebilir.</p></div>';
    },20);
  }
  $('benchmark').onclick=measure;
  for(const id of ['scoreMin','scoreMax','duplicateRate','sortFeature','count','order']) $(id).addEventListener('change',generate);
  generate();
})();
