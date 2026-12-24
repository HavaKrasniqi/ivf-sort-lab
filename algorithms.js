// The same implementations drive animation and benchmarks. Trace events are optional.
(function (root) {
  'use strict';
  function compare(a, b, stats) {
    stats.comparisons++;
    return (b.sortValue ?? b.score) - (a.sortValue ?? a.score) || a.id.localeCompare(b.id, 'en');
  }
  function* quickSort(a, stats, trace = false) {
    const stack = [[0, a.length - 1]];
    while (stack.length) {
      const [lo, hi] = stack.pop();
      if (lo >= hi) continue;
      const pivotIndex = Math.floor((lo + hi) / 2), pivot = a[pivotIndex];
      if (trace) yield {type:'pivot', indices:[pivotIndex], message:'Orta kayıt pivot seçildi.'};
      let left = lo, current = lo, right = hi;
      while (current <= right) {
        const result = compare(a[current], pivot, stats);
        if (trace) yield {type:'compare', indices:[current], message:'Kayıt pivot ile karşılaştırılıyor.'};
        if (result < 0) {
          if (left !== current) {
            [a[left], a[current]] = [a[current], a[left]]; stats.writes += 2;
            if (trace) yield {type:'write', indices:[left,current], message:'Kayıtlar yer değiştirdi.'};
          }
          left++; current++;
        } else if (result > 0) {
          if (current !== right) {
            [a[current], a[right]] = [a[right], a[current]]; stats.writes += 2;
            if (trace) yield {type:'write', indices:[current,right], message:'Kayıtlar yer değiştirdi.'};
          }
          right--;
        } else current++;
      }
      if (right + 1 < hi) stack.push([right + 1, hi]);
      if (lo < left - 1) stack.push([lo, left - 1]);
    }
    return a;
  }
  function* mergeSort(a, stats, trace = false) {
    const aux = new Array(a.length);
    function* sort(lo, hi) {
      if (hi - lo < 2) return;
      const mid = Math.floor((lo + hi) / 2);
      if (trace) yield {type:'pivot', indices:[lo,mid], message:'Liste iki parçaya bölünüyor.'};
      yield* sort(lo, mid); yield* sort(mid, hi);
      let i = lo, j = mid, k = lo;
      while (i < mid && j < hi) {
        const result = compare(a[i], a[j], stats);
        if (trace) yield {type:'compare', indices:[i,j], message:'İki parçanın sıradaki kayıtları karşılaştırılıyor.'};
        aux[k++] = result <= 0 ? a[i++] : a[j++];
      }
      while (i < mid) aux[k++] = a[i++];
      while (j < hi) aux[k++] = a[j++];
      for (k = lo; k < hi; k++) {
        a[k] = aux[k]; stats.writes++;
        if (trace) yield {type:'write', indices:[k], message:'Birleşen parça listeye yazılıyor.'};
      }
    }
    yield* sort(0, a.length); return a;
  }
  function run(sort, input) {
    const data = input.slice(), stats = {comparisons:0, writes:0};
    const iterator = sort(data, stats, false);
    let next; do { next = iterator.next(); } while (!next.done);
    return {data, stats};
  }
  const api = {quickSort, mergeSort, run};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SortLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
