(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const eco = $('kg-app').dataset.network === 'ecology';
  const stage = $('kg-svg-stage');
  const panel = $('kg-inspector');
  const base = window.WIKI_KG;
  const nodes = new Map(base.nodes.map(node => [node.id,node]));
  const profiles = new Map(window.WIKI_SPECIES.map(sp => [sp.id,sp]));
  const edges = [...base.edges];
  // Join the two local catalogs, retaining the existing graph citation when duplicated.
  for (const n of WIKI_KNOWLEDGE_GRAPH.nodes) {
    if (!nodes.has(n.id)) nodes.set(n.id,{...n,name:n.label,kind:n.group});
  }
  for (const e of WIKI_KNOWLEDGE_GRAPH.edges) {
    if (!edges.some(x => x.source === e.source && x.target === e.target && x.relation === e.relation)) edges.push(e);
  }
  const names = {'lua-mua-noi':'Lúa mùa nổi','ong-ky-sinh':'Ong ký sinh','virus-lun-co':'Virus lùn cỏ',
    'ruong-lua':'Ruộng lúa',greening:'Bệnh vàng lá','cam-sanh':'Cam sành',tamarixia:'Ong Tamarixia',
    tram:'Tràm cừ','sen-hong':'Sen hồng','ong-mat':'Ong mật','chuon-chuon-kim':'Chuồn chuồn kim'};
  const title = id => names[id] || nodes.get(id).name;
  const categories = {
    PREYS_ON:['Săn mồi','enemy'],PARASITIZES:['Ký sinh','enemy'],HOST_OF:['Ăn cây ký chủ','harm'],
    VECTOR_OF:['Truyền bệnh','harm'],PATHOGEN_OF:['Gây bệnh','harm'],POLLINATES:['Thụ phấn','flower'],
    THRIVES_IN:['Sinh cảnh','habitat'],SYMBIOTIC_WITH:['Cùng tồn tại','habitat']
  };
  // Preserve the habitat examples from the original ecology page without inventing confidence scores.
  if (eco) {
    for (const [id,name,kind] of [['xoai','Xoài cát Hòa Lộc','Cây ăn trái'],['quyt','Quýt hồng','Cây ăn trái'],
      ['buom','Bướm vàng','Thụ phấn'],['cua','Cua đỏ đi biển','Động vật'],['duoc-doi','Đước đôi','Cây ngập mặn']]) {
      nodes.set(id,{id,name,kind,latin:profiles.get(id)?.latin});
    }
    for (const [source,target,relation,label] of [['ong-mat','xoai','POLLINATES','Thụ phấn hoa'],
      ['ong-mat','quyt','POLLINATES','Thụ phấn hoa'],['buom','sen-hong','POLLINATES','Thụ phấn phụ'],
      ['cua','duoc-doi','THRIVES_IN','Sinh cảnh rừng đước'],['chuon-chuon-kim','ruong-lua','THRIVES_IN','Vòng đời dưới nước ruộng']]) {
      edges.push({id:'eco-'+target,source,target,relation,label,sourceRef:'Bảng tương tác sinh thái ĐBSCL · bản mẫu'});
    }
  }
  const scenes = {
    rice: {'nhen-soi':[116,84],'ong-ky-sinh':[116,221],'chuon-chuon-kim':[116,359],'bo-rua':[116,496],
      'ray-nau':[410,150],'sau-cuon-la':[410,434],'dao-on':[698,82],'lua-mua-noi':[698,290],'ruong-lua':[698,496]},
    garden: {tamarixia:[112,86],'kien-vang':[112,240],diaphorina:[390,96],greening:[672,96],'cam-sanh':[465,260],
      'sau-rieng':[140,420],'xoai-cat':[675,380],'than-thu':[680,505],'ong-mat':[394,475]},
    wetland: {tram:[130,130],'seu-dau-do':[130,335],'ong-mat':[410,105],'sen-hong':[660,210],buom:[410,335],'ca-tra-dau':[655,445]},
    mangrove: {'mam-trang':[145,170],cua:[145,390],'duoc-doi':[435,270],'dua-nuoc':[705,270]}
  };
  const request = new URLSearchParams(location.search).get('id');
  const initial = nodes.has(request) ? request : 'ray-nau';
  let seed = initial, scene = Object.keys(scenes).find(k=>scenes[k][seed]) || 'rice';
  let hops = 1, zoom = 100, selected, visible, links;
  let narrow = stage.getBoundingClientRect().width < 580;
  const trail = [seed];
  const types = new Set(Object.keys(categories));
  const pair = e => [e.source,e.target];
  const percent = e => Number.isFinite(e.confidence) ? Math.round(e.confidence*100)+'%' : '—';
  const normalize = str => str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
  function add(parent,tag,text,cls) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function link(parent,text,href) {
    const a = add(parent,'a',text);
    a.href = href;
    return a;
  }
  function button(parent,text,action) {
    const b = add(parent,'button',text);
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  const filterButtons = new Map();
  for (const [key,[text,kind]] of Object.entries(categories)) {
    const b = button($('net-kinds'),text,()=>{
      if (types.has(key)) types.delete(key); else types.add(key);
      render();
    });
    b.dataset.kgRel = key;
    b.dataset.kind = kind;
    filterButtons.set(key,b);
  }

  function graph() {
    const allowed = edges.filter(e => types.has(e.relation) && (eco || e.confidence*100 >= +$('kg-conf-slider').value));
    if (eco) {
      const layout = scenes[scene];
      links = allowed.filter(e => layout[e.source] && layout[e.target]);
      visible = [...new Set(links.flatMap(pair))];
      return layout;
    }
    const seen = new Set([seed]);
    for (let depth=0; depth<hops; depth++) {
      const from = new Set(seen);
      allowed.filter(e=>pair(e).some(id=>from.has(id))).forEach(e=>pair(e).forEach(id=>seen.add(id)));
    }
    visible = [...seen];
    links = allowed.filter(e=>pair(e).every(id=>seen.has(id)));
    const layout = {[seed]:[410,274]};
    const count = seen.size-1;
    // Keep labels clear of the centre. Two staggered outer columns on dense networks.
    const columns = [[115,82],[410,65],[705,82],[705,277],[705,479],[410,490],[115,479],[115,277]];
    const compact = [[108,63],[305,63],[515,63],[712,63],[712,211],[712,358],[712,502],[515,502],[305,502],[108,502],[108,358],[108,211]];
    visible.slice(1).forEach((id,i) => {
      const angle = Math.PI*2*i/count + Math.PI;
      layout[id] = count > 8 ? compact[i] : count>6 ? columns[i] :
        [410+291*Math.cos(angle),274+211*Math.sin(angle)];
    });
    return layout;
  }

  const outline = {
    'bo-rua':'M-5-20Q0-34 8-20M-22-10C-35 34 35 34 22-10Q0-35-22-10ZM-22-9H22M0-9V25M-13 0h4m16 0h4M-19 9h5m24 0h5M-10 17h4m13 0h4',
    'chuon-chuon-kim':'M0-17V32M-4-17Q-12-30 0-24Q12-30 4-17ZM0-11Q-36-31-34-15Q-32-7 0-7Q34-6 34-15Q36-31 0-11ZM0-5Q-34-7-32 5Q-30 14 0-3Q30 14 32 5Q34-7 0-5Z',
    'sau-cuon-la':'M-30 15Q-25-3-18 1Q-9-23 6-7Q12-16 20-10Q35-9 26 6L19 9Q2 4-9 13T-30 15ZM-18 2L-12 12M-8-6L-1 8M4-7L10 5M18-9V7M26-10L30-20',
    'sen-hong':'M0 19Q-19-7 0-30Q19-7 0 19ZM0 19Q-25 15-25-18L-8-7M0 19Q25 15 25-18L8-7M0 19Q-30 19-34-6L-22-2M0 19Q30 19 34-6L22-2M0 19V32',
    'ruong-lua':'M-32 2H32M-30 12H30M-26 22H26M-15 2V-15L-26-26M-15-11L-4-22M16 2V-13L6-24M16-9L27-22',
    cua:'M-20-2Q0-17 20-2L13 14H-13ZM-18-2L-29-12L-25-24L-18-17M18-2L29-12L25-24L18-17M-17 4L-28 9L-30 15M17 4L28 9L30 15M-13 10L-20 17L-22 23M13 10L20 17L22 23',
    buom:'M0-9Q-40-44-30-4Q-26 4-14 3Q-38 20-18 24Q-5 27 0 3Q10 34 24 19Q29 12 14 3Q42 2 31-22Q22-31 0-9ZM0-12V23M0-10L-8-22M0-10L8-22',
    leaf:'M-22 20Q-27-19 29-27Q28 26-22 20L-29 29M-22 20L19-17M-7 6L-7-10M1-2L16-2',
    disease:'M-23 0A23 23 0 1 0 23 0A23 23 0 1 0-23 0M0-33V-22M0 22V33M22 0H33M-22 0H-33M-12-7L3-12L14 4L-6 14Z'
  };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, children) {
    if (window.WIKI_DOM && typeof window.WIKI_DOM.svgEl === 'function') {
      return window.WIKI_DOM.svgEl(tag, attrs, children);
    }
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null && v !== false) node.setAttribute(k, String(v));
      }
    }
    if (children !== undefined && children !== null) {
      for (const ch of (Array.isArray(children) ? children : [children])) {
        if (ch === undefined || ch === null || ch === false) continue;
        node.append(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
      }
    }
    return node;
  }

  function inkNodes(id) {
    const alias = ['ong-mat','tamarixia'].includes(id) ? 'ong-ky-sinh' : id === 'diaphorina' ? 'ray-nau' : id;
    if (window.WIKI_ART && typeof window.WIKI_ART.specimenInkNodes === 'function') {
      const frag = window.WIKI_ART.specimenInkNodes(alias);
      if (frag) return frag;
    }
    const d = outline[id] || outline[nodes.get(id).group] || outline.leaf;
    return svgEl('path', { d });
  }

  function draw(layout) {
    if (!links.length) {
      stage.replaceChildren();
      add(stage,'p','Không có quan hệ phù hợp. Hãy mở rộng bộ lọc.','net-blank');
      return;
    }
    const sy = narrow ? 1.8 : 1;
    const radius = id => !eco && seed===id ? (narrow?69:55) : (narrow?52:36);

    const defs = svgEl('defs', null, ['harm','flower','enemy','habitat'].map(kind =>
      svgEl('marker', {
        id: 'tip-' + kind,
        'data-kind': kind,
        markerUnits: 'userSpaceOnUse',
        viewBox: '0 0 12 12',
        refX: 10,
        refY: 6,
        markerWidth: 13,
        markerHeight: 13,
        orient: 'auto'
      }, svgEl('path', { d: 'M0 0L12 6L0 12 3 6Z', fill: 'currentColor' }))
    ));

    const svgChildren = [defs];
    if (!eco) {
      svgChildren.push(svgEl('g', { class: 'net-orbit', transform: 'scale(1,' + sy + ')' }, [
        svgEl('circle', { cx: 410, cy: 274, r: 113 }),
        svgEl('ellipse', { cx: 410, cy: 274, rx: 291, ry: 211 })
      ]));
    }

    links.forEach((e, i) => {
      const [x,y] = layout[e.source], [a,b] = layout[e.target];
      const len = Math.hypot(a-x,b-y), dx=(a-x)/len, dy=(b-y)/len;
      const r = radius(e.source)+5, end = radius(e.target)+13;
      const bend = eco ? (i%2 ? 21 : -21) : pair(e).includes(seed) ? 0 : 38;
      let cx = (x+a)/2-dy*bend, cy=(y+b)/2+dx*bend;
      // Route the long, indirect links around the central rice-field organisms.
      if (eco && scene==='rice') {
        if (e.id==='e16') cx=-71;
        if (e.id==='e9') {cx=455;cy=369;}
        if (e.source==='chuon-chuon-kim' && e.target==='ray-nau') {cx=321;cy=277;}
        if (e.id==='e3') {cx=305;cy=374;}
        if (e.source==='chuon-chuon-kim' && e.target==='ruong-lua') {cx=471;cy=306;}
        if (e.id==='e7' || e.id==='e8') cx=823;
      }
      const from = Math.atan2((cy-y)*sy,cx-x);
      const to = Math.atan2((b-cy)*sy,a-cx);
      const d = 'M'+(x+r*Math.cos(from))+' '+(y*sy+r*Math.sin(from))+' Q'+cx+' '+cy*sy+' '+(a-end*Math.cos(to))+' '+(b*sy-end*Math.sin(to));
      const kind = categories[e.relation][1];
      const text = title(e.source)+' → '+title(e.target)+' · '+e.label;
      svgChildren.push(svgEl('g', {
        class: 'net-edge',
        tabindex: '0',
        role: 'button',
        'data-index': i,
        'data-kind': kind,
        'aria-label': text
      }, [
        svgEl('title', null, text),
        svgEl('path', { class: 'net-hit', d }),
        svgEl('path', { class: 'net-line', d, 'marker-end': 'url(#tip-' + kind + ')' })
      ]));
    });

    visible.forEach(id => {
      const [x,y] = layout[id], r=radius(id);
      const display=title(id);
      const textNode = svgEl('text', { y: r + (narrow ? 37 : 27), 'text-anchor': 'middle' });
      if (narrow && display.length > 11) {
        const words = display.split(' ');
        const split = Math.ceil(words.length/2);
        textNode.append(
          document.createTextNode(words.slice(0,split).join(' ')),
          svgEl('tspan', { x: 0, dy: 30 }, words.slice(split).join(' '))
        );
      } else {
        textNode.textContent = display;
      }
      const nName = nodes.get(id).name;
      const artGroup = svgEl('g', {
        transform: 'scale(' + (r/48) + ')',
        stroke: 'currentColor',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        fill: 'none'
      }, inkNodes(id));

      svgChildren.push(svgEl('g', {
        tabindex: '0',
        role: 'button',
        class: 'net-node',
        'data-node': id,
        'aria-label': nName,
        transform: 'translate(' + x + ' ' + (y*sy) + ')'
      }, [
        svgEl('title', null, nName),
        svgEl('circle', { class: 'node-halo', r: r+7 }),
        svgEl('circle', { class: 'node-face', r }),
        artGroup,
        textNode
      ]));
    });

    const svg = svgEl('svg', {
      viewBox: '0 0 820 ' + (580 * sy),
      role: 'group',
      'aria-label': 'Quan hệ sinh thái'
    }, svgChildren);
    stage.replaceChildren(svg);
    stage.querySelectorAll('[role=button]').forEach(el=>{
      const activate = () => {
        inspect(el.dataset.node || links[el.dataset.index]);
        if (narrow) panel.scrollIntoView({block:'nearest'});
      };
      el.onclick = activate;
      el.onkeydown = e => {
        if (e.key==='Enter' || e.key===' ') { e.preventDefault(); activate(); }
      };
    });
    resize(zoom);
  }


  function focusNode(id) {
    seed=id;
    if (trail[trail.length-1]!==id) trail.push(id);
    if (trail.length>8) trail.shift();
    $('kg-seed-select').value=id;
    render();
  }
  function inspect(value) {
    selected=value;
    const edge = typeof value==='object' ? value : null;
    const active = edge ? pair(edge) : [value];
    stage.querySelectorAll('[data-node]').forEach(el=>el.setAttribute('aria-pressed',String(active.includes(el.dataset.node))));
    stage.querySelectorAll('[data-index]').forEach(el=>{
      const e=links[el.dataset.index];
      el.classList.toggle('net-dim',edge ? e!==edge : !pair(e).includes(value));
      el.setAttribute('aria-pressed',String(e===edge));
    });
    panel.replaceChildren();
    if (!value) {
      add(panel,'h2','Chưa có liên kết');
      button(panel,'Đặt lại bộ lọc',reset);
      return;
    }
    if (edge) {
      add(panel,'small',categories[edge.relation][0] + (edge.confidence ? ' · '+percent(edge) : ''));
      add(panel,'h2',title(edge.source)+' → '+title(edge.target));
      add(panel,'strong',edge.label);
      if (edge.quote) add(panel,'p',edge.quote);
      if (edge.doi) {
        add(panel,'small','DOI trong dữ liệu mẫu');
        const a=link(panel,edge.doi+' ↗','https://doi.org/'+edge.doi);
        a.target='_blank';
        a.rel='noopener noreferrer';
      } else add(panel,'p',edge.sourceRef);
      const ends = add(panel,'div',null,'net-links');
      for (const id of active) button(ends,title(id),()=>inspect(id));
    } else {
      const n=nodes.get(value), sp=profiles.get(value);
      add(panel,'small',[n.kind, sp?.code, n.iucn && 'IUCN '+n.iucn].filter(Boolean).join(' · '));
      add(panel,'h2',n.name);
      if (n.latin) add(panel,'i',n.latin);
      const isApproved = st => (window.WIKI_STORE && typeof window.WIKI_STORE.isApprovedStatus === 'function')
        ? window.WIKI_STORE.isApprovedStatus(st)
        : /^(daduyet|đãduyệt|đã duyệt|approved)$/i.test(String(st || '').trim());
      const media = window.WIKI_MEDIA.find(m=>m.speciesId===value && m.mediaType==='image' && isApproved(m.status));
      if (media) {
        const img=add(panel,'img');
        img.src='../'+media.previewUrl;
        img.alt=media.title;
      }
      if (sp) add(panel,'p',sp.desc);
      const actions=add(panel,'div',null,'net-links');
      if (!eco && value!==seed) button(actions,'Đặt làm trung tâm',()=>focusNode(value));
      if (sp) link(actions,'Hồ sơ','species.html?id='+value);
      if (['ray-nau','nhen-soi','tram','duoc-doi'].includes(value)) {
        link(actions,'Sinh thái loài','species-ecology.html?id='+value);
      }
      if (eco && (base.nodes.some(n=>n.id===value) || WIKI_KNOWLEDGE_GRAPH.nodes.some(n=>n.id===value))) link(actions,'Đồ thị tri thức','knowledge-graph.html?id='+value);
      if (n.docCount) add(panel,'small',n.docCount+' tài liệu trong bộ mẫu');
      const list=add(panel,'div',null,'net-neighbors');
      for (const e of links.filter(e=>pair(e).includes(value))) {
        const incoming = e.target===value;
        const b=button(list,'',()=>inspect(e));
        b.dataset.kind=categories[e.relation][1];
        add(b,'span',(incoming?'← ':'→ ')+title(incoming?e.source:e.target));
        add(b,'small',e.label);
      }
    }
  }

  function rows() {
    const query=normalize($('net-search').value.trim());
    const list=$('net-rows');
    list.replaceChildren();
    for (const e of links) {
      const text=pair(e).map(id=>nodes.get(id).name+' '+(nodes.get(id).latin||'')).join(' ')+' '+e.label+' '+categories[e.relation][0];
      if (!normalize(text).includes(query)) continue;
      const row=button(list,'',()=>{
        inspect(e);
        panel.scrollIntoView({block:'nearest'});
        panel.focus({preventScroll:true});
      });
      row.dataset.kind=categories[e.relation][1];
      add(row,'strong',title(e.source));
      add(row,'span',e.label+' →');
      add(row,'strong',title(e.target));
      add(row,'small',percent(e));
    }
    if (!list.children.length) add(list,'p','Chưa có tương tác phù hợp.');
  }
  function render() {
    const layout=graph();
    const count = Object.keys(categories).filter(key => !eco ||
      edges.some(e=>e.relation===key && pair(e).every(id=>layout[id])));
    $('net-more').textContent='Quan hệ ('+count.filter(key=>types.has(key)).length+'/'+count.length+')';
    for (const [key,b] of filterButtons) {
      b.setAttribute('aria-pressed',String(types.has(key)));
      if (eco) b.hidden=!edges.some(e=>e.relation===key && pair(e).every(id=>layout[id]));
    }
    const history=$('kg-trail');
    history.replaceChildren();
    if (eco) {
      document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
    } else {
      $('kg-conf-label').textContent=$('kg-conf-slider').value+'%';
      document.querySelectorAll('[data-kg-hops]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kgHops===hops)));
      add(history,'span','Đã khám phá');
      trail.forEach(id=>button(history,title(id),()=>focusNode(id)));
    }
    const downloadable = visible.filter(id=>profiles.has(id));
    $('net-pack').href='data.html?'+downloadable.map(id=>'id='+encodeURIComponent(id)).join('&')+'#tab-download';
    $('net-pack').style.display=downloadable.length ? '' : 'none';
    $('net-pack').textContent='Dataset · '+downloadable.length+' loài →';
    $('kg-stats').textContent=visible.length+' nút · '+links.length+' quan hệ';
    draw(layout);
    inspect(visible.includes(seed) ? seed : visible[0]);
    rows();
  }
  function resize(next) {
    zoom=Math.min(220,Math.max(75,next));
    $('kg-zoom-label').textContent=zoom+'%';
    const svg=stage.querySelector('svg');
    if (!svg) return;
    svg.style.width=zoom+'%';
    stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
    stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
  }
  function reset() {
    Object.keys(categories).forEach(k=>types.add(k));
    if (!eco) $('kg-conf-slider').value=75;
    $('net-search').value='';
    hops=1;
    zoom=100;
    render();
  }
  if (eco) {
    document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{
      scene=b.dataset.scene;
      seed={rice:'ray-nau',garden:'diaphorina',wetland:'sen-hong',mangrove:'duoc-doi'}[scene];
      reset();
    });
  } else {
    const picker=$('kg-seed-select');
    nodes.forEach(n=>picker.add(new Option(n.name,n.id)));
    picker.value=seed;
    picker.onchange=()=>focusNode(picker.value);
    $('kg-conf-slider').oninput=render;
    document.querySelectorAll('[data-kg-hops]').forEach(b=>b.onclick=()=>{hops=+b.dataset.kgHops;render();});
  }
  $('net-search').oninput=rows;
  $('kg-zoom-in').onclick=()=>resize(zoom+25);
  $('kg-zoom-out').onclick=()=>resize(zoom-25);
  $('kg-zoom-reset').onclick=()=>resize(100);
  $('net-more').onclick=()=>{
    const open = $('net-more').getAttribute('aria-expanded')!=='true';
    $('net-more').setAttribute('aria-expanded',String(open));
    $('net-kinds').classList.toggle('filters-open',open);
  };
  $('net-reset').onclick=reset;
  panel.tabIndex=-1;
  // Native scrolling for touch, drag to pan with a mouse.
  let drag=null;
  stage.addEventListener('pointerdown',e=>{
    if (e.pointerType!=='mouse' || e.button!==0 || e.target.closest('[role=button]')) return;
    drag=[stage.scrollLeft+e.clientX,stage.scrollTop+e.clientY];
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if (drag) stage.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
  });
  stage.onlostpointercapture=()=>{drag=null;};
  render();
  new ResizeObserver(()=>{
    const nextNarrow = stage.getBoundingClientRect().width < 580;
    if (narrow !== nextNarrow) {
      narrow = nextNarrow;
      draw(graph());
      inspect(selected);
    }
  }).observe(stage);
})();
