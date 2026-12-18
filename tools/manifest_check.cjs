// Validate the static routing table. --docs refreshes the role map after adding pages.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(path.resolve(__dirname,'..'));
global.window = {};
require('../js/manifest.js');
const wiki = window.WIKI_MANIFEST;
const pages = wiki.Pages;
const routes = new Set(['index.html', ...fs.readdirSync('pages').filter(f=>f.endsWith('.html')).map(f=>'pages/'+f)]);
assert.equal(new Set(pages.map(p=>p.code)).size, pages.length, 'duplicate code');
assert.equal(new Set(pages.map(p=>p.route)).size, pages.length, 'duplicate route');
// Các trang trùng đã gộp thành redirect tương thích (không tạo mục menu hay quyền trùng lặp).
const redirects = wiki.Redirects || [];
assert.ok(redirects.length >= 1, 'missing redirects registry');
for (const rd of redirects) {
  assert.ok(routes.delete(rd.route), 'redirect file missing on disk: ' + rd.route);
  assert.equal(wiki.getPage(rd.code).code, rd.targetCode, 'redirect code alias: ' + rd.code);
  assert.equal(wiki.getPage(rd.route).code, rd.targetCode, 'redirect route alias: ' + rd.route);
}
assert.deepEqual(new Set(pages.map(p=>p.route)), routes);
const roles = ['guest','member','expert','admin','director'];
const stats = wiki.getStatsByRole();
const minRole = p => roles.find(role=>wiki.isPageAllowed(role,p.code));
for (const p of pages) {
  assert.ok(minRole(p), p.code);
  assert.equal(wiki.getPage(p.route).code,p.code);
  const file = fs.readFileSync(p.route,'utf8');
  for (const [,src] of file.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
    if (!/^https?:/.test(src)) assert.ok(fs.existsSync(path.join(path.dirname(p.route),src.split('?')[0])),src);
  }
}
for (let i=96;i<=119;i++) {
  const level = [99,101].includes(i) ? 'member' : [114,115].includes(i) ? 'expert' : i>=117 ? 'admin' : 'guest';
  const page = wiki.getPage('P'+i);
  for (const role of roles) assert.equal(wiki.isPageAllowed(role,page.code), roles.indexOf(role)>=roles.indexOf(level),role+' '+page.code);
}
if (process.argv.includes('--docs')) {
  const out = 'docs/PAGE-FUNCTION-ROLE-MAP.md';
  const old = fs.readFileSync(out,'utf8').replace(/\r\n/g,'\n');
  const groups = [...wiki.MENU_GROUPS, 'publicAuth'];
  let header = old.slice(0,old.indexOf('## 2.')).replace(/\(\d+ Trang\)/,'('+pages.length+' Trang)');
  for (const role of roles) {
    const row = header.split('\n').find(line=>line.startsWith('| `'+role+'`'));
    header = header.replace(row,row.replace(/\d+\/\d+/,stats[role].allowed+'/'+pages.length));
  }
  const lines = ['## 2. Danh mục '+pages.length+' trang','', 'Danh sách dưới đây lấy từ cấu hình mặc định. Khi thử đổi quyền trong trình duyệt, hãy xem sơ đồ trang để biết quyền hiện tại.', ''];
  for (const group of groups) {
    const items = pages.filter(p=>p.menuGroup===group).sort((a,b)=>a.order-b.order);
    lines.push('### '+(group==='publicAuth'?'Xác thực và trạng thái hệ thống':group)+' · '+items.length+' trang','',
      '| Mã | Route | Tiêu đề | Vai trò tối thiểu |','|---|---|---|---|');
    for (const p of items) lines.push('| `'+p.code+'` | `'+p.route+'` | '+p.title+' | `'+minRole(p)+'` |');
    lines.push('');
  }
  fs.writeFileSync(out,header+lines.join('\n')+'\n'+old.slice(old.indexOf('## 3.')));
}
console.log('PASS',pages.length,'unique pages, routes, local scripts and role defaults');

