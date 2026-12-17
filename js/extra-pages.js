(function(){
  var q=document.querySelector('[data-extra-search]');
  var cards=[].slice.call(document.querySelectorAll('[data-searchable]'));
  var count=document.querySelector('[data-result-count]');
  function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')}
  function filter(){
    var needle=q?fold(q.value):'';var visible=0;
    cards.forEach(function(card){var show=!needle||fold(card.textContent).indexOf(needle)>-1;card.hidden=!show;if(show)visible++;});
    if(count)count.textContent=visible+' mục đang hiển thị';
    var empty=document.querySelector('[data-empty-state]');if(empty)empty.hidden=visible!==0;
  }
  if(q)q.addEventListener('input',filter);filter();
  document.querySelectorAll('[data-view]').forEach(function(btn){
    btn.addEventListener('click',function(){
      document.querySelectorAll('[data-view]').forEach(function(b){b.setAttribute('aria-pressed','false')});
      btn.setAttribute('aria-pressed','true');
      var grid=document.querySelector('[data-card-grid]');
      if(grid)grid.classList.toggle('list',btn.dataset.view==='list');
      var table=document.querySelector('[data-table-view]');
      if(table)table.hidden=btn.dataset.view!=='table';
      if(grid)grid.hidden=btn.dataset.view==='table';
    });
  });
  document.querySelectorAll('[data-demo-action]').forEach(function(btn){
    btn.addEventListener('click',function(){
      btn.textContent='Đã ghi nhận trong bản demo';
      btn.setAttribute('aria-live','polite');
    });
  });
})();
