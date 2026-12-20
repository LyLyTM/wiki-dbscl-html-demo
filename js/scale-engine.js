// Động cơ Chuẩn hóa Quốc tế & Mở rộng Quy mô Hàng triệu Thực thể cho Biosphere Wiki ĐBSCL
// Xuất global: window.WIKI_SCALE (DarwinCore, SpatialGrid, SearchIndex, VirtualGrid, TaxonGraph, Telemetry)
// Thuần Vanilla JS, 0 phụ thuộc bên ngoài, chạy trực tiếp qua <script>.
(function (root) {
  'use strict';

  var GRID_STEP_DEG = 0.045; // ~5x5 km tại vĩ độ 8°-11°N ĐBSCL
  var DEFAULT_DBSCL_LAT = 10.00;
  var DEFAULT_DBSCL_LNG = 105.50;
  var DEFAULT_UNCERTAINTY_M = 5000;

  function toFiniteNumber(val) {
    if (val === null || val === undefined || val === '' || typeof val === 'boolean') {
      return NaN;
    }
    var n = Number(val);
    return Number.isFinite(n) ? n : NaN;
  }

  function normalizeRoleTier(role) {
    if (root.WIKI_ROLES && typeof root.WIKI_ROLES.normalizeRole === 'function') {
      return root.WIKI_ROLES.normalizeRole(role);
    }
    var r = String(role || 'guest').trim().toLowerCase();
    if (r === 'viewer' || r === 'contributor') return 'member';
    if (r === 'reviewer') return 'expert';
    if (r === 'superadmin') return 'director';
    if (r === 'guest' || r === 'member' || r === 'expert' || r === 'admin' || r === 'director') {
      return r;
    }
    return 'guest';
  }

  function isSystemActorRole(role) {
    var raw = String(role || '').trim().toLowerCase();
    if (raw.indexOf('sys_') === 0) return true;
    if (root.WIKI_ROLES && Array.isArray(root.WIKI_ROLES.ROLE_CATALOG)) {
      for (var i = 0; i < root.WIKI_ROLES.ROLE_CATALOG.length; i++) {
        var item = root.WIKI_ROLES.ROLE_CATALOG[i];
        if (item.id === raw) {
          return item.actorType === 'SYSTEM';
        }
      }
      // Nếu không truyền role rõ ràng, kiểm tra persona đang hoạt động
      if (!raw && typeof root.WIKI_ROLES.getPersona === 'function') {
        var p = root.WIKI_ROLES.getPersona();
        return !!(p && p.actorType === 'SYSTEM');
      }
    }
    return false;
  }

  function canSeeExactSensitiveCoords(role) {
    if (isSystemActorRole(role)) return false;
    var tier = normalizeRoleTier(role);
    return tier === 'expert' || tier === 'admin' || tier === 'director';
  }

  function isSensitiveRecord(record) {
    if (!record) return false;
    var iucn = String(record.iucn || record.iucnStatus || '').toUpperCase();
    return !!(
      record.sensitiveBlurred ||
      record.sensitiveTaxon ||
      iucn === 'VU' ||
      iucn === 'EN' ||
      iucn === 'CR'
    );
  }

  function resolveProvinceUnit2026(provinceName) {
    var pName = String(provinceName || '').trim();
    if (!pName) return 'Không xác định';
    var list = Array.isArray(root.WIKI_PROVINCES) ? root.WIKI_PROVINCES : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === pName || list[i].code === pName) {
        return list[i].unit2026 || list[i].name;
      }
    }
    var fallbackMap = {
      'An Giang': 'An Giang',
      'Kiên Giang': 'An Giang',
      'Đồng Tháp': 'Đồng Tháp',
      'Tiền Giang': 'Đồng Tháp',
      'Cần Thơ': 'Cần Thơ',
      'Hậu Giang': 'Cần Thơ',
      'Sóc Trăng': 'Cần Thơ',
      'Vĩnh Long': 'Vĩnh Long',
      'Trà Vinh': 'Vĩnh Long',
      'Bến Tre': 'Vĩnh Long',
      'Cà Mau': 'Cà Mau',
      'Bạc Liêu': 'Cà Mau',
      'Long An': 'Tây Ninh',
      'Tây Ninh': 'Tây Ninh'
    };
    return fallbackMap[pName] || pName;
  }

  // =========================================================================
  // 1. SpatialGrid — Lưới 5x5 km (0.045°), Server-Boundary Redaction & Tile Aggregation
  // =========================================================================
  var SpatialGrid = {
    GRID_STEP_DEG: GRID_STEP_DEG,

    snap5km: function (lat, lng) {
      var nLat = toFiniteNumber(lat);
      var nLng = toFiniteNumber(lng);
      if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
        var fQLat = Math.floor(DEFAULT_DBSCL_LAT / GRID_STEP_DEG);
        var fQLng = Math.floor(DEFAULT_DBSCL_LNG / GRID_STEP_DEG);
        return {
          cellId: 'G5K:' + fQLat + ':' + fQLng,
          lat: DEFAULT_DBSCL_LAT,
          lng: DEFAULT_DBSCL_LNG,
          uncertaintyM: DEFAULT_UNCERTAINTY_M,
          fallback: true
        };
      }
      var qLat = Math.floor(nLat / GRID_STEP_DEG);
      var qLng = Math.floor(nLng / GRID_STEP_DEG);
      var centerLat = Number(((qLat + 0.5) * GRID_STEP_DEG).toFixed(4));
      var centerLng = Number(((qLng + 0.5) * GRID_STEP_DEG).toFixed(4));
      return {
        cellId: 'G5K:' + qLat + ':' + qLng,
        lat: centerLat,
        lng: centerLng,
        uncertaintyM: DEFAULT_UNCERTAINTY_M
      };
    },

    redactForRole: function (record, role) {
      if (!record || typeof record !== 'object') return null;
      var sensitive = isSensitiveRecord(record);
      var allowExact = canSeeExactSensitiveCoords(role);
      var nLat = toFiniteNumber(record.lat !== undefined ? record.lat : record.decimalLatitude);
      var nLng = toFiniteNumber(record.lng !== undefined ? record.lng : record.decimalLongitude);

      var out = {};
      var keys = Object.keys(record);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === 'rawLat' || k === 'rawLng') continue;
        out[k] = record[k];
      }

      if (sensitive && !allowExact) {
        var snapped = SpatialGrid.snap5km(nLat, nLng);
        out.lat = snapped.lat;
        out.lng = snapped.lng;
        out.decimalLatitude = snapped.lat;
        out.decimalLongitude = snapped.lng;
        out.cellId = snapped.cellId;
        out.uncertaintyM = Math.max(DEFAULT_UNCERTAINTY_M, toFiniteNumber(record.uncertaintyM) || DEFAULT_UNCERTAINTY_M);
        out.sensitiveBlurred = true;
        out.redacted = true;
        out.informationWithheld = 'Tọa độ gốc bị ẩn theo BR-02 / IUCN';
      } else {
        var safeLat = Number.isFinite(nLat) ? nLat : DEFAULT_DBSCL_LAT;
        var safeLng = Number.isFinite(nLng) ? nLng : DEFAULT_DBSCL_LNG;
        out.lat = safeLat;
        out.lng = safeLng;
        out.decimalLatitude = safeLat;
        out.decimalLongitude = safeLng;
        out.uncertaintyM = Number.isFinite(toFiniteNumber(record.uncertaintyM)) ? Number(record.uncertaintyM) : 15;
        out.redacted = false;
        out.informationWithheld = record.informationWithheld || '';
      }
      return out;
    },

    aggregateTiles: function (records, zoomLevel, role) {
      var list = Array.isArray(records) ? records : [];
      var z = toFiniteNumber(zoomLevel);
      if (!Number.isFinite(z)) z = 9;

      var buckets = Object.create(null);
      var order = [];

      for (var i = 0; i < list.length; i++) {
        var safeRec = SpatialGrid.redactForRole(list[i], role);
        if (!safeRec) continue;

        var key;
        var label;
        if (z <= 7) {
          key = safeRec.unit2026 || resolveProvinceUnit2026(safeRec.province || safeRec.stateProvince);
          label = key + ' (Đơn vị 2026)';
        } else if (z <= 10) {
          key = safeRec.province || safeRec.stateProvince || 'Không xác định';
          label = key;
        } else {
          var snapped = SpatialGrid.snap5km(safeRec.lat, safeRec.lng);
          key = snapped.cellId;
          label = 'Ô lưới ' + snapped.cellId;
        }

        if (!buckets[key]) {
          buckets[key] = {
            key: key,
            label: label,
            sumLat: 0,
            sumLng: 0,
            count: 0,
            sensitiveCount: 0,
            speciesSet: Object.create(null),
            speciesIds: [],
            items: []
          };
          order.push(key);
        }

        var b = buckets[key];
        b.sumLat += safeRec.lat;
        b.sumLng += safeRec.lng;
        b.count += 1;
        if (isSensitiveRecord(safeRec)) b.sensitiveCount += 1;
        var sid = safeRec.speciesId || safeRec.taxonID || '';
        if (sid && !b.speciesSet[sid]) {
          b.speciesSet[sid] = true;
          b.speciesIds.push(sid);
        }
        b.items.push(safeRec);
      }

      var result = [];
      for (var j = 0; j < order.length; j++) {
        var bk = buckets[order[j]];
        result.push({
          key: bk.key,
          label: bk.label,
          lat: Number((bk.sumLat / bk.count).toFixed(4)),
          lng: Number((bk.sumLng / bk.count).toFixed(4)),
          count: bk.count,
          sensitiveCount: bk.sensitiveCount,
          speciesIds: bk.speciesIds,
          items: bk.items
        });
      }
      return result;
    }
  };

  // =========================================================================
  // 2. DarwinCore — Chuẩn hóa DwC Occurrence / Taxon Core & Kiểm định FAIR
  // =========================================================================
  var DarwinCore = {
    toDwCOccurrence: function (obs, role) {
      var safe = SpatialGrid.redactForRole(obs || {}, role || 'guest');
      var sensitive = isSensitiveRecord(obs);
      var allowExact = canSeeExactSensitiveCoords(role || 'guest');
      var snapped = SpatialGrid.snap5km(safe.lat, safe.lng);

      var infoWithheld = '';
      var dataGen = '';
      if (sensitive && !allowExact) {
        infoWithheld = 'Tọa độ gốc bị ẩn theo BR-02 / IUCN';
        dataGen = 'Làm mờ ô lưới 5×5 km (' + snapped.cellId + ')';
      }

      return {
        occurrenceID: safe.occurrenceID || ('urn:lsid:wiki-dbscl.vn:occurrence:' + (safe.id || safe.code || 'unknown')),
        basisOfRecord: safe.basisOfRecord || 'HumanObservation',
        scientificName: safe.latin || safe.scientificName || '',
        taxonID: safe.taxonID || (safe.speciesId ? ('urn:lsid:wiki-dbscl.vn:taxon:' + safe.speciesId) : ''),
        decimalLatitude: safe.lat,
        decimalLongitude: safe.lng,
        coordinateUncertaintyInMeters: safe.uncertaintyM,
        eventDate: safe.observedAt || safe.eventDate || '',
        stateProvince: safe.province || safe.stateProvince || '',
        recordedBy: safe.observer || safe.recordedBy || safe.submittedByName || '',
        license: safe.license || 'CC BY 4.0',
        informationWithheld: infoWithheld,
        dataGeneralizations: dataGen,
        individualCount: Number(safe.individualCount) || 1,
        lifeStage: safe.lifeStage || '',
        sex: safe.sex || '',
        habitat: safe.habitat || '',
        iucnStatus: safe.iucn || ''
      };
    },

    toDwCTaxon: function (sp) {
      var s = sp || {};
      var orderRaw = String(s.order || '');
      var orderSci = orderRaw.indexOf(' · ') !== -1 ? orderRaw.split(' · ')[0].trim() : orderRaw;
      var latin = String(s.latin || s.scientificName || '');
      var genus = s.genus || (latin ? latin.split(' ')[0] : '');
      var doi = s.doi || '';
      var refUrl = doi ? (doi.indexOf('http') === 0 ? doi : 'https://doi.org/' + doi) : '';
      var author = s.scientificNameAuthorship || '';

      return {
        taxonID: s.taxonID || ('urn:lsid:wiki-dbscl.vn:taxon:' + (s.id || 'unknown')),
        scientificName: latin,
        scientificNameAuthorship: author,
        kingdom: s.kingdom || (s.group === 'plant' ? 'Plantae' : 'Animalia'),
        phylum: s.phylum || (s.group === 'plant' ? 'Tracheophyta' : 'Arthropoda'),
        class: s.className || s['class'] || '',
        order: orderSci,
        family: s.family || '',
        genus: genus,
        nomenclaturalCode: s.nomenCode || s.nomenclaturalCode || ((s.group === 'insect' || s.group === 'animal') ? 'ICZN' : 'ICN'),
        bibliographicCitation: latin + (author ? ' ' + author : '') + (doi ? ' — DOI: ' + doi : ''),
        references: refUrl
      };
    },

    validateFAIR: function (record) {
      var r = record || {};
      var missing = [];

      var hasFindableId = Boolean(r.taxonID || r.occurrenceID || r.id);
      var hasFindableDoi = Boolean(r.doi || r.doiRef || r.references);
      if (!hasFindableId) missing.push('Findable: taxonID/occurrenceID');
      if (!hasFindableDoi) missing.push('Findable: doi');

      var hasLicense = Boolean(r.license);
      var hasStatus = Boolean(r.status || r.taxonID || r.occurrenceID);
      if (!hasLicense) missing.push('Accessible: license');
      if (!hasStatus) missing.push('Accessible: status');

      var hasInteropCode = Boolean(r.nomenCode || r.nomenclaturalCode || r.basisOfRecord);
      var hasInteropKey = Boolean(r.gbifKey || r.taxonID || r.occurrenceID);
      if (!hasInteropCode) missing.push('Interoperable: nomenCode/basisOfRecord');
      if (!hasInteropKey) missing.push('Interoperable: gbifKey/taxonID');

      var hasProvenance = Boolean(
        r.observer || r.recordedBy || r.collector || r.scientificNameAuthorship || r.provenance || r.submittedByName
      );
      var hasModified = Boolean(r.modified || r.observedAt || r.collectedAt || r.eventDate);
      if (!hasProvenance) missing.push('Reusable: provenance/recordedBy');
      if (!hasModified) missing.push('Reusable: modified/eventDate');

      var checksPassed = 0;
      if (hasFindableId && hasFindableDoi) checksPassed += 1;
      if (hasLicense && hasStatus) checksPassed += 1;
      if (hasInteropCode && hasInteropKey) checksPassed += 1;
      if (hasProvenance && hasModified) checksPassed += 1;

      return {
        score: Math.round((checksPassed / 4) * 100),
        passed: missing.length === 0,
        missing: missing,
        breakdown: {
          findable: hasFindableId && hasFindableDoi,
          accessible: hasLicense && hasStatus,
          interoperable: hasInteropCode && hasInteropKey,
          reusable: hasProvenance && hasModified
        }
      };
    },

    validateObservationInput: function (payload) {
      var p = payload || {};
      var errors = [];
      var nLat = toFiniteNumber(p.lat !== undefined ? p.lat : p.decimalLatitude);
      var nLng = toFiniteNumber(p.lng !== undefined ? p.lng : p.decimalLongitude);

      if (!Number.isFinite(nLat) || nLat < -90 || nLat > 90) {
        errors.push('Vĩ độ (lat) phải là số thực trong khoảng [-90, 90].');
      }
      if (!Number.isFinite(nLng) || nLng < -180 || nLng > 180) {
        errors.push('Kinh độ (lng) phải là số thực trong khoảng [-180, 180].');
      }
      if (Number.isFinite(nLat) && Number.isFinite(nLng) && nLat === 0 && nLng === 0) {
        errors.push('Tọa độ (0, 0) ngoài khơi không hợp lệ cho quan sát thực địa.');
      }

      var rawDate = String(p.observedAt || p.eventDate || '').trim();
      if (rawDate) {
        var parsedTs = Date.parse(rawDate);
        if (Number.isNaN(parsedTs)) {
          errors.push('Ngày quan sát (observedAt) không đúng định dạng ngày hợp lệ.');
        } else {
          // Cho phép đến cuối ngày hiện tại theo giờ địa phương
          var todayEnd = new Date();
          todayEnd.setHours(23, 59, 59, 999);
          if (parsedTs > todayEnd.getTime()) {
            errors.push('Ngày quan sát không được vượt quá ngày hiện tại.');
          }
        }
      }

      return {
        ok: errors.length === 0,
        errors: errors,
        lat: Number.isFinite(nLat) ? nLat : null,
        lng: Number.isFinite(nLng) ? nLng : null,
        fair: DarwinCore.validateFAIR(p)
      };
    },

    validateSpeciesInput: function (payload) {
      var p = payload || {};
      var errors = [];
      var vnName = String(p.name || p.speciesName || '').trim();
      var latinName = String(p.latin || p.scientificName || '').trim();
      var rank = String(p.rank || 'Loài').trim();

      if (!vnName || vnName.length < 2) {
        errors.push('Tên tiếng Việt là bắt buộc (tối thiểu 2 ký tự).');
      }
      if (!latinName) {
        errors.push('Tên khoa học (Latin) là bắt buộc.');
      } else if (rank === 'Loài') {
        var words = latinName.split(/\s+/).filter(Boolean);
        if (words.length < 2) {
          errors.push('Danh pháp loài chuẩn phải gồm tối thiểu 2 từ khoa học (Chi + loài).');
        }
      }

      return {
        ok: errors.length === 0,
        errors: errors,
        fair: DarwinCore.validateFAIR(p)
      };
    }
  };

  // =========================================================================
  // 3. SearchIndex — Inverted Index + Prefix Trie + Keyset/Cursor Pagination
  // =========================================================================
  function foldVi(str) {
    var s = String(str || '');
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return s
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function defaultFieldExtractor(item) {
    if (!item || typeof item !== 'object') return String(item || '');
    var parts = [
      item.name,
      item.speciesName,
      item.latin,
      item.scientificName,
      item.code,
      item.id,
      item.group,
      item.tag,
      item.order,
      item.family,
      item.genus,
      item.habitat,
      item.role,
      item.iucn,
      item.province,
      item.desc,
      item.title
    ];
    if (Array.isArray(item.provinces)) parts.push(item.provinces.join(' '));
    if (Array.isArray(item.seasons)) parts.push(item.seasons.join(' '));
    return parts.filter(Boolean).join(' ');
  }

  function intersectSortedArrays(a, b) {
    var out = [];
    var i = 0;
    var j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        out.push(a[i]);
        i++;
        j++;
      } else if (a[i] < b[j]) {
        i++;
      } else {
        j++;
      }
    }
    return out;
  }

  function encodeCursor(offset, total) {
    return 'cur_v1_' + offset + '_' + total;
  }

  function decodeCursor(cursor) {
    if (!cursor || typeof cursor !== 'string') return 0;
    var m = /^cur_v1_(\d+)_\d+$/.exec(cursor.trim());
    if (!m) {
      var n = parseInt(cursor, 10);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    }
    return parseInt(m[1], 10) || 0;
  }

  function insertSortedId(arr, id) {
    var lo = 0;
    var hi = arr.length;
    while (lo < hi) {
      var mid = (lo + hi) >>> 1;
      if (arr[mid] < id) lo = mid + 1;
      else hi = mid;
    }
    if (arr[lo] !== id) arr.splice(lo, 0, id);
  }

  function removeSortedId(arr, id) {
    var lo = 0;
    var hi = arr.length - 1;
    while (lo <= hi) {
      var mid = (lo + hi) >>> 1;
      if (arr[mid] === id) {
        arr.splice(mid, 1);
        return;
      }
      if (arr[mid] < id) lo = mid + 1;
      else hi = mid - 1;
    }
  }

  function collectIndexTokens(foldedText) {
    var out = [];
    if (!foldedText) return out;
    var tokens = foldedText.split(' ');
    var seen = Object.create(null);
    for (var t = 0; t < tokens.length; t++) {
      var tok = tokens[t];
      if (!tok) continue;
      if (!seen[tok]) {
        seen[tok] = true;
        out.push(tok);
      }
      var maxPrefix = Math.min(tok.length, 12);
      for (var pLen = 2; pLen < maxPrefix; pLen++) {
        var pref = tok.slice(0, pLen);
        if (!seen[pref]) {
          seen[pref] = true;
          out.push(pref);
        }
      }
    }
    return out;
  }

  function indexItemAt(idxObj, docIdx, item) {
    var extract = typeof idxObj.extract === 'function' ? idxObj.extract : defaultFieldExtractor;
    var folded = foldVi(extract(item));
    idxObj.docsText[docIdx] = folded;
    var toks = collectIndexTokens(folded);
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (!idxObj.postings.has(tok)) idxObj.postings.set(tok, []);
      insertSortedId(idxObj.postings.get(tok), docIdx);
    }
  }

  function unindexItemAt(idxObj, docIdx) {
    var oldText = idxObj.docsText[docIdx] || '';
    if (!oldText) return;
    var toks = collectIndexTokens(oldText);
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      var plist = idxObj.postings.get(tok);
      if (plist) {
        removeSortedId(plist, docIdx);
        if (plist.length === 0) idxObj.postings.delete(tok);
      }
    }
    idxObj.docsText[docIdx] = '';
  }

  function findItemDocIndex(idxObj, id) {
    var targetId = String(id || '').trim();
    if (!targetId) return -1;
    var items = idxObj.items || [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it && (it.id === targetId || it.code === targetId)) return i;
    }
    return -1;
  }

  var SearchIndex = {
    foldVi: foldVi,

    createIndex: function (items, fieldExtractor) {
      var list = Array.isArray(items) ? items.slice() : [];
      var extract = typeof fieldExtractor === 'function' ? fieldExtractor : defaultFieldExtractor;
      var postings = new Map();
      var docsText = new Array(list.length);

      var idxObj = {
        items: list,
        docsText: docsText,
        postings: postings,
        extract: extract
      };

      for (var idx = 0; idx < list.length; idx++) {
        if (list[idx]) {
          indexItemAt(idxObj, idx, list[idx]);
        } else {
          docsText[idx] = '';
        }
      }

      return idxObj;
    },

    upsertItem: function (index, item) {
      if (!index || !item || typeof item !== 'object') return index;
      if (!Array.isArray(index.items)) index.items = [];
      if (!Array.isArray(index.docsText)) index.docsText = [];
      if (!(index.postings instanceof Map)) index.postings = new Map();

      var itemKey = item.id || item.code || '';
      var existingIdx = itemKey ? findItemDocIndex(index, itemKey) : -1;
      if (existingIdx !== -1) {
        unindexItemAt(index, existingIdx);
        index.items[existingIdx] = item;
        indexItemAt(index, existingIdx, item);
        return index;
      }

      var newIdx = index.items.length;
      index.items.push(item);
      index.docsText.push('');
      indexItemAt(index, newIdx, item);
      return index;
    },

    removeItem: function (index, id) {
      if (!index || !Array.isArray(index.items)) return false;
      var docIdx = findItemDocIndex(index, id);
      if (docIdx === -1) return false;
      unindexItemAt(index, docIdx);
      index.items[docIdx] = null;
      return true;
    },

    query: function (index, opts) {
      var t0 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
      var idxObj = index || { items: [], docsText: [], postings: new Map() };
      var items = idxObj.items || [];
      var options = opts || {};
      var qFolded = foldVi(options.q || '');
      var filters = options.filters || {};
      var sortBy = options.sortBy || 'relevance';
      var limit = Math.max(1, Math.min(500, Number(options.limit) || 24));
      var offset = decodeCursor(options.cursor);

      var candidateIds = null;
      if (qFolded) {
        var qTokens = qFolded.split(' ').filter(Boolean);
        for (var i = 0; i < qTokens.length; i++) {
          var plist = idxObj.postings.get(qTokens[i]) || [];
          if (candidateIds === null) {
            candidateIds = plist.slice();
          } else {
            candidateIds = intersectSortedArrays(candidateIds, plist);
          }
          if (candidateIds.length === 0) break;
        }
      } else {
        candidateIds = new Array(items.length);
        for (var k = 0; k < items.length; k++) candidateIds[k] = k;
      }

      var matched = [];
      for (var m = 0; m < candidateIds.length; m++) {
        var itemIdx = candidateIds[m];
        var item = items[itemIdx];
        if (!item) continue;

        if (filters.group && filters.group !== 'all' && item.group !== filters.group) continue;
        if (filters.iucn && filters.iucn !== 'all' && item.iucn !== filters.iucn) continue;
        if (filters.season && filters.season !== 'all') {
          var hasSeason = item.season === filters.season ||
            (Array.isArray(item.seasons) && item.seasons.indexOf(filters.season) !== -1);
          if (!hasSeason) continue;
        }
        if (filters.province && filters.province !== 'all') {
          var hasProv = item.province === filters.province ||
            (Array.isArray(item.provinces) && item.provinces.indexOf(filters.province) !== -1);
          if (!hasProv) continue;
        }
        if (filters.unit2026 && filters.unit2026 !== 'all') {
          var unitMatch = false;
          if (item.unit2026 === filters.unit2026) {
            unitMatch = true;
          } else if (item.province && resolveProvinceUnit2026(item.province) === filters.unit2026) {
            unitMatch = true;
          } else if (Array.isArray(item.provinces)) {
            for (var pv = 0; pv < item.provinces.length; pv++) {
              if (resolveProvinceUnit2026(item.provinces[pv]) === filters.unit2026) {
                unitMatch = true;
                break;
              }
            }
          }
          if (!unitMatch) continue;
        }

        // Tính điểm khớp theo độ ưu tiên tên Việt & tên Latin
        var score = 0;
        if (qFolded) {
          var nameFold = foldVi(item.name || item.speciesName || item.title || '');
          var latinFold = foldVi(item.latin || item.scientificName || '');
          if (nameFold === qFolded || latinFold === qFolded) score += 100;
          else if (nameFold.indexOf(qFolded) === 0 || latinFold.indexOf(qFolded) === 0) score += 60;
          else if (nameFold.indexOf(qFolded) !== -1 || latinFold.indexOf(qFolded) !== -1) score += 30;
          else score += 10;
        }
        matched.push({ item: item, score: score });
      }

      matched.sort(function (a, b) {
        if (sortBy === 'records') {
          return (Number(b.item.records) || 0) - (Number(a.item.records) || 0);
        }
        if (sortBy === 'name') {
          return String(a.item.name || '').localeCompare(String(b.item.name || ''), 'vi');
        }
        if (sortBy === 'code') {
          return String(a.item.code || a.item.id || '').localeCompare(String(b.item.code || b.item.id || ''));
        }
        if (b.score !== a.score) return b.score - a.score;
        return (Number(b.item.records) || 0) - (Number(a.item.records) || 0);
      });

      var totalMatched = matched.length;
      var safeOffset = offset >= totalMatched ? 0 : offset;
      var end = Math.min(totalMatched, safeOffset + limit);
      var pageItems = [];
      for (var p = safeOffset; p < end; p++) {
        pageItems.push(matched[p].item);
      }
      var nextCursor = end < totalMatched ? encodeCursor(end, totalMatched) : null;
      var t1 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();

      return {
        items: pageItems,
        nextCursor: nextCursor,
        totalMatched: totalMatched,
        elapsedMs: Number((t1 - t0).toFixed(3))
      };
    }
  };

  // =========================================================================
  // 4. VirtualGrid — DOM Windowing / Incremental Rendering (IntersectionObserver)
  // =========================================================================
  var VirtualGrid = {
    mount: function (container, options) {
      if (!container || typeof document === 'undefined') {
        return { destroy: function () {}, reset: function () {}, appendNext: function () {} };
      }
      var opts = options || {};
      var totalCount = Math.max(0, Number(opts.totalCount) || 0);
      var batchSize = Math.max(1, Number(opts.batchSize) || 24);
      var getItemsRange = typeof opts.getItemsRange === 'function' ? opts.getItemsRange : function () { return []; };
      var renderCard = typeof opts.renderCard === 'function' ? opts.renderCard : function () { return null; };

      var mountedCount = 0;
      var observer = null;
      var sentinel = null;
      var fallbackBtn = null;

      function clearGrid() {
        if (observer) observer.disconnect();
        while (container.firstChild) container.removeChild(container.firstChild);
        mountedCount = 0;
      }

      function removeSentinel() {
        if (sentinel && sentinel.parentNode) sentinel.parentNode.removeChild(sentinel);
        if (fallbackBtn && fallbackBtn.parentNode) fallbackBtn.parentNode.removeChild(fallbackBtn);
        sentinel = null;
        fallbackBtn = null;
      }

      function appendNext() {
        if (mountedCount >= totalCount) {
          removeSentinel();
          return 0;
        }
        var end = Math.min(totalCount, mountedCount + batchSize);
        var slice = getItemsRange(mountedCount, end) || [];
        var frag = document.createDocumentFragment();
        for (var i = 0; i < slice.length; i++) {
          var node = renderCard(slice[i], mountedCount + i);
          if (node) {
            if (typeof node === 'string') {
              var wrapper = document.createElement('div');
              wrapper.textContent = node;
              frag.appendChild(wrapper);
            } else {
              frag.appendChild(node);
            }
          }
        }
        removeSentinel();
        container.appendChild(frag);
        mountedCount = end;

        if (mountedCount < totalCount) {
          attachSentinel();
        }
        return slice.length;
      }

      function attachSentinel() {
        if (mountedCount >= totalCount) return;
        if (typeof IntersectionObserver === 'function') {
          sentinel = document.createElement('div');
          sentinel.className = 'wiki-virtual-sentinel';
          sentinel.setAttribute('aria-hidden', 'true');
          sentinel.style.height = '4px';
          sentinel.style.gridColumn = '1 / -1';
          container.appendChild(sentinel);
          if (!observer) {
            observer = new IntersectionObserver(function (entries) {
              for (var i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) {
                  appendNext();
                  break;
                }
              }
            }, { rootMargin: '240px 0px' });
          }
          observer.observe(sentinel);
        } else {
          fallbackBtn = document.createElement('button');
          fallbackBtn.type = 'button';
          fallbackBtn.className = 'ds-btn ds-btn--secondary wiki-virtual-more';
          fallbackBtn.style.gridColumn = '1 / -1';
          fallbackBtn.textContent = 'Tải thêm kết quả (' + mountedCount + '/' + totalCount + ')';
          fallbackBtn.addEventListener('click', appendNext);
          container.appendChild(fallbackBtn);
        }
      }

      clearGrid();
      appendNext();

      return {
        appendNext: appendNext,
        getMountedCount: function () { return mountedCount; },
        reset: function (newTotal) {
          totalCount = Math.max(0, Number(newTotal) || 0);
          clearGrid();
          appendNext();
        },
        destroy: function () {
          if (observer) observer.disconnect();
          removeSentinel();
        }
      };
    }
  };

  // =========================================================================
  // 5. TaxonGraph — Cây phân loại 7 bậc + Euler Tour & Binary Lifting LCA
  // =========================================================================
  var defaultTaxonGraphInstance = null;

  function buildTaxonGraph(speciesList) {
    var hasExplicitList = Array.isArray(speciesList);
    var rawList = hasExplicitList
      ? speciesList
      : ((root.WIKI_STORE && typeof root.WIKI_STORE.getVisibleSpecies === 'function')
          ? root.WIKI_STORE.getVisibleSpecies()
          : (Array.isArray(root.WIKI_SPECIES) ? root.WIKI_SPECIES : []));

    var list = rawList.map(function (item) {
      return item && typeof item === 'object' ? Object.assign({}, item) : item;
    });

    // Hợp nhất các thay đổi taxonNodes (MoveToGenus / Taxon mới) từ WIKI_STORE nếu không truyền danh sách tĩnh
    var extraTaxonNodes = [];
    if (!hasExplicitList && root.WIKI_STORE && typeof root.WIKI_STORE.getState === 'function') {
      var st = root.WIKI_STORE.getState();
      var tNodes = (st && Array.isArray(st.taxonNodes)) ? st.taxonNodes : [];
      var moveBySpecies = Object.create(null);
      for (var tn = 0; tn < tNodes.length; tn++) {
        var tNode = tNodes[tn];
        if (!tNode || (tNode.status && tNode.status !== 'DaDuyet')) continue;
        if (tNode.kind === 'move_genus' && tNode.speciesId && tNode.newGenus) {
          if (!moveBySpecies[tNode.speciesId]) moveBySpecies[tNode.speciesId] = tNode;
        } else if (tNode.kind === 'taxon') {
          extraTaxonNodes.push(tNode);
        }
      }
      for (var si = 0; si < list.length; si++) {
        var spItem = list[si];
        if (spItem && spItem.id && moveBySpecies[spItem.id]) {
          spItem.genus = moveBySpecies[spItem.id].newGenus;
          if (moveBySpecies[spItem.id].newFamily) spItem.family = moveBySpecies[spItem.id].newFamily;
        }
      }
    }

    var nodes = [];
    var nodeIndexById = Object.create(null);

    function ensureNode(id, rank, name, latin, parentIdx) {
      if (nodeIndexById[id] !== undefined) {
        return nodeIndexById[id];
      }
      var idx = nodes.length;
      nodes.push({
        idx: idx,
        id: id,
        rank: rank,
        name: name || latin || id,
        latin: latin || name || id,
        parent: parentIdx === undefined ? -1 : parentIdx,
        children: [],
        depth: 0,
        tin: 0,
        tout: 0
      });
      nodeIndexById[id] = idx;
      if (parentIdx !== undefined && parentIdx >= 0) {
        nodes[parentIdx].children.push(idx);
      }
      return idx;
    }

    var rootIdx = ensureNode('biota', 'Giới', 'Sinh giới ĐBSCL', 'Biota', -1);

    for (var i = 0; i < list.length; i++) {
      var sp = list[i];
      if (!sp || !sp.id) continue;

      var kingdomName = sp.kingdom || (sp.group === 'plant' ? 'Plantae' : 'Animalia');
      var phylumName = sp.phylum || (sp.group === 'plant' ? 'Tracheophyta' : 'Arthropoda');
      var className = sp.className || (sp.group === 'plant' ? 'Magnoliopsida' : 'Insecta');
      var orderRaw = String(sp.order || 'Unknown');
      var orderSci = orderRaw.indexOf(' · ') !== -1 ? orderRaw.split(' · ')[0].trim() : orderRaw;
      var orderLabel = orderRaw.indexOf(' · ') !== -1 ? orderRaw.split(' · ')[1].trim() : orderSci;
      var familyName = sp.family || 'UnknownFamily';
      var genusName = sp.genus || (String(sp.latin || '').split(' ')[0] || 'UnknownGenus');

      var kIdx = ensureNode('kingdom:' + kingdomName, 'Giới', kingdomName, kingdomName, rootIdx);
      var pIdx = ensureNode('phylum:' + kingdomName + ':' + phylumName, 'Ngành', phylumName, phylumName, kIdx);
      var cIdx = ensureNode('class:' + phylumName + ':' + className, 'Lớp', className, className, pIdx);
      var oIdx = ensureNode('order:' + className + ':' + orderSci, 'Bộ', orderLabel, orderSci, cIdx);
      var fIdx = ensureNode('family:' + orderSci + ':' + familyName, 'Họ', familyName, familyName, oIdx);
      var gIdx = ensureNode('genus:' + familyName + ':' + genusName, 'Chi', genusName, genusName, fIdx);
      ensureNode(sp.id, 'Loài', sp.name || sp.latin, sp.latin || sp.name, gIdx);
    }

    // Thêm các nút phân loại bổ sung từ WIKI_STORE.taxonNodes
    for (var ex = 0; ex < extraTaxonNodes.length; ex++) {
      var exNode = extraTaxonNodes[ex];
      var parentIdx = (exNode.parentId && nodeIndexById[exNode.parentId] !== undefined)
        ? nodeIndexById[exNode.parentId]
        : rootIdx;
      ensureNode(exNode.id, exNode.rank || 'Chi', exNode.name || exNode.latin, exNode.latin || exNode.name, parentIdx);
    }

    // Euler Tour + Binary Lifting trên cây gốc rootIdx (0)
    var nCount = nodes.length;
    var LOG = Math.max(1, Math.ceil(Math.log2(nCount + 2)));
    var up = new Array(nCount);
    for (var u = 0; u < nCount; u++) {
      up[u] = new Array(LOG);
      for (var lv = 0; lv < LOG; lv++) up[u][lv] = rootIdx;
    }

    var timer = 0;
    // DFS lặp (iterative) tránh tràn stack nếu mở rộng tới hàng triệu nút
    var stack = [{ idx: rootIdx, visited: false }];
    nodes[rootIdx].depth = 0;
    up[rootIdx][0] = rootIdx;

    while (stack.length > 0) {
      var top = stack[stack.length - 1];
      var node = nodes[top.idx];
      if (!top.visited) {
        top.visited = true;
        timer += 1;
        node.tin = timer;
        if (node.parent >= 0) {
          up[node.idx][0] = node.parent;
          node.depth = nodes[node.parent].depth + 1;
        }
        for (var k = 1; k < LOG; k++) {
          up[node.idx][k] = up[up[node.idx][k - 1]][k - 1];
        }
        for (var ch = node.children.length - 1; ch >= 0; ch--) {
          stack.push({ idx: node.children[ch], visited: false });
        }
      } else {
        timer += 1;
        node.tout = timer;
        stack.pop();
      }
    }

    function isAncestorIdx(ancIdx, descIdx) {
      var a = nodes[ancIdx];
      var d = nodes[descIdx];
      if (!a || !d) return false;
      return a.tin <= d.tin && d.tout <= a.tout;
    }

    function resolveNodeIdx(id) {
      if (nodeIndexById[id] !== undefined) return nodeIndexById[id];
      var key = String(id || '').trim();
      if (nodeIndexById[key] !== undefined) return nodeIndexById[key];
      // Hỗ trợ truyền tên loài hoặc taxonID đầy đủ
      var prefix = 'urn:lsid:wiki-dbscl.vn:taxon:';
      if (key.indexOf(prefix) === 0) {
        var shortId = key.slice(prefix.length);
        if (nodeIndexById[shortId] !== undefined) return nodeIndexById[shortId];
      }
      return -1;
    }

    function lca(idA, idB) {
      var uIdx = resolveNodeIdx(idA);
      var vIdx = resolveNodeIdx(idB);
      if (uIdx < 0 || vIdx < 0) return null;
      if (isAncestorIdx(uIdx, vIdx)) {
        var nu = nodes[uIdx];
        return { id: nu.id, rank: nu.rank, name: nu.name, latin: nu.latin, depth: nu.depth };
      }
      if (isAncestorIdx(vIdx, uIdx)) {
        var nv = nodes[vIdx];
        return { id: nv.id, rank: nv.rank, name: nv.name, latin: nv.latin, depth: nv.depth };
      }
      var cur = uIdx;
      for (var k = LOG - 1; k >= 0; k--) {
        if (!isAncestorIdx(up[cur][k], vIdx)) {
          cur = up[cur][k];
        }
      }
      var lcaNode = nodes[up[cur][0]];
      return {
        id: lcaNode.id,
        rank: lcaNode.rank,
        name: lcaNode.name,
        latin: lcaNode.latin,
        depth: lcaNode.depth
      };
    }

    function isDescendant(ancestorId, nodeId) {
      var aIdx = resolveNodeIdx(ancestorId);
      var nIdx = resolveNodeIdx(nodeId);
      if (aIdx < 0 || nIdx < 0) return false;
      return isAncestorIdx(aIdx, nIdx);
    }

    return {
      nodeCount: nCount,
      nodes: nodes,
      nodeIndexById: nodeIndexById,
      lca: lca,
      isDescendant: isDescendant
    };
  }

  var TaxonGraph = {
    build: function (speciesList) {
      var inst = buildTaxonGraph(speciesList);
      if (!speciesList) defaultTaxonGraphInstance = inst;
      return inst;
    },
    invalidate: function () {
      defaultTaxonGraphInstance = null;
    },
    lca: function (idA, idB) {
      if (!defaultTaxonGraphInstance) {
        defaultTaxonGraphInstance = buildTaxonGraph();
      }
      return defaultTaxonGraphInstance.lca(idA, idB);
    },
    isDescendant: function (ancestorId, nodeId) {
      if (!defaultTaxonGraphInstance) {
        defaultTaxonGraphInstance = buildTaxonGraph();
      }
      return defaultTaxonGraphInstance.isDescendant(ancestorId, nodeId);
    }
  };

  // =========================================================================
  // 6. Telemetry — SLI/SLO, RingBuffer 100 sự kiện & Circuit Breaker 3 trạng thái
  // =========================================================================
  var MAX_TELEMETRY_EVENTS = 100;
  var SLO_TARGET = 0.999;
  var CONSECUTIVE_FAIL_THRESHOLD = 3;
  var circuitState = 'CLOSED'; // CLOSED | OPEN | HALF_OPEN
  var circuitReason = 'Hoạt động bình thường';
  var consecutiveFailures = 0;
  var telemetryBuffer = [];

  function percentile(sortedArr, p) {
    if (!sortedArr.length) return 0;
    var idx = Math.ceil((p / 100) * sortedArr.length) - 1;
    var clamped = Math.max(0, Math.min(sortedArr.length - 1, idx));
    return Number(sortedArr[clamped].toFixed(2));
  }

  var Telemetry = {
    MAX_EVENTS: MAX_TELEMETRY_EVENTS,

    recordLatency: function (op, ms, ok) {
      var latency = toFiniteNumber(ms);
      if (!Number.isFinite(latency) || latency < 0) latency = 0;
      var success = ok === undefined ? true : !!ok;

      var evt = {
        op: String(op || 'unknown'),
        ms: Number(latency.toFixed(2)),
        ok: success,
        at: new Date().toISOString()
      };
      telemetryBuffer.push(evt);
      if (telemetryBuffer.length > MAX_TELEMETRY_EVENTS) {
        telemetryBuffer = telemetryBuffer.slice(telemetryBuffer.length - MAX_TELEMETRY_EVENTS);
      }

      if (!success) {
        consecutiveFailures += 1;
        if (consecutiveFailures >= CONSECUTIVE_FAIL_THRESHOLD) {
          circuitState = 'OPEN';
          circuitReason = 'Vượt ngưỡng lỗi liên tiếp tại ' + evt.op;
        }
      } else {
        consecutiveFailures = 0;
        if (circuitState === 'HALF_OPEN') {
          circuitState = 'CLOSED';
          circuitReason = 'Phục hồi thành công sau HALF_OPEN';
        }
      }
      return evt;
    },

    getSLOStats: function () {
      var count = telemetryBuffer.length;
      var latencies = [];
      var errCount = 0;
      for (var i = 0; i < count; i++) {
        latencies.push(telemetryBuffer[i].ms);
        if (!telemetryBuffer[i].ok) errCount += 1;
      }
      latencies.sort(function (a, b) { return a - b; });
      var errorRate = count ? errCount / count : 0;
      var allowedErrBudget = 1 - SLO_TARGET;
      var consumedRatio = allowedErrBudget > 0 ? (errorRate / allowedErrBudget) : 0;
      var budgetRemaining = Math.max(0, Number(((1 - consumedRatio) * 100).toFixed(2)));

      return {
        count: count,
        p50: percentile(latencies, 50),
        p95: percentile(latencies, 95),
        errorCount: errCount,
        errorRate: Number(errorRate.toFixed(4)),
        sloTarget: SLO_TARGET,
        budgetRemaining: budgetRemaining,
        circuitState: circuitState,
        circuitReason: circuitReason,
        events: telemetryBuffer.slice()
      };
    },

    getCircuitState: function () {
      return circuitState;
    },

    tripCircuit: function (reason) {
      circuitState = 'OPEN';
      circuitReason = reason || 'Ngắt mạch chủ động để cô lập sự cố';
      return circuitState;
    },

    attemptHalfOpen: function () {
      if (circuitState === 'OPEN') {
        circuitState = 'HALF_OPEN';
        circuitReason = 'Đang thăm dò phục hồi (HALF_OPEN)';
      }
      return circuitState;
    },

    resetCircuit: function () {
      consecutiveFailures = 0;
      circuitState = 'CLOSED';
      circuitReason = 'Đã khôi phục trạng thái ĐÓNG (CLOSED)';
      return circuitState;
    },

    setCircuitState: function (nextState, reason) {
      var st = String(nextState || '').toUpperCase();
      if (st === 'CLOSED' || st === 'OPEN' || st === 'HALF_OPEN') {
        circuitState = st;
        if (st === 'CLOSED') consecutiveFailures = 0;
        if (reason) circuitReason = String(reason);
      }
      return circuitState;
    }
  };

  root.WIKI_SCALE = {
    version: '1.0.0',
    DarwinCore: DarwinCore,
    SpatialGrid: SpatialGrid,
    SearchIndex: SearchIndex,
    VirtualGrid: VirtualGrid,
    TaxonGraph: TaxonGraph,
    Telemetry: Telemetry
  };
})(typeof window !== 'undefined' ? window : globalThis);
