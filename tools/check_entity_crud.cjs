'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const rootDir = path.join(__dirname, '..');
const storage = new Map();
const listeners = {};
const sandbox = {
  console,
  setTimeout,
  clearTimeout,
  CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
  localStorage: {
    getItem: (key) => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  },
  sessionStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
  },
  document: {
    documentElement: { dataset: {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} } },
    body: { classList: { add() {}, remove() {}, toggle() {} }, appendChild() {} },
    createElement: () => ({ dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {} }),
    createElementNS: () => ({ dataset: {}, style: {}, setAttribute() {}, appendChild() {} }),
    createTextNode: (text) => ({ textContent: text }),
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    addEventListener() {},
    dispatchEvent() {}
  },
  location: { pathname: '/index.html', href: 'http://localhost/index.html', hash: '', search: '' },
  navigator: { userAgent: 'node-test' },
  addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
  removeEventListener() {},
  dispatchEvent() { return true; }
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of ['js/data.js', 'js/roles.js', 'js/wiki-store.js', 'js/manifest.js']) {
  vm.runInContext(fs.readFileSync(path.join(rootDir, file), 'utf8'), sandbox, { filename: file });
}
const store = sandbox.WIKI_STORE;
const roles = sandbox.WIKI_ROLES;
assert(store && roles, 'store/roles loaded');
function as(persona) { roles.setPersona(persona); }
function ok(result, label) {
  assert(result && result.ok, `${label}: ${JSON.stringify(result)}`);
  return result;
}
function denied(result, label) {
  assert(result && !result.ok, `${label} should be denied: ${JSON.stringify(result)}`);
  return result;
}

// Guest: read public only, cannot create.
as('guest');
assert(store.listEntities('species', { limit: 5 }).data.length > 0, 'guest lists public species');
denied(store.createEntity('species', { name: 'Loài khách', latin: 'Guestus fictus' }), 'guest create');

// Member creates, edits own proposal, archives and restores it.
as('member');
const created = ok(store.createEntity('species', {
  name: 'Bọ kiểm thử đồng bằng', latin: 'Testus mekongensis', family: 'Testidae',
  order: 'Coleoptera', provinces: ['Cần Thơ'], habitat: 'Ruộng lúa', desc: 'Bản ghi kiểm thử.'
}), 'member create species');
const speciesId = created.entity.id;
assert.strictEqual(created.entity.status, 'ChoDuyet1');
ok(store.updateEntity('species', speciesId, {
  name: 'Bọ kiểm thử đồng bằng', latin: 'Testus mekongensis', provinces: ['Cần Thơ'],
  desc: 'Đã bổ sung mô tả.'
}), 'member update own species');
denied(store.transitionEntity('species', speciesId, 'DaDuyet'), 'member cannot jump to published');
ok(store.archiveEntity('species', speciesId), 'member archive own species');
assert.strictEqual(store.getEntity('species', speciesId).data.status, 'Archived');
ok(store.restoreEntity('species', speciesId), 'member restore species');
assert.strictEqual(store.getEntity('species', speciesId).data.status, 'ChoDuyetLai');
ok(store.transitionEntity('species', speciesId, 'ChoDuyet1'), 'member resubmit species');

// Expert reviews in scope; director completes four-eyes publication.
as('director');
ok(store.updateAccount('U-REP-206', { regionScope: 'Cần Thơ', taxonScope: 'Côn trùng' }), 'assign expert ABAC scope');
as('entomologist');
ok(store.transitionEntity('species', speciesId, 'ChoDuyet2'), 'expert first review');
as('director');
ok(store.transitionEntity('species', speciesId, 'DaDuyet'), 'director second review');
assert.strictEqual(store.getEntity('species', speciesId).data.status, 'DaDuyet');
assert(store.entityHistory('species', speciesId).data.length > 0, 'species history exists');

// ABAC: expert cannot review a proposal outside assigned region/taxon scope.
as('member');
const outScope = ok(store.createEntity('species', {
  name: 'Cá kiểm thử ngoài vùng', latin: 'Outscopeus fictus', group: 'animal',
  provinces: ['Cà Mau'], habitat: 'Ven biển'
}), 'member create out-of-scope proposal');
as('entomologist');
denied(store.transitionEntity('species', outScope.entity.id, 'ChoDuyet2'), 'expert ABAC out of scope');
as('director');
ok(store.updateAccount('U-REP-206', { regionScope: 'Toàn ĐBSCL (13 tỉnh)', taxonScope: 'Theo phân nhóm chuyên môn' }), 'restore expert scope');

// Member observation/media/taxon archive + restore.
as('member');
const species = store.listEntities('species', { limit: 1 }).data[0];
const obs = ok(store.createEntity('observations', {
  speciesId: species.id, speciesName: species.name, latin: species.latin,
  province: 'Cần Thơ', lat: 10.03, lng: 105.78, notes: 'Quan sát kiểm thử.'
}), 'member create observation');
const obsId = (obs.observation || obs.entity || obs.data).id;
ok(store.archiveEntity('observations', obsId), 'archive observation');
ok(store.restoreEntity('observations', obsId), 'restore observation');

