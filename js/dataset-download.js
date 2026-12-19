// Đóng gói Dataset Công khai Chuẩn Darwin Core (DwC-A / CSV / JSON / ZIP nhiều loài)
// Đọc dữ liệu hợp nhất từ WIKI_STORE (BR-02) và làm mờ tọa độ 5×5 km qua WIKI_STORE / WIKI_SCALE.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const species = Array.isArray(window.WIKI_SPECIES) ? window.WIKI_SPECIES : [];
  const geo = window.MEKONG || { unit: p => p };
  const utf8 = new TextEncoder();
  const params = new URLSearchParams(location.search);

  function isApproved(status) {
    if (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function') {
      return window.WIKI_STORE.isApprovedStatus(status);
    }
    const s = String(status || '').trim().toLowerCase();
    return s === 'daduyet' || s === 'đãduyệt' || s === 'đã duyệt' || s === 'approved';
  }

  function getCurrentRole() {
    if (window.WIKI_ROLES && typeof window.WIKI_ROLES.getRole === 'function') {
      return window.WIKI_ROLES.getRole();
    }
    return 'guest';
  }

  function getApprovedImages() {
    const media = Array.isArray(window.WIKI_MEDIA) ? window.WIKI_MEDIA : [];
    return media.filter(m => isApproved(m.status) && m.mediaType === 'image' && m.license);
  }

  function getApprovedObservations() {
    const role = getCurrentRole();
    const list = (window.WIKI_STORE && typeof window.WIKI_STORE.getVisibleObservations === 'function')
      ? window.WIKI_STORE.getVisibleObservations(role)
      : (Array.isArray(window.WIKI_OBSERVATIONS) ? window.WIKI_OBSERVATIONS : []);
    return list.filter(o => isApproved(o.status));
  }

  const rowsFor = (items, ids) => items.filter(item => ids.has(item.speciesId));
  const csv = (rows, fields) => {
    const quote = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
    return '\uFEFF' + [fields.join(','), ...rows.map(row => fields.map(f => quote(row[f])).join(','))].join('\r\n') + '\r\n';
  };

  // ZIP STORE (không nén thêm JPEG đã nén; tên tệp ASCII chuẩn)
  function archive(files) {
    const local = [];
    const central = [];
    let offset = 0;
    let directorySize = 0;
    const now = new Date();
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
      for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
      return n;
    });
    function header(size, shorts, longs) {
      const view = new DataView(new ArrayBuffer(size));
      for (const [i, val] of Object.entries(shorts)) view.setUint16(Number(i), val, true);
      for (const [i, val] of Object.entries(longs)) view.setUint32(Number(i), val, true);
      return view.buffer;
    }
    for (const [path, content] of Object.entries(files)) {
      const name = utf8.encode(path);
      const bytes = typeof content === 'string' ? utf8.encode(content) : content;
      let crc = -1;
      for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
      crc ^= -1;
      const size = bytes.length;
      local.push(header(30, { 4: 20, 10: time, 12: date, 26: name.length }, { 0: 0x04034b50, 14: crc, 18: size, 22: size }), name, bytes);
      central.push(header(46, { 4: 20, 6: 20, 12: time, 14: date, 28: name.length }, { 0: 0x02014b50, 16: crc, 20: size, 24: size, 42: offset }), name);
      directorySize += 46 + name.length;
      offset += 30 + name.length + size;
    }
    const count = Object.keys(files).length;
    const end = header(22, { 8: count, 10: count }, { 0: 0x06054b50, 12: directorySize, 16: offset });
    return new Blob([...local, ...central, end], { type: 'application/zip' });
  }

  function loadImages() {
    if (window.WIKI_PREVIEW_BYTES) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '../assets/dataset/previews.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function download(ids, observations, photos, button, status) {
    if (!ids.size || button.disabled) return;
    button.disabled = true;
    if (status) status.textContent = 'Đang đóng gói…';
    try {
      const role = getCurrentRole();
      const images = getApprovedImages();
      const approved = getApprovedObservations();
      const hasDwcTaxon = !!(window.WIKI_SCALE && window.WIKI_SCALE.DarwinCore && typeof window.WIKI_SCALE.DarwinCore.toDwCTaxon === 'function');
      const hasDwcOcc = !!(window.WIKI_SCALE && window.WIKI_SCALE.DarwinCore && typeof window.WIKI_SCALE.DarwinCore.toDwCOccurrence === 'function');

      const selected = species.filter(sp => ids.has(sp.id)).map(sp => {
        const dwc = hasDwcTaxon ? window.WIKI_SCALE.DarwinCore.toDwCTaxon(sp) : {};
        return Object.assign({
          id: sp.id,
          code: sp.code,
          name: sp.name,
          scientificName: sp.latin,
          group: sp.group,
          family: sp.family,
          iucn: sp.iucn,
          habitat: sp.habitat,
          description: sp.desc,
          provinces2026: [...new Set((sp.provinces || []).map(geo.unit).filter(Boolean))].join(' | '),
          originalProvinces: (sp.provinces || []).join(' | ')
        }, dwc);
      });

      const obs = observations ? rowsFor(approved, ids).map(o => {
        const masked = (window.WIKI_STORE && typeof window.WIKI_STORE.maskCoordinates === 'function')
          ? window.WIKI_STORE.maskCoordinates(o, role)
          : null;
        const dwcOcc = hasDwcOcc ? window.WIKI_SCALE.DarwinCore.toDwCOccurrence(o, role) : null;
        return {
          occurrenceID: (dwcOcc && dwcOcc.occurrenceID) || o.id,
          speciesId: o.speciesId,
          scientificName: (dwcOcc && dwcOcc.scientificName) || o.latin || '',
          observedAt: o.observedAt,
          province2026: geo.unit(o.province),
          originalProvince: o.province,
          decimalLatitude: dwcOcc ? dwcOcc.decimalLatitude : (masked ? masked.lat : o.lat),
          decimalLongitude: dwcOcc ? dwcOcc.decimalLongitude : (masked ? masked.lng : o.lng),
          coordinateUncertaintyInMeters: dwcOcc ? dwcOcc.coordinateUncertaintyInMeters : (masked ? masked.uncertaintyM : (o.uncertaintyM || 15)),
          informationWithheld: (dwcOcc && dwcOcc.informationWithheld) || (masked && masked.blurred ? 'Tọa độ gốc bị ẩn theo BR-02 / IUCN' : ''),
          lifeStage: o.lifeStage,
          individualCount: o.individualCount,
          observer: o.observer,
          license: o.license || 'CC BY 4.0'
        };
      }) : [];

      const media = photos ? rowsFor(images, ids).map(m => ({
        id: m.id,
        speciesId: m.speciesId,
        file: 'images/' + m.speciesId + '/' + m.id + '.jpg',
        title: m.title,
        photographer: m.photographer,
        license: m.license
      })) : [];

      const files = {
        'species.csv': csv(selected, Object.keys(selected[0])),
        'species.json': JSON.stringify(selected, null, 2)
      };
      if (obs.length) files['observations.csv'] = csv(obs, Object.keys(obs[0]));
      if (media.length) {
        await loadImages();
        files['media.csv'] = csv(media, Object.keys(media[0]));
        for (const item of media) {
          if (window.WIKI_PREVIEW_BYTES && window.WIKI_PREVIEW_BYTES[item.id]) {
            files[item.file] = window.WIKI_PREVIEW_BYTES[item.id];
          }
        }
      }
      files['manifest.json'] = JSON.stringify({
        source: 'Biosphere Wiki ĐBSCL · Dữ liệu mở Darwin Core',
        created: new Date().toISOString(),
        roleContext: role,
        species: selected.map(s => s.id),
        observations: obs.length,
        images: media.length,
        notes: 'Chỉ xuất bản dữ liệu đã duyệt (BR-02). Tọa độ loài VU/EN/CR đã được làm mờ lưới 5×5 km.',
        files: Object.keys(files)
      }, null, 2);

      const url = URL.createObjectURL(archive(files));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dbscl-' + (selected.length === 1 ? selected[0].id : selected.length + '-loai') + '.zip';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      if (status) status.textContent = 'Đã tạo ' + link.download + ' · ' + obs.length + ' quan sát · ' + media.length + ' ảnh.';
    } catch (_) {
      if (status) status.textContent = 'Không tạo được gói ZIP. Kiểm tra tệp ảnh ngoại tuyến hoặc thử tải hồ sơ không kèm ảnh.';
    } finally {
      button.disabled = false;
    }
  }

  // Trường hợp trang chi tiết loài (species.html)
  const one = $('sp-download');
  if (one) {
    const sp = species.find(s => s.id === params.get('id')) || species[0];
    if (sp) {
      const ids = new Set([sp.id]);
      const info = $('sp-download-info');
      const approvedObs = getApprovedObservations();
      const approvedImgs = getApprovedImages();
      if (info) {
        info.textContent = 'Dataset mẫu · Hồ sơ CSV, JSON · ' + rowsFor(approvedObs, ids).length + ' quan sát · ' + rowsFor(approvedImgs, ids).length + ' ảnh đã duyệt';
      }
      one.onclick = () => download(ids, true, true, one, info);
      const manyLink = $('sp-download-many');
      if (manyLink) manyLink.href = 'data.html?id=' + encodeURIComponent(sp.id) + '#tab-download';
    }
    return;
  }

  // Trường hợp trang tải nhiều loài (#dataset-download trong pages/data.html)
  function initMultiPack() {
    const packList = $('pack-list');
    const zip = $('pack-zip');
    if (!packList || !zip || packList.dataset.ddBound === '1') return;
    packList.dataset.ddBound = '1';

    const images = getApprovedImages();
    const selected = new Set(params.getAll('id').filter(id => species.some(s => s.id === id)));
    const cards = new Map();
    const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll('đ', 'd').trim();
    const item = (parent, tag, text) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      parent.append(el);
      return el;
    };

    for (const sp of species) {
      const card = item(packList, 'label');
      const check = item(card, 'input');
      check.type = 'checkbox';
      check.value = sp.id;
      const photo = images.find(m => m.speciesId === sp.id);
      if (photo) {
        const img = item(card, 'img');
        img.alt = '';
        img.src = '../' + photo.previewUrl;
      } else {
        const symbol = item(card, 'span', ({ plant: 'eco', insect: 'pest_control', disease: 'biotech', animal: 'pets' }[sp.group]) || 'eco');
        symbol.className = 'material-symbols-outlined';
        symbol.setAttribute('aria-hidden', 'true');
      }
      const detail = item(card, 'div');
      item(detail, 'strong', sp.name);
      item(detail, 'i', sp.latin);
      item(detail, 'small', sp.code + (photo ? ' · Có ảnh' : ' · Chưa có ảnh'));
      cards.set(sp, { card, check, photo });
      check.onchange = () => {
        if (check.checked) selected.add(sp.id);
        else selected.delete(sp.id);
        render();
      };
    }

    let busy = false;
    function render() {
      const grpEl = $('pack-group');
      const srchEl = $('pack-search');
      const imgOnlyEl = $('pack-images-only');
      const obsEl = $('pack-obs');
      const photosEl = $('pack-photos');
      const chips = $('pack-selected');
      if (!grpEl || !srchEl || !chips) return;

      const group = grpEl.value;
      const query = fold(srchEl.value);
      const approvedNow = getApprovedObservations();
      const imagesNow = getApprovedImages();
      chips.replaceChildren();

      let visible = 0;
      for (const [sp, { card, check, photo }] of cards) {
        card.hidden = !!((group && group !== sp.group) || (imgOnlyEl && imgOnlyEl.checked && !photo) ||
          !fold([sp.name, sp.latin, sp.code, sp.id].join(' ')).includes(query));
        if (!card.hidden) visible++;
        check.checked = selected.has(sp.id);
        if (check.checked) {
          const chip = item(chips, 'button', sp.name + ' ×');
          chip.type = 'button';
          chip.setAttribute('aria-label', 'Bỏ ' + sp.name);
          chip.onclick = () => { selected.delete(sp.id); render(); };
        }
      }
      const emptyEl = $('pack-empty');
      if (emptyEl) emptyEl.hidden = !!visible;
      const allBtn = $('pack-all');
      if (allBtn) {
        allBtn.textContent = 'Chọn cả ' + visible + ' loài';
        allBtn.disabled = !visible;
      }
      const clearBtn = $('pack-clear');
      if (clearBtn) clearBtn.disabled = !selected.size;

      const counts = [selected.size + ' loài'];
      if (obsEl && obsEl.checked) counts.push(rowsFor(approvedNow, selected).length + ' quan sát');
      if (photosEl && photosEl.checked) counts.push(rowsFor(imagesNow, selected).length + ' ảnh');
      const totalEl = $('pack-total');
      if (totalEl) totalEl.textContent = counts.join(' · ');

      zip.disabled = busy || !selected.size;
      const statusEl = $('pack-status');
      if (!busy && statusEl) statusEl.textContent = selected.size ? '' : 'Chọn ít nhất một loài để tải.';
    }

    ['pack-search', 'pack-group', 'pack-images-only', 'pack-obs', 'pack-photos'].forEach(id => {
      const node = $(id);
      if (node) node.oninput = render;
    });
    const allBtn = $('pack-all');
    if (allBtn) {
      allBtn.onclick = () => {
        for (const [sp, { card }] of cards) if (!card.hidden) selected.add(sp.id);
        render();
      };
    }
    const clearBtn = $('pack-clear');
    if (clearBtn) clearBtn.onclick = () => { selected.clear(); render(); };
    zip.onclick = async () => {
      busy = true;
      const obsEl = $('pack-obs');
      const photosEl = $('pack-photos');
      await download(new Set(selected), !!(obsEl && obsEl.checked), !!(photosEl && photosEl.checked), zip, $('pack-status'));
      busy = false;
      zip.disabled = !selected.size;
    };

    window.addEventListener('wiki:storechange', render);
    window.addEventListener('wiki:rolechange', render);
    window.WIKI_DATASET_DOWNLOAD = { refresh: render };
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMultiPack);
  } else {
    initMultiPack();
  }
})();
