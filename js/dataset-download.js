(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const species = window.WIKI_SPECIES;
  const images = window.WIKI_MEDIA.filter(m => m.status === 'ĐãDuyệt' && m.mediaType === 'image' && m.license);
  const approved = window.WIKI_OBSERVATIONS.filter(o => o.status === 'ĐãDuyệt');
  const geo = window.MEKONG;
  const utf8 = new TextEncoder();
  const params = new URLSearchParams(location.search);
  const rowsFor = (items, ids) => items.filter(item => ids.has(item.speciesId));
  const csv = (rows, fields) => {
    const quote = value => '"' + String(value ?? '').replaceAll('"','""') + '"';
    return '\uFEFF' + [fields.join(','), ...rows.map(row => fields.map(f => quote(row[f])).join(','))].join('\r\n') + '\r\n';
  };

  // ZIP STORE. Previews are already compressed JPEGs. All file names are ASCII slugs.
  function archive(files) {
    const local = [], central = [];
    let offset = 0, directorySize = 0;
    const now = new Date();
    const date = ((now.getFullYear()-1980)<<9) | ((now.getMonth()+1)<<5) | now.getDate();
    const time = (now.getHours()<<11) | (now.getMinutes()<<5) | (now.getSeconds()>>1);
    const crcTable = Uint32Array.from({length:256}, (_,n) => {
      for (let i=0;i<8;i++) n = (n>>>1) ^ (n&1 ? 0xedb88320 : 0);
      return n;
    });
    function header(size, shorts, longs) {
      const view = new DataView(new ArrayBuffer(size));
      for (const [i,val] of Object.entries(shorts)) view.setUint16(Number(i),val,true);
      for (const [i,val] of Object.entries(longs)) view.setUint32(Number(i),val,true);
      return view.buffer;
    }
    for (const [path,content] of Object.entries(files)) {
      const name = utf8.encode(path);
      const bytes = typeof content === 'string' ? utf8.encode(content) : content;
      let crc = -1;
      for (const byte of bytes) crc = (crc>>>8) ^ crcTable[(crc ^ byte) & 255];
      crc ^= -1;
      const size = bytes.length;
      local.push(header(30,{4:20,10:time,12:date,26:name.length},{0:0x04034b50,14:crc,18:size,22:size}),name,bytes);
      central.push(header(46,{4:20,6:20,12:time,14:date,28:name.length},{0:0x02014b50,16:crc,20:size,24:size,42:offset}),name);
      directorySize += 46 + name.length;
      offset += 30 + name.length + size;
    }
    const count = Object.keys(files).length;
    const end = header(22,{8:count,10:count},{0:0x06054b50,12:directorySize,16:offset});
    return new Blob([...local,...central,end],{type:'application/zip'});
  }

  function loadImages() {
    if (window.WIKI_PREVIEW_BYTES) return Promise.resolve();
    return new Promise((resolve,reject) => {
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
    status.textContent = 'Đang đóng gói…';
    try {
      const selected = species.filter(sp => ids.has(sp.id)).map(sp => ({
        id:sp.id, code:sp.code, name:sp.name, scientificName:sp.latin, group:sp.group, family:sp.family,
        iucn:sp.iucn, habitat:sp.habitat, description:sp.desc, morphology:sp.morphology, ecology:sp.ecology,
        provinces2026:[...new Set(sp.provinces.map(geo.unit).filter(Boolean))].join(' | '),
        originalProvinces:sp.provinces.join(' | ')
      }));
      const obs = observations ? rowsFor(approved,ids).map(o => ({
        id:o.id,speciesId:o.speciesId,observedAt:o.observedAt,province2026:geo.unit(o.province),
        originalProvince:o.province,lifeStage:o.lifeStage,individualCount:o.individualCount,
        observer:o.observer,license:o.license
      })) : [];
      const media = photos ? rowsFor(images,ids).map(m => ({
        id:m.id,speciesId:m.speciesId,file:'images/'+m.speciesId+'/'+m.id+'.jpg',
        title:m.title,photographer:m.photographer,license:m.license
      })) : [];
      const files = {'species.csv':csv(selected,Object.keys(selected[0])),
        'species.json':JSON.stringify(selected,null,2)};
      if (obs.length) files['observations.csv'] = csv(obs,Object.keys(obs[0]));
      if (media.length) {
        await loadImages();
        files['media.csv'] = csv(media,Object.keys(media[0]));
        for (const item of media) files[item.file] = window.WIKI_PREVIEW_BYTES[item.id];
      }
      files['manifest.json'] = JSON.stringify({
        source:'Biosphere Wiki ĐBSCL · Dữ liệu mẫu', created:new Date().toISOString(),
        species:selected.map(s=>s.id), observations:obs.length, images:media.length,
        notes:'Chỉ dùng để minh họa. Ảnh JPEG xem trước tối đa 768 px. Xem giấy phép và tác giả trong media.csv, observations.csv nếu có. Không kèm tọa độ GPS.',
        files:Object.keys(files)
      },null,2);
      const url = URL.createObjectURL(archive(files));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dbscl-' + (selected.length === 1 ? selected[0].id : selected.length+'-loai') + '.zip';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url),60000);
      status.textContent = 'Đã tạo ' + link.download + ' · ' + obs.length + ' quan sát · ' + media.length + ' ảnh.';
    } catch {
      status.textContent = 'Không tạo được gói ZIP. Kiểm tra tệp ảnh ngoại tuyến hoặc thử tải hồ sơ không kèm ảnh.';
    } finally {
      button.disabled = false;
    }
  }

  const one = $('sp-download');
  if (one) {
    const sp = species.find(s => s.id === params.get('id')) || species[0];
    const ids = new Set([sp.id]);
    const info = $('sp-download-info');
    info.textContent = 'Dataset mẫu · Hồ sơ CSV, JSON · ' + rowsFor(approved,ids).length + ' quan sát · ' + rowsFor(images,ids).length + ' ảnh đã duyệt';
    one.onclick = () => download(ids,true,true,one,info);
    $('sp-download-many').href = 'dataset-download.html?id=' + encodeURIComponent(sp.id);
    return;
  }

  const selected = new Set(params.getAll('id').filter(id => species.some(s=>s.id===id)));
  const cards = new Map();
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').trim();
  const item = (parent,tag,text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };
  for (const sp of species) {
    const card = item($('pack-list'),'label');
    const check = item(card,'input');
    check.type = 'checkbox';
    check.value = sp.id;
    const photo = images.find(m => m.speciesId === sp.id);
    if (photo) {
      const img = item(card,'img');
      img.alt = '';
      img.src = '../' + photo.previewUrl;
    } else {
      const symbol = item(card,'span', {plant:'eco',insect:'pest_control',disease:'biotech'}[sp.group]);
      symbol.className = 'material-symbols-outlined';
      symbol.setAttribute('aria-hidden','true');
    }
    const detail = item(card,'div');
    item(detail,'strong',sp.name);
    item(detail,'i',sp.latin);
    item(detail,'small',sp.code + (photo ? ' · Có ảnh' : ' · Chưa có ảnh'));
    cards.set(sp,{card,check,photo});
    check.onchange = () => { if (check.checked) selected.add(sp.id); else selected.delete(sp.id); render(); };
  }

  const zip = $('pack-zip');
  let busy = false;
  function render() {
    const group = $('pack-group').value;
    const query = fold($('pack-search').value);
    const chips = $('pack-selected');
    chips.replaceChildren();
    let visible = 0;
    for (const [sp,{card,check,photo}] of cards) {
      card.hidden = !!((group && group !== sp.group) || ($('pack-images-only').checked && !photo) ||
        !fold([sp.name,sp.latin,sp.code,sp.id].join(' ')).includes(query));
      if (!card.hidden) visible++;
      check.checked = selected.has(sp.id);
      if (check.checked) {
        const chip = item(chips,'button',sp.name+' ×');
        chip.type = 'button';
        chip.setAttribute('aria-label','Bỏ ' + sp.name);
        chip.onclick = () => { selected.delete(sp.id); render(); };
      }
    }
    $('pack-empty').hidden = !!visible;
    $('pack-all').textContent = 'Chọn cả ' + visible + ' loài';
    $('pack-all').disabled = !visible;
    $('pack-clear').disabled = !selected.size;
    const counts = [selected.size + ' loài'];
    if ($('pack-obs').checked) counts.push(rowsFor(approved,selected).length + ' quan sát');
    if ($('pack-photos').checked) counts.push(rowsFor(images,selected).length + ' ảnh');
    $('pack-total').textContent = counts.join(' · ');
    zip.disabled = busy || !selected.size;
    if (!busy) $('pack-status').textContent = selected.size ? '' : 'Chọn ít nhất một loài để tải.';
  }
  for (const id of ['pack-search','pack-group','pack-images-only','pack-obs','pack-photos']) $(id).oninput = render;
  $('pack-all').onclick = () => {
    for (const [sp,{card}] of cards) if (!card.hidden) selected.add(sp.id);
    render();
  };
  $('pack-clear').onclick = () => { selected.clear(); render(); };
  zip.onclick = async () => {
    busy = true;
    await download(new Set(selected),$('pack-obs').checked,$('pack-photos').checked,zip,$('pack-status'));
    busy = false;
    zip.disabled = !selected.size;
  };
  render();
})();