const media = ok(store.createEntity('media', {
  title: 'Ảnh kiểm thử', speciesId: species.id, speciesName: species.name,
  url: 'assets/logo-mark.png', license: 'CC BY 4.0'
}), 'member create media');
const mediaId = (media.media || media.entity || media.data).id;
ok(store.archiveEntity('media', mediaId), 'archive media');
ok(store.restoreEntity('media', mediaId), 'restore media');

const taxon = ok(store.createEntity('taxa', {
  synonymName: 'Testus antiquus', acceptedName: 'Testus mekongensis',
  speciesId: speciesId, speciesName: 'Bọ kiểm thử đồng bằng', source: 'Kiểm thử nội bộ'
}), 'member create taxon synonym');
const taxonId = (taxon.synonym || taxon.entity || taxon.data).id;
ok(store.archiveEntity('taxa', taxonId), 'archive taxon');
ok(store.restoreEntity('taxa', taxonId), 'restore taxon');

// Director manages datasets, accounts and API keys.
as('director');
const dataset = ok(store.createEntity('datasets', {
  version: '2099.1-test', summary: 'Bộ dữ liệu kiểm thử.', license: 'CC BY 4.0'
}), 'director create dataset');
const datasetId = (dataset.release || dataset.entity || dataset.data).id;
ok(store.archiveEntity('datasets', datasetId), 'archive dataset');
ok(store.restoreEntity('datasets', datasetId), 'restore dataset');

const account = ok(store.createEntity('accounts', {
  fullName: 'Người kiểm thử', email: 'kiem-thu@example.invalid', personaId: 'member',
  station: 'Cần Thơ', regionScope: 'Cần Thơ', taxonScope: 'Côn trùng'
}), 'director create account');
const accountId = (account.account || account.entity || account.data).userId;
ok(store.archiveEntity('accounts', accountId), 'soft-delete account');
ok(store.restoreEntity('accounts', accountId), 'restore account');

const keyResult = ok(store.createEntity('api-keys', {
  deviceName: 'Ứng dụng kiểm thử', scope: 'metadata:read metadata:write', rateLimit: 60
}), 'director create api key');
const keyItem = keyResult.keyItem || keyResult.entity || keyResult.data;
assert(keyResult.plaintextOnce, 'api key plaintext returned once');
const writeKey = keyResult.plaintextOnce;

// Simulated API contract: auth, scope, pagination, idempotency, version conflict.
let api = store.simulateApiRequest({ method: 'GET', path: '/api/v1/species', headers: {} });
assert.strictEqual(api.status, 401, 'api requires key');
api = store.simulateApiRequest({
  method: 'GET', path: '/api/v1/species', query: { limit: 2, cursor: 0 },
  headers: { 'x-api-key': 'kb_live_demo_readonly' }
});
assert.strictEqual(api.status, 200);
assert.strictEqual(api.data.length, 2);
assert(api.pagination.hasMore, 'api pagination has next cursor');
api = store.simulateApiRequest({
  method: 'POST', path: '/api/v1/species',
  body: { name: 'Loài qua API', latin: 'Apius fictus', provinces: ['Cần Thơ'] },
  headers: { 'x-api-key': 'kb_live_demo_readonly' }
});
assert.strictEqual(api.status, 403, 'read-only key cannot write');
const idemHeaders = { 'x-api-key': writeKey, 'idempotency-key': 'entity-test-1' };
api = store.simulateApiRequest({
  method: 'POST', path: '/api/v1/species',
  body: { name: 'Loài qua API', latin: 'Apius fictus', provinces: ['Cần Thơ'] },
  headers: idemHeaders
});
assert.strictEqual(api.status, 201, JSON.stringify(api));
const apiSpeciesId = api.data.id;
api = store.simulateApiRequest({
  method: 'POST', path: '/api/v1/species',
  body: { name: 'Loài qua API', latin: 'Apius fictus', provinces: ['Cần Thơ'] },
  headers: idemHeaders
});
assert(api.idempotentReplay, 'api idempotency replay');
api = store.simulateApiRequest({
  method: 'PATCH', path: `/api/v1/species/${apiSpeciesId}`,
  body: { name: 'Loài qua API', latin: 'Apius fictus', version: 999 },
  headers: { 'x-api-key': writeKey }
});
assert.strictEqual(api.status, 409, 'api version conflict');

// Automated system role may propose but never review science.
as('sys_ai_vision');
assert.strictEqual(store.authorizeEntity('review', 'species', { status: 'ChoDuyet1', submittedBy: 'someone-else' }).ok, false);

console.log('Entity CRUD/API/RBAC checks passed');
