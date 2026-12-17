// Bộ chuyển role DEMO — chỉ xem trước quyền hiển thị, KHÔNG phải auth thật.
// Tên role chính thức: tài liệu gốc chỉ nêu Viewer/Admin + 8 role đề xuất (KB-099);
// các mức guest/contributor/reviewer là mức demo suy ra từ quy trình duyệt 4 mắt.
(function(){
  var levels = {guest:0, viewer:1, contributor:2, reviewer:3, admin:4};
  var labels = {guest:'Khách (Guest)', viewer:'Viewer', contributor:'Người đóng góp (demo)',
    reviewer:'Kiểm duyệt (demo)', admin:'Admin'};
  var current = localStorage.getItem('wiki-demo-role') || 'guest';
  if(!(current in levels)) current = 'guest';
  function apply(){
    document.querySelectorAll('[data-role-min]').forEach(function(el){
      el.hidden = levels[current] < (levels[el.dataset.roleMin] || 0);
    });
    var sel = document.getElementById('role-switcher');
    if(sel) sel.value = current;
    var note = document.getElementById('role-note');
    if(note) note.textContent = 'Đang xem với role demo: ' + labels[current];
  }
  var box = document.createElement('div');
  box.className = 'no-print';
  box.setAttribute('style','position:fixed;right:14px;bottom:14px;z-index:80;background:var(--surface);'+
    'border:1px solid var(--border);border-radius:16px;padding:10px 14px;box-shadow:var(--shadow);max-width:min(92vw,320px);color:var(--ink)');
  box.innerHTML = '<details><summary style="font-weight:700;cursor:pointer">⚙ Role demo</summary><label for="role-switcher" class="small muted">Xem trước quyền hiển thị</label>' +
    '<select id="role-switcher" style="font:inherit;width:100%;padding:8px;border-radius:10px;border:1px solid var(--border)">' +
    Object.keys(labels).map(function(k){return '<option value="'+k+'">'+labels[k]+'</option>';}).join('') +
    '</select><p id="role-note" class="small muted" style="margin:6px 0 0"></p>' +
    '<p class="small muted" style="margin:2px 0 0">Chỉ xem trước hiển thị — không phải đăng nhập thật.</p></details>';
  document.addEventListener('DOMContentLoaded', function(){
    document.body.appendChild(box); apply();
    document.getElementById('role-switcher').addEventListener('change', function(e){
      current = e.target.value; localStorage.setItem('wiki-demo-role', current); apply();
    });
  });
})();
