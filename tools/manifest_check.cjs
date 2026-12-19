// Validate the static routing table, 5-plane / 10-group Multi-Plane hierarchy & 41-role catalog.
// --docs refreshes docs/PAGE-FUNCTION-ROLE-MAP.md from runtime truth.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(path.resolve(__dirname,'..'));

// Giả lập môi trường trình duyệt tối thiểu để nạp cả roles.js và manifest.js
global.window = {};
global.document = {
  addEventListener() {},
  dispatchEvent() {},
  querySelectorAll() { return []; },
  getElementById() { return null; }
};
require('../js/roles.js');
require('../js/manifest.js');

const wiki = window.WIKI_MANIFEST;
const roleApi = window.WIKI_ROLES;
const pages = wiki.Pages;

// Kiểm chứng cấu trúc 5 Plane (Multi-Plane & Autonomous) & 10 Nhóm con
const validPlanes = ['external', 'security', 'data', 'observability', 'control'];
assert.ok(Array.isArray(wiki.MENU_DOMAINS) && wiki.MENU_DOMAINS.length === 5, 'MENU_DOMAINS must have 5 planes');
assert.equal(wiki.MENU_GROUPS.length, 10, 'MENU_GROUPS must have 10 groups');
for (const p of pages) {
  assert.ok(wiki.MENU_GROUPS.includes(p.menuGroup), `invalid menuGroup on ${p.code}: ${p.menuGroup}`);
  assert.ok(validPlanes.includes(p.domain), `invalid plane domain on ${p.code}: ${p.domain}`);
}

// Kiểm chứng hệ 41 Role (29 USER + 12 SYSTEM)
const roles = ['guest','member','expert','admin','director'];
assert.ok(roleApi && Array.isArray(roleApi.ROLE_CATALOG), 'missing WIKI_ROLES.ROLE_CATALOG');
assert.equal(roleApi.ROLE_CATALOG.length, 41, 'ROLE_CATALOG must contain 41 roles');
const userCatalog = roleApi.ROLE_CATALOG.filter(r => r.actorType === 'USER');
const sysCatalog = roleApi.ROLE_CATALOG.filter(r => r.actorType === 'SYSTEM');
assert.equal(userCatalog.length, 29, 'USER branch must contain 29 human roles');
assert.equal(sysCatalog.length, 12, 'SYSTEM branch must contain 12 machine/service roles');
for (const r of roleApi.ROLE_CATALOG) {
  assert.ok(roles.includes(r.baseTier), `invalid baseTier on persona ${r.id}: ${r.baseTier}`);
  assert.equal(r.selfApproveAllowed, false, `BR-06 violation on ${r.id}`);
}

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
  const sec1End = old.indexOf('## 1b.') !== -1 ? old.indexOf('## 1b.') : old.indexOf('## 2.');
  let header = old.slice(0, sec1End)
    .replace(/\(\d+ Trang\)/,'('+pages.length+' Trang)')
    .replace(/ & `publicAuth`/g, ' (Phân hệ Người dùng & Hệ thống mở)');
  for (const role of roles) {
    const row = header.split('\n').find(line=>line.startsWith('| `'+role+'`'));
    if (row) header = header.replace(row,row.replace(/\d+\/\d+/,stats[role].allowed+'/'+pages.length));
  }

  const roleLines = [
    '## 1b. Hệ 41 Vai trò chuẩn hóa 2 nhánh (`USER`: 29 · `SYSTEM`: 12)',
    '',
    '- **Nhóm role `USER` (29 vai trò con người · 6 phân nhóm):** Tuân thủ kiểm duyệt 4 mắt độc lập (BR-06) & khai báo xung đột lợi ích (COI).',
    '- **Nhóm role `SYSTEM` (12 vai trò máy/hệ thống · 3 phân nhóm):** Service Principal tự động hóa & AI; **cấm tự duyệt khoa học (BR-06)**.',
    ''
  ];
  for (const branch of roleApi.ACTOR_BRANCHES) {
    roleLines.push(`### ${branch.title} (${branch.roleCount} vai trò)`, '');
    roleLines.push('| Phân nhóm | Mã Persona (`id`) | Vai trò | Bậc nền (`baseTier`) | Phạm vi / Mô tả |');
    roleLines.push('|---|---|---|---|---|');
    for (const r of roleApi.ROLE_CATALOG.filter(x => x.actorType === branch.id)) {
      const scopeNote = r.serviceScope ? `\`${r.serviceScope}\` · ${r.description}` : r.description;
      roleLines.push(`| ${r.groupLabel} | \`${r.id}\` | **${r.label}** | \`${r.baseTier}\` | ${scopeNote} |`);
    }
    roleLines.push('');
  }
  roleLines.push('---', '');

  const lines = [
    '## 2. Danh mục '+pages.length+' trang theo 5 Plane (Multi-Plane & Autonomous) & 10 Nhóm',
    '',
    'Danh sách dưới đây lấy trực tiếp từ `WIKI_MANIFEST.MENU_DOMAINS` và `WIKI_MANIFEST.Pages`. Khi thử đổi quyền trong trình duyệt, hãy mở trang Sơ đồ Atlas (`P13`) hoặc Ma trận RBAC (`P36`) để xem quyền hiện tại.',
    ''
  ];
  for (const dom of wiki.MENU_DOMAINS) {
    const domPages = pages.filter(p => dom.groups.includes(p.menuGroup));
    lines.push(`### Plane ${dom.label} · ${domPages.length} trang (${dom.groups.length} nhóm)`, '');
    for (const group of dom.groups) {
      const items = pages.filter(p=>p.menuGroup===group).sort((a,b)=>a.order-b.order);
      lines.push(`#### ${group} · ${items.length} trang`, '',
        '| Mã | Route | Tiêu đề | Vai trò tối thiểu |','|---|---|---|---|');
      for (const p of items) lines.push('| `'+p.code+'` | `'+p.route+'` | '+p.title+' | `'+minRole(p)+'` |');
      lines.push('');
    }
  }
  fs.writeFileSync(out, header.trimEnd() + '\n\n' + roleLines.join('\n') + lines.join('\n') + '\n' + old.slice(old.indexOf('## 3.')));
}
console.log('PASS', pages.length, 'unique pages across', wiki.MENU_DOMAINS.length, 'planes /', wiki.MENU_GROUPS.length, 'groups + 41 roles (29 USER, 12 SYSTEM)');


