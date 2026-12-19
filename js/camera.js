// Single-image capture for the shared identify/ask panel.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const box = byId('camera-box');
  if (!box) return;
  const ui = name => byId('camera-' + name);
  const video = ui('feed');
  const preview = byId('ai-preview-img');
  const sample = byId('sample-result');
  const result = ui('result');
  const notice = byId('ai-upload-filename');
  const hint = notice.textContent;
  const endpoint = location.protocol === 'file:' ? 'http://localhost:5110/api/recognize' : '/api/recognize';
  const target = new URL(endpoint, location.href);
  ui('destination').textContent = 'Nơi nhận ảnh · ' + target.host + target.pathname;
  if (location.protocol === 'file:') {
    ui('destination').textContent += ' · API của dự án cần đăng nhập trên trang web cùng máy chủ.';
  }
  let stream, photo, objectUrl, request;
  let sequence = 0;
  let opening = false;

  function controls() {
    const live = opening || !!stream;
    box.classList.toggle('live', live);
    box.classList.toggle('custom', !!photo);
    video.hidden = !live;
    preview.hidden = live;
    ui('open').hidden = ui('pick').hidden = live || !!request;
    ui('open').lastElementChild.textContent = photo ? 'Chụp lại' : 'Chụp bằng camera';
    ui('close').hidden = ui('snap').hidden = !live;
    ui('snap').disabled = opening || !video.videoWidth;
    ui('cancel').hidden = !request;
    ui('send').hidden = live || !photo || !!request;
    ui('destination').hidden = live || !photo;
    ui('fallback').hidden = true;
    ui('state').textContent = opening ? 'Đang mở…' : live ? 'Trực tiếp' : request ? 'Đang gửi…' : photo ? 'Ảnh của bạn' : 'Ảnh mẫu';
    sample.hidden = live || !!photo;
    result.hidden = !sample.hidden;
    document.querySelectorAll('.sample-btn').forEach(btn => {
      btn.disabled = !!request;
      btn.setAttribute('aria-pressed', String(!sample.hidden && btn.classList.contains('border-primary')));
    });
  }

  function add(tag, text, parent = result) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function message(title, detail, symbol) {
    result.replaceChildren();
    const icon = add('span', symbol);
    icon.className = 'material-symbols-outlined camera-symbol';
    icon.setAttribute('aria-hidden', 'true');
    add('h2', title);
    add('p', detail);
  }

  function release() {
    sequence++;
    opening = false;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
  }

  function restore() {
    release();
    controls();
    notice.textContent = photo ? photo.name : hint;
    if (photo) message('Xem lại ảnh', 'Khi ảnh đã rõ nét, chọn “Gửi ảnh nhận diện”.', 'photo_camera');
  }

  function cameraError(error) {
    restore();
    notice.textContent = error.name === 'NotAllowedError'
      ? 'Chưa có quyền camera. Cho phép truy cập trong trình duyệt hoặc chọn ảnh có sẵn.'
      : 'Không mở được camera. Kiểm tra thiết bị, dùng HTTPS hoặc chọn ảnh có sẵn.';
    ui('fallback').hidden = false;
  }

  ui('open').onclick = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraError({});
      ui('native').click();
      return;
    }
    const attempt = ++sequence;
    opening = true;
    controls();
    box.scrollIntoView({block:'nearest'});
    notice.textContent = 'Cho phép trình duyệt dùng camera để chụp một ảnh.';
    message('Đặt mẫu vật vào khung', 'Giữ máy ổn định, lấy nét vào đặc điểm của mẫu và tránh ngược sáng. Ảnh chỉ được gửi khi bạn xác nhận.', 'center_focus_strong');
    try {
      const media = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}}, audio: false});
      if (attempt !== sequence) {
        media.getTracks().forEach(t => t.stop());
        return;
      }
      stream = media;
      media.getVideoTracks()[0].onended = () => {
        if (stream === media) cameraError({});
      };
      video.srcObject = media;
      await video.play();
      if (attempt !== sequence) return;
      opening = false;
      controls();
      notice.textContent = 'Giữ máy ổn định và chạm Chụp ảnh.';
      ui('snap').focus({preventScroll:true});
    } catch (err) {
      if (attempt === sequence) cameraError(err);
    }
  };

  function clearPhoto() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = photo = null;
  }

  async function selectFile(file) {
    if (!file || request) return;
    restore();
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024) {
      notice.textContent = 'Ảnh không hợp lệ. Chọn JPG, PNG hoặc WebP tối đa 8 MB.';
      return;
    }
    const id = sequence;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      if (id === sequence) notice.textContent = 'Không đọc được ảnh. Hãy thử ảnh khác.';
      return;
    }
    if (id !== sequence) return URL.revokeObjectURL(url);
    clearPhoto();
    photo = file;
    objectUrl = preview.src = url;
    preview.alt = 'Ảnh thực địa đã chọn';
    controls();
    notice.textContent = img.naturalWidth + ' × ' + img.naturalHeight + ' px · ' + Math.ceil(file.size / 1024) + ' KB · Chưa gửi';
    message('Xem lại ảnh', 'Kiểm tra độ nét và chi tiết của mẫu. Chọn “Gửi ảnh nhận diện” khi đã sẵn sàng.', 'image');
    ui('send').focus({preventScroll:true});
  }

  ui('snap').onclick = () => {
    if (!stream || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    release();
    const id = sequence;
    ui('snap').disabled = true;
    canvas.toBlob(blob => {
      if (id !== sequence) return;
      if (!blob) return cameraError({});
      selectFile(new File([blob], 'thuc-dia.jpg', {type:'image/jpeg'}));
    }, 'image/jpeg', 0.92);
  };

  ui('close').onclick = () => { restore(); ui('open').focus(); };
  ui('pick').onclick = () => byId('ai-upload-input').click();
  ui('fallback').onclick = () => ui('native').click();
  for (const input of [byId('ai-upload-input'), ui('native')]) {
    input.onchange = () => {
      selectFile(input.files[0]);
      input.value = '';
    };
  }
  // Let the existing sample renderer own the sample image and prediction.
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.sample-btn').forEach(btn => btn.addEventListener('click', () => {
      clearPhoto();
      preview.alt = 'Ảnh mẫu minh họa';
      restore();
    }));
    controls();
  });

  function showResponse(data) {
    if (!Array.isArray(data?.matches)) throw new Error('Máy chủ trả về dữ liệu không đúng định dạng.');
    const simulated = data.isStub || data.modelEnabled === false;
    const title = simulated ? 'Máy chủ đang mô phỏng' : !data.matches.length ? 'Chưa tìm thấy loài phù hợp' :
      data.uncertain ? 'Cần đối chiếu thêm' : 'Kết quả nhận diện';
    message(title, data.message || (simulated ? 'Mô hình nhận diện chưa hoạt động.' :
      data.matches.length ? 'Các loài gợi ý theo độ tin cậy của mô hình.' : 'Thử chụp gần hơn với ánh sáng tự nhiên.'), 'biotech');
    data.matches.slice(0, 3).forEach(m => {
      const row = add('article', '');
      if (Number.isFinite(m.confidence)) {
        const score = Math.min(1, Math.max(0, m.confidence));
        add('strong', score.toLocaleString('vi-VN', {style:'percent', maximumFractionDigits:1}), row);
        row.style.setProperty('--score', score * 100 + '%');
      }
      add('h3', m.vietnameseName || m.label || m.scientificName, row);
      if (m.scientificName) {
        add('i', m.scientificName, row);
        const known = window.WIKI_SPECIES?.find(sp => sp.latin === m.scientificName);
        if (known) add('a', 'Mở hồ sơ →', row).href = 'species.html?id=' + encodeURIComponent(known.id);
      }
    });
    if (data.modelVersion) add('small', 'Mô hình · ' + data.modelVersion);
  }

  ui('cancel').onclick = () => request?.abort();
  ui('send').onclick = async () => {
    if (!photo || request || stream || opening) return;
    const body = new FormData();
    body.append('image', photo);
    const token = document.querySelector('input[name="__RequestVerificationToken"]');
    if (target.origin === location.origin && token?.value) body.append(token.name, token.value);
    request = new AbortController();
    const timeout = setTimeout(() => request.abort('timeout'), 45000);
    controls();
    notice.textContent = 'Đang gửi một ảnh…';
    message('Đang nhận diện…', 'Đang chờ máy chủ phân tích ảnh.', 'hourglass_top');
    try {
      const res = await fetch(endpoint, {method:'POST', body, signal:request.signal, credentials:'same-origin', redirect:'error'});
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const errors = {400:'Kiểm tra ảnh và phiên đăng nhập trên máy chủ.',401:'Hãy đăng nhập trên máy chủ nhận diện.',403:'Phiên đăng nhập không hợp lệ hoặc tài khoản chưa có quyền.',413:'Ảnh quá lớn.',429:'Quá nhiều yêu cầu. Vui lòng thử lại sau.',503:'Dịch vụ nhận diện tạm ngừng.'};
        throw new Error(data?.error || errors[res.status] || 'Lỗi máy chủ ' + res.status);
      }
      showResponse(data);
      notice.textContent = 'Đã nhận phản hồi từ máy chủ.';
      result.focus();
    } catch (err) {
      const reason = request.signal.aborted ? (request.signal.reason === 'timeout' ? 'Máy chủ phản hồi quá lâu.' : 'Đã dừng chờ kết quả.') :
        err instanceof TypeError ? 'Không kết nối được. Kiểm tra máy chủ và đăng nhập trên trang web cùng địa chỉ với API.' : err.message;
      notice.textContent = reason;
      message('Chưa có kết quả', reason + ' Bạn có thể gửi lại ảnh này.', 'info');
    } finally {
      clearTimeout(timeout);
      request = null;
      controls();
    }
  };

  function stopCamera() {
    if (opening || stream) restore();
  }
  const stopTrigger = document.querySelector('[data-mode="ask"]');
  if (stopTrigger) stopTrigger.addEventListener('click', stopCamera);
  document.querySelectorAll('[data-mode="forum"], [data-chatbot-sub="chat"]').forEach(el => el.addEventListener('click', stopCamera));
  window.addEventListener('wiki:ai-mode-change', () => stopCamera());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); });
  window.addEventListener('pagehide', () => { stopCamera(); request?.abort(); });
})();
