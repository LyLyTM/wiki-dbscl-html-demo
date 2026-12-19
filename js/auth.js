// Xử lý toàn bộ luồng xác thực, OTP, quên mật khẩu, xác minh danh tính 3 bước và đăng nhập nhanh theo role
// Mọi thông báo lỗi, toast và comment tuân thủ 100% tiếng Việt.
(function () {
  var VERIFY_DRAFT_KEY = 'wiki_verify_draft_v1';
  var VERIFY_SUBMITTED_KEY = 'wiki_verify_submitted_v1';

  // 1. Thông báo Toast dùng chung (ưu tiên WIKI_SHELL.showToast)
  function showToast(title, msg, isError) {
    if (window.WIKI_SHELL && typeof window.WIKI_SHELL.showToast === 'function') {
      window.WIKI_SHELL.showToast(title, msg, !!isError);
      return;
    }
    var stack = document.getElementById('wiki-auth-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'wiki-auth-toast-stack';
      stack.className = 'wiki-toast-stack no-print';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var el = document.createElement('div');
    el.className = 'wiki-toast' + (isError ? ' is-error' : '');
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:10px';
    var content = document.createElement('div');
    var strongEl = document.createElement('strong');
    strongEl.style.cssText = 'display:block;margin-bottom:2px';
    strongEl.textContent = title || '';
    var spanEl = document.createElement('span');
    spanEl.style.opacity = '.85';
    spanEl.textContent = msg || '';
    content.appendChild(strongEl);
    content.appendChild(spanEl);
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.style.cssText = 'border:none;background:transparent;color:inherit;font-size:16px;cursor:pointer;line-height:1';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', function () { el.remove(); });
    row.appendChild(content);
    row.appendChild(closeBtn);
    el.appendChild(row);
    stack.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 4200);
  }

  // 2. Hiển thị thông báo lỗi cho từng trường nhập liệu
  function setFieldError(inputOrId, msg) {
    var input = typeof inputOrId === 'string' ? document.getElementById(inputOrId) : inputOrId;
    var errId = typeof inputOrId === 'string' ? (inputOrId + '-err') : (input && input.id ? input.id + '-err' : '');
    var errEl = errId ? document.getElementById(errId) : null;

    if (input) {
      input.classList.toggle('border-error', !!msg);
      input.classList.toggle('border-outline', !msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.hidden = !msg;
    }
    return !msg;
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val || '').trim());
  }

  function isValidPhone(val) {
    var cleaned = String(val || '').replace(/[\s.-]/g, '');
    return /^(0|\+?84)?[35789][0-9]{8}$/.test(cleaned);
  }

  function formatPhoneDisplay(val) {
    var cleaned = String(val || '').replace(/[^\d+]/g, '');
    if (cleaned.indexOf('+84') === 0) return '+84 ' + cleaned.slice(3);
    if (cleaned.indexOf('0') === 0) return '+84 ' + cleaned.slice(1);
    return '+84 ' + cleaned;
  }

  function maskContact(val) {
    var s = String(val || '').trim();
    if (!s) return 'khoi***@ctu.edu.vn';
    if (s.indexOf('@') > -1) {
      var parts = s.split('@');
      var name = parts[0];
      var head = name.slice(0, Math.min(4, Math.max(2, Math.floor(name.length / 2))));
      return head + '***@' + parts[1];
    }
    var digits = s.replace(/\D/g, '');
    if (digits.length >= 6) return digits.slice(0, 3) + '****' + digits.slice(-3);
    return s;
  }

  // 3. Đánh giá độ mạnh mật khẩu
  function evalPassword(pw) {
    var s = String(pw || '');
    var checks = {
      len: s.length >= 8,
      upper: /[A-ZÀ-Ỹ]/.test(s),
      num: /[0-9]/.test(s),
      sym: /[^A-Za-z0-9À-ỹ]/.test(s)
    };
    var score = (checks.len ? 1 : 0) + (checks.upper ? 1 : 0) + (checks.num ? 1 : 0) + (checks.sym ? 1 : 0);
    return { score: score, checks: checks };
  }

  // Cập nhật thanh đo độ mạnh mật khẩu nếu trang có [data-pw-meter]
  document.querySelectorAll('[data-pw-meter]').forEach(function (meter) {
    var input = document.getElementById(meter.dataset.pwMeter);
    if (!input) return;
    var label = meter.querySelector('[data-pw-label]');
    var textMap = ['Chưa nhập', 'Yếu', 'Trung bình', 'Khá tốt', 'Rất mạnh'];
    function updateMeter() {
      var res = evalPassword(input.value);
      meter.setAttribute('data-score', String(res.score));
      if (label) label.textContent = input.value ? textMap[res.score] : 'Chưa nhập';
    }
    input.addEventListener('input', updateMeter);
    updateMeter();
  });

  // 4. Bật/tắt hiện mật khẩu cho các nút [data-pw-toggle]
  document.querySelectorAll('[data-pw-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.dataset.pwToggle);
      if (!target) return;
      var show = target.type === 'password';
      target.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      var icon = btn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = show ? 'visibility_off' : 'visibility';
    });
  });

  // 5. Bộ đếm ngược OTP 60 giây dùng chung cho toàn bộ trang Auth
  function attachCountdown(btn, options) {
    if (!btn) return null;
    var opts = options || {};
    var duration = Number(opts.seconds || btn.dataset.otpSeconds || 60);
    var defaultLabel = opts.defaultLabel || btn.dataset.otpDefaultLabel || 'Gửi lại mã';
    var prefix = opts.prefix || btn.dataset.otpPrefix || 'Gửi lại';
    var timerSpan = opts.timerSpan || null;
    var iv = null;

    function start(sec) {
      if (iv) clearInterval(iv);
      var left = Number(sec || duration);
      btn.disabled = true;
      btn.classList.add('opacity-60', 'cursor-not-allowed');

      function renderTick() {
        if (timerSpan) {
          timerSpan.textContent = left > 0 ? (left + 's') : 'Sẵn sàng';
        } else {
          var targetText = btn.querySelector('[data-otp-btn-label]') || btn;
          targetText.textContent = left > 0 ? (prefix + ' (' + left + 's)') : defaultLabel;
        }
      }

      renderTick();
      iv = setInterval(function () {
        left -= 1;
        if (left <= 0) {
          clearInterval(iv);
          iv = null;
          btn.disabled = false;
          btn.classList.remove('opacity-60', 'cursor-not-allowed');
        }
        renderTick();
      }, 1000);
    }

    return {
      start: start,
      stop: function () {
        if (iv) clearInterval(iv);
        iv = null;
        btn.disabled = false;
        btn.classList.remove('opacity-60', 'cursor-not-allowed');
      }
    };
  }

  // Tự động gắn đếm ngược cho các nút [data-otp-resend]
  var resendControllers = {};
  document.querySelectorAll('[data-otp-resend]').forEach(function (btn, index) {
    var key = btn.id || ('otp-resend-' + index);
    var timerSpan = btn.dataset.otpTimer ? document.getElementById(btn.dataset.otpTimer) : null;
    var ctrl = attachCountdown(btn, {
      seconds: Number(btn.dataset.otpSeconds || 60),
      defaultLabel: btn.dataset.otpDefaultLabel || btn.textContent.trim(),
      prefix: btn.dataset.otpPrefix || 'Gửi lại',
      timerSpan: timerSpan
    });
    resendControllers[key] = ctrl;

    if (btn.dataset.otpAutostart === 'true') {
      ctrl.start(Number(btn.dataset.otpSeconds || 60));
    }

    btn.addEventListener('click', function () {
      var sourceId = btn.dataset.otpSource;
      var channel = btn.dataset.otpChannel || 'email';
      var sourceEl = sourceId ? document.getElementById(sourceId) : null;

      if (sourceEl) {
        var val = sourceEl.value.trim();
        var valid = channel === 'sms' ? isValidPhone(val) : isValidEmail(val);
        if (!valid) {
          setFieldError(sourceEl, channel === 'sms'
            ? 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (ví dụ: 0912345678).'
            : 'Vui lòng nhập địa chỉ email hợp lệ để nhận mã OTP.');
          sourceEl.focus();
          return;
        }
        setFieldError(sourceEl, '');
        sessionStorage.setItem('wiki-demo-contact', channel === 'sms' ? formatPhoneDisplay(val) : val);
        sessionStorage.setItem('wiki-demo-channel', channel);
      }

      var statusEl = btn.dataset.otpStatus ? document.getElementById(btn.dataset.otpStatus) : null;
      if (statusEl && sourceEl) {
        var targetTxt = channel === 'sms' ? formatPhoneDisplay(sourceEl.value.trim()) : sourceEl.value.trim();
        statusEl.textContent = 'Đã gửi mã OTP mới tới ' + targetTxt + ' · Có hiệu lực trong 05:00.';
      }

      showToast(
        channel === 'link' ? 'Đã gửi lại liên kết khôi phục' : 'Đã gửi mã OTP 6 chữ số',
        'Vui lòng kiểm tra ' + (channel === 'sms' ? 'tin nhắn SMS trên điện thoại.' : 'hộp thư đến của bạn.')
      );
      ctrl.start(Number(btn.dataset.otpSeconds || 60));
    });
  });

  // 6. Khởi tạo bộ 6 ô OTP tự động chuyển tiêu điểm, dán mã và xóa lùi
  function initOtpGrid(gridEl) {
    if (!gridEl) return { getValue: function () { return ''; }, clear: function () {}, fillSample: function () {} };
    var boxes = Array.prototype.slice.call(gridEl.querySelectorAll('input'));

    function syncVisual() {
      boxes.forEach(function (b) {
        b.classList.toggle('border-primary', !!b.value);
        b.classList.toggle('border-outline', !b.value);
      });
    }

    boxes.forEach(function (box, idx) {
      box.addEventListener('input', function () {
        var clean = box.value.replace(/\D/g, '');
        if (clean.length > 1) {
          clean.slice(0, boxes.length).split('').forEach(function (ch, j) {
            if (boxes[j]) boxes[j].value = ch;
          });
          var focusIdx = Math.min(clean.length - 1, boxes.length - 1);
          boxes[focusIdx].focus();
        } else {
          box.value = clean;
          if (clean && boxes[idx + 1]) {
            boxes[idx + 1].focus();
          }
        }
        syncVisual();
      });

      box.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !box.value && boxes[idx - 1]) {
          boxes[idx - 1].value = '';
          boxes[idx - 1].focus();
          syncVisual();
        } else if (e.key === 'ArrowLeft' && boxes[idx - 1]) {
          e.preventDefault();
          boxes[idx - 1].focus();
        } else if (e.key === 'ArrowRight' && boxes[idx + 1]) {
          e.preventDefault();
          boxes[idx + 1].focus();
        }
      });

      box.addEventListener('paste', function (e) {
        var clip = (e.clipboardData || window.clipboardData);
        if (!clip) return;
        var text = clip.getData('text').replace(/\D/g, '');
        if (!text) return;
        e.preventDefault();
        text.slice(0, boxes.length).split('').forEach(function (ch, j) {
          if (boxes[j]) boxes[j].value = ch;
        });
        boxes[Math.min(text.length, boxes.length) - 1].focus();
        syncVisual();
      });
    });

    syncVisual();
    return {
      getValue: function () {
        return boxes.map(function (b) { return b.value.replace(/\D/g, ''); }).join('');
      },
      clear: function () {
        boxes.forEach(function (b) { b.value = ''; });
        syncVisual();
        if (boxes[0]) boxes[0].focus();
      },
      fillSample: function (code) {
        String(code || '123456').replace(/\D/g, '').slice(0, boxes.length).split('').forEach(function (ch, j) {
          if (boxes[j]) boxes[j].value = ch;
        });
        syncVisual();
      }
    };
  }

  var otpGrids = {};
  document.querySelectorAll('[data-otp-grid]').forEach(function (gridEl, idx) {
    var key = gridEl.id || ('grid-' + idx);
    otpGrids[key] = initOtpGrid(gridEl);
  });

  // Lọc chỉ cho nhập chữ số trên các ô OTP đơn 6 số [data-otp-single]
  document.querySelectorAll('[data-otp-single]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 6);
    });
  });

  // 7. Hỗ trợ áp dụng vai trò + lưu thông tin phiên + điều hướng
  function applyDemoSession(roleId, customContact) {
    var normalized = (window.WIKI_ROLES && typeof window.WIKI_ROLES.setRole === 'function')
      ? window.WIKI_ROLES.setRole(roleId)
      : roleId;
    try {
      localStorage.setItem('wiki_role_v1', normalized);
      localStorage.setItem('wiki-demo-role', normalized);
    } catch (_) {
      // Bỏ qua nếu môi trường chặn storage
    }

    var profile = (window.WIKI_MANIFEST && typeof window.WIKI_MANIFEST.getUserProfile === 'function')
      ? window.WIKI_MANIFEST.getUserProfile(normalized)
      : null;

    if (customContact) {
      sessionStorage.setItem('wiki-demo-contact', customContact);
    } else if (profile) {
      sessionStorage.setItem('wiki-demo-contact', profile.email);
      sessionStorage.setItem('wiki-demo-name', profile.fullName);
    }
    return { roleId: normalized, profile: profile };
  }

  function resolveLandingByRole(roleId) {
    if (roleId === 'admin' || roleId === 'director') return 'portal.html';
    return 'explore.html';
  }

  // Kiểm tra đường dẫn điều hướng nội bộ an toàn (chống Open Redirect / XSS)
  function sanitizeAuthTarget(target, fallback) {
    var s = String(target || '').trim();
    if (/^[a-z0-9-]+\.html(?:[?#][a-z0-9_=&%-]*)?$/i.test(s)) {
      return s;
    }
    return fallback || 'explore.html';
  }

  // Nút đăng nhập nhanh theo 5 vai trò trên login.html
  document.querySelectorAll('[data-quick-role]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var roleId = btn.dataset.quickRole;
      var target = sanitizeAuthTarget(btn.dataset.quickTarget, resolveLandingByRole(roleId));
      var res = applyDemoSession(roleId);
      var roleName = res.profile ? res.profile.fullName : roleId;
      showToast('Đã chuyển sang vai trò ' + roleName, 'Đang mở không gian làm việc theo phân quyền RBAC...');
      setTimeout(function () {
        window.location.href = target;
      }, 450);
    });
  });

  // 8. Nút SSO mẫu (Google / Facebook / ORCID)
  document.querySelectorAll('[data-sso]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var provider = btn.dataset.sso;
      var currentRole = (window.WIKI_ROLES && window.WIKI_ROLES.getRole()) || 'guest';
      var nextRole = currentRole === 'guest' ? 'member' : currentRole;
      applyDemoSession(nextRole, provider.toLowerCase() + '@vien-sinhhoc.vn');
      showToast(
        'Xác thực ' + provider + ' thành công (Mẫu)',
        'Phiên đã kích hoạt quyền Thành viên. Đang chuyển tới Danh mục loài...'
      );
      setTimeout(function () {
        window.location.href = 'explore.html';
      }, 650);
    });
  });

  // 10. Trang Đăng nhập (Email & Mật khẩu)
  var loginPassForm = document.getElementById('auth-login-pass-form');
  if (loginPassForm) {
    loginPassForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailEl = document.getElementById('login-email');
      var passEl = document.getElementById('login-password');
      var email = emailEl ? emailEl.value.trim() : '';
      var pass = passEl ? passEl.value : '';

      var ok1 = setFieldError(emailEl, isValidEmail(email) ? '' : 'Vui lòng nhập địa chỉ email hợp lệ.');
      var ok2 = setFieldError(passEl, pass.length >= 6 ? '' : 'Mật khẩu phải có tối thiểu 6 ký tự.');
      if (!ok1 || !ok2) return;

      var lowered = email.toLowerCase();
      var inferredRole = 'member';
      if (lowered.indexOf('vientruong') !== -1 || lowered.indexOf('director') !== -1) inferredRole = 'director';
      else if (lowered.indexOf('admin') !== -1 || lowered.indexOf('quocbao') !== -1) inferredRole = 'admin';
      else if (lowered.indexOf('chuyengia') !== -1 || lowered.indexOf('expert') !== -1 || lowered.indexOf('thaonguyen') !== -1) inferredRole = 'expert';

      applyDemoSession(inferredRole, email);
      showToast('Đăng nhập thành công', 'Chào mừng ' + email + ' đến với Biosphere Wiki ĐBSCL.');
      setTimeout(function () {
        window.location.href = resolveLandingByRole(inferredRole);
      }, 500);
    });
  }

  // 11. Trang Đăng nhập bằng Email OTP / Số điện thoại OTP
  var loginOtpForm = document.getElementById('auth-login-otp-form');
  if (loginOtpForm) {
    loginOtpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var channel = loginOtpForm.dataset.otpChannel || 'email';
      var contactEl = document.getElementById('login-otp-contact');
      var codeEl = document.getElementById('login-otp-code');
      var contactVal = contactEl ? contactEl.value.trim() : '';
      var codeVal = codeEl ? codeEl.value.replace(/\D/g, '') : '';

      var ok1 = setFieldError(
        contactEl,
        (channel === 'sms' ? isValidPhone(contactVal) : isValidEmail(contactVal))
          ? ''
          : (channel === 'sms' ? 'Số điện thoại Việt Nam chưa hợp lệ.' : 'Địa chỉ email chưa hợp lệ.')
      );
      var ok2 = setFieldError(codeEl, codeVal.length === 6 ? '' : 'Vui lòng nhập đủ 6 chữ số OTP.');
      if (!ok1 || !ok2) return;

      var currentRole = (window.WIKI_ROLES && window.WIKI_ROLES.getRole()) || 'guest';
      var nextRole = currentRole === 'guest' ? 'member' : currentRole;
      applyDemoSession(nextRole, channel === 'sms' ? formatPhoneDisplay(contactVal) : contactVal);
      showToast('Xác thực OTP thành công', 'Đang mở không gian tra cứu Biosphere Wiki ĐBSCL...');
      setTimeout(function () {
        window.location.href = resolveLandingByRole(nextRole);
      }, 500);
    });
  }

  // 12. Trang Đăng ký (Email & Mật khẩu)
  var regPassForm = document.getElementById('auth-register-pass-form');
  if (regPassForm) {
    regPassForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('reg-name');
      var emailEl = document.getElementById('reg-email');
      var passEl = document.getElementById('reg-password');
      var confirmEl = document.getElementById('reg-confirm');
      var termsEl = document.getElementById('reg-terms');
      var termsErr = document.getElementById('reg-terms-err');

      var name = nameEl ? nameEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var pass = passEl ? passEl.value : '';
      var confirm = confirmEl ? confirmEl.value : '';
      var termsOk = !!(termsEl && termsEl.checked);

      var ok = true;
      ok = setFieldError(nameEl, name.length >= 2 ? '' : 'Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).') && ok;
      ok = setFieldError(emailEl, isValidEmail(email) ? '' : 'Vui lòng nhập địa chỉ email hợp lệ.') && ok;
      ok = setFieldError(passEl, pass.length >= 8 ? '' : 'Mật khẩu cần tối thiểu 8 ký tự.') && ok;
      ok = setFieldError(confirmEl, confirm === pass && confirm.length > 0 ? '' : 'Mật khẩu xác nhận chưa trùng khớp.') && ok;

      if (termsErr) {
        termsErr.textContent = termsOk ? '' : 'Bạn cần đồng ý tuân thủ Quy chuẩn dữ liệu mở và Đạo đức bảo tồn.';
        termsErr.hidden = termsOk;
      }
      if (!termsOk) ok = false;
      if (!ok) return;

      sessionStorage.setItem('wiki-demo-name', name);
      sessionStorage.setItem('wiki-demo-contact', email);
      sessionStorage.setItem('wiki-demo-channel', 'email');
      showToast('Đã tạo hồ sơ đăng ký', 'Hệ thống đã gửi mã xác thực 6 chữ số tới ' + email + '.');
      setTimeout(function () {
        window.location.href = 'verify-otp.html';
      }, 600);
    });
  }

  // 13. Trang Đăng ký qua Email OTP / SĐT OTP
  var regOtpForm = document.getElementById('auth-register-otp-form');
  if (regOtpForm) {
    regOtpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var channel = regOtpForm.dataset.otpChannel || 'email';
      var nameEl = document.getElementById('reg-otp-name');
      var contactEl = document.getElementById('reg-otp-contact');
      var codeEl = document.getElementById('reg-otp-code');

      var name = nameEl ? nameEl.value.trim() : '';
      var contact = contactEl ? contactEl.value.trim() : '';
      var code = codeEl ? codeEl.value.replace(/\D/g, '') : '';

      var ok = true;
      ok = setFieldError(nameEl, name.length >= 2 ? '' : 'Vui lòng nhập họ và tên đầy đủ.') && ok;
      ok = setFieldError(
        contactEl,
        (channel === 'sms' ? isValidPhone(contact) : isValidEmail(contact))
          ? ''
          : (channel === 'sms' ? 'Số điện thoại Việt Nam chưa hợp lệ.' : 'Địa chỉ email chưa hợp lệ.')
      ) && ok;
      ok = setFieldError(codeEl, code.length === 6 ? '' : 'Vui lòng nhập đủ 6 chữ số OTP.') && ok;
      if (!ok) return;

      sessionStorage.setItem('wiki-demo-name', name);
      sessionStorage.setItem('wiki-demo-contact', channel === 'sms' ? formatPhoneDisplay(contact) : contact);
      sessionStorage.setItem('wiki-demo-channel', channel);
      applyDemoSession('member', channel === 'sms' ? formatPhoneDisplay(contact) : contact);
      showToast('Đăng ký tài khoản thành công', 'Tài khoản Thành viên đã kích hoạt. Đang chuyển tới Danh mục loài...');
      setTimeout(function () {
        window.location.href = 'explore.html';
      }, 600);
    });
  }

  // 14. Trang Quên mật khẩu (Email liên kết) -> Chuyển sang forgot-sent.html
  var forgotLinkForm = document.getElementById('auth-forgot-link-form');
  if (forgotLinkForm) {
    forgotLinkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailEl = document.getElementById('forgot-email');
      var email = emailEl ? emailEl.value.trim() : '';
      if (!setFieldError(emailEl, isValidEmail(email) ? '' : 'Vui lòng nhập địa chỉ email đã đăng ký hợp lệ.')) return;

      sessionStorage.setItem('wiki-demo-contact', email);
      showToast('Đã gửi liên kết khôi phục', 'Hướng dẫn đặt lại mật khẩu đã gửi tới ' + maskContact(email) + '.');
      setTimeout(function () {
        window.location.href = 'forgot-sent.html';
      }, 500);
    });
  }

  // 15. Trang Quên mật khẩu (Email OTP / Phone OTP) -> Đặt mật khẩu mới tại chỗ
  var forgotOtpForm = document.getElementById('auth-forgot-otp-form');
  if (forgotOtpForm) {
    var fChannel = forgotOtpForm.dataset.otpChannel || 'email';
    var fGrid = otpGrids['forgot-otp-grid'];
    var fOtpStage = document.getElementById('forgot-otp-stage');
    var fResetStage = document.getElementById('forgot-reset-stage');

    forgotOtpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var contactEl = document.getElementById('forgot-otp-contact');
      var errEl = document.getElementById('forgot-otp-code-err');
      var contact = contactEl ? contactEl.value.trim() : '';
      var code = fGrid ? fGrid.getValue() : '';

      var ok1 = setFieldError(
        contactEl,
        (fChannel === 'sms' ? isValidPhone(contact) : isValidEmail(contact))
          ? ''
          : (fChannel === 'sms' ? 'Vui lòng nhập số điện thoại hợp lệ.' : 'Vui lòng nhập địa chỉ email hợp lệ.')
      );
      var ok2 = code.length === 6;
      if (errEl) {
        errEl.textContent = ok2 ? '' : 'Vui lòng nhập đủ 6 chữ số OTP.';
        errEl.hidden = ok2;
      }
      if (!ok1 || !ok2) return;

      showToast('Mã OTP hợp lệ', 'Vui lòng thiết lập mật khẩu mới cho tài khoản của bạn.');
      if (fOtpStage && fResetStage) {
        fOtpStage.hidden = true;
        fResetStage.hidden = false;
      }
    });

    var forgotResetForm = document.getElementById('auth-forgot-reset-form');
    if (forgotResetForm) {
      forgotResetForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var p1El = document.getElementById('forgot-new-password');
        var p2El = document.getElementById('forgot-confirm-password');
        var p1 = p1El ? p1El.value : '';
        var p2 = p2El ? p2El.value : '';

        var ok1 = setFieldError(p1El, p1.length >= 8 ? '' : 'Mật khẩu mới phải có tối thiểu 8 ký tự.');
        var ok2 = setFieldError(p2El, p1 === p2 && p2.length > 0 ? '' : 'Mật khẩu xác nhận chưa trùng khớp.');
        if (!ok1 || !ok2) return;

        showToast('Đặt lại mật khẩu thành công', 'Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.');
        setTimeout(function () {
          window.location.href = 'login.html';
        }, 650);
      });
    }
  }

  // 16. Trang Đã gửi liên kết khôi phục (forgot-sent.html)
  var forgotSentTarget = document.getElementById('forgot-sent-target');
  if (forgotSentTarget) {
    var savedContact = sessionStorage.getItem('wiki-demo-contact') || 'khoi.nguyen@ctu.edu.vn';
    forgotSentTarget.textContent = maskContact(savedContact);
  }

  // 17. Trang Xác minh OTP chung (verify-otp.html)
  var verifyOtpForm = document.getElementById('verify-otp-form');
  if (verifyOtpForm) {
    var vContact = sessionStorage.getItem('wiki-demo-contact') || 'thaovy@gmail.com';
    var vChannel = sessionStorage.getItem('wiki-demo-channel') || 'email';
    var vTargetEl = document.getElementById('verify-target-display');
    var vBadgeEl = document.getElementById('verify-channel-badge');
    var vSwitchBtn = document.getElementById('verify-switch-channel');
    var vGrid = otpGrids['verify-otp-grid'];
    var vResendBtn = document.getElementById('verify-resend-btn');

    function syncVerifyHeader() {
      if (vTargetEl) vTargetEl.textContent = maskContact(vContact);
      if (vBadgeEl) vBadgeEl.textContent = vChannel === 'sms' ? 'SMS OTP · +84' : 'EMAIL OTP · 5 PHÚT';
      if (vSwitchBtn) vSwitchBtn.textContent = vChannel === 'sms' ? 'Nhận mã qua Email' : 'Nhận mã qua SMS';
    }
    syncVerifyHeader();

    var fillSampleBtn = document.getElementById('verify-fill-sample');
    if (fillSampleBtn && vGrid) {
      fillSampleBtn.addEventListener('click', function () {
        vGrid.fillSample('123456');
        var err = document.getElementById('verify-otp-err');
        if (err) { err.textContent = ''; err.hidden = true; }
      });
    }

    if (vSwitchBtn) {
      vSwitchBtn.addEventListener('click', function () {
        vChannel = vChannel === 'email' ? 'sms' : 'email';
        sessionStorage.setItem('wiki-demo-channel', vChannel);
        syncVerifyHeader();
        showToast('Đã chuyển kênh nhận mã', 'Mã OTP mới đã gửi qua ' + (vChannel === 'sms' ? 'tin nhắn SMS' : 'Email') + '.');
        if (vResendBtn && resendControllers[vResendBtn.id]) {
          resendControllers[vResendBtn.id].start(60);
        }
      });
    }

    verifyOtpForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = vGrid ? vGrid.getValue() : '';
      var err = document.getElementById('verify-otp-err');
      if (code.length !== 6) {
        if (err) {
          err.textContent = 'Vui lòng nhập đủ 6 chữ số OTP.';
          err.hidden = false;
        }
        return;
      }
      if (err) { err.textContent = ''; err.hidden = true; }

      var currentRole = (window.WIKI_ROLES && window.WIKI_ROLES.getRole()) || 'guest';
      if (currentRole === 'guest') {
        applyDemoSession('member', vContact);
      }
      var stageWrap = document.getElementById('verify-stage-wrap');
      var successWrap = document.getElementById('verify-success-wrap');
      var nameEl = document.getElementById('verify-welcome-name');
      if (nameEl) nameEl.textContent = sessionStorage.getItem('wiki-demo-name') || vContact;
      if (stageWrap) stageWrap.hidden = true;
      if (successWrap) successWrap.hidden = false;
      showToast('Kích hoạt tài khoản thành công', 'Tài khoản Thành viên (Member) của bạn đã sẵn sàng.');
    });
  }

  // 18. Cụm Xác minh danh tính 3 bước (verify-identity -> step2 -> step3)
  var VERIFY_ROLE_META = {
    'field-contributor': {
      title: 'Cộng tác viên thực địa',
      desc: 'Ghi nhận quan sát thực địa theo vùng, trường hoặc trạm địa phương (ABAC vùng).',
      badge: 'ABAC Vùng'
    },
    'student': {
      title: 'Học sinh / Sinh viên',
      desc: 'Tham gia thu thập tiêu bản học tập, BioBlitz trường học và tra cứu nâng cao.',
      badge: 'Học thuật · Trạm'
    },
    'teacher': {
      title: 'Giáo viên / Điều phối',
      desc: 'Tổ chức nhóm khảo sát thực địa lớp học và xác nhận sơ bộ mẫu vật sinh viên.',
      badge: 'Điều phối nhóm'
    },
    'community-verifier': {
      title: 'Kiểm chứng cộng đồng',
      desc: 'Hỗ trợ đối chiếu ảnh thực địa và gắn nhãn sơ bộ trước khi chuyển chuyên gia.',
      badge: 'Cộng đồng · BR-06'
    },
    'specialist': {
      title: 'Chuyên gia nhóm loài',
      desc: 'Thẩm định 4 mắt độc lập, xử lý khiếu nại định danh và xem tọa độ WGS84 theo vùng ABAC.',
      badge: 'Chuyên gia 4 mắt'
    },
    'partner': {
      title: 'Đối tác Viện / Trường',
      desc: 'Đồng bộ bộ dữ liệu Darwin Core, API chuyên sâu và kết nối trạm cảm biến vùng.',
      badge: 'Đối tác Viện'
    }
  };

  function readVerifyDraft() {
    try {
      var raw = sessionStorage.getItem(VERIFY_DRAFT_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeVerifyDraft(patch) {
    var next = Object.assign({}, readVerifyDraft(), patch);
    try {
      sessionStorage.setItem(VERIFY_DRAFT_KEY, JSON.stringify(next));
    } catch (_) {
      // Bỏ qua nếu bị chặn storage
    }
    return next;
  }

  // Bước 1: Chọn vai trò & Phạm vi ABAC
  var verifyStep1Form = document.getElementById('verify-step1-form');
  if (verifyStep1Form) {
    var roleRadios = verifyStep1Form.querySelectorAll('input[name="role"]');
    var roleTitleEl = document.getElementById('verify-role-title');
    var roleDescEl = document.getElementById('verify-role-desc');
    var roleBadgeEl = document.getElementById('verify-role-badge');
    var regionSelect = document.getElementById('verify-region-select');
    var taxonSelect = document.getElementById('verify-taxon-select');

    var draft1 = readVerifyDraft();
    if (draft1.roleKey) {
      roleRadios.forEach(function (r) { r.checked = r.value === draft1.roleKey; });
    }
    if (draft1.region && regionSelect) regionSelect.value = draft1.region;
    if (draft1.taxon && taxonSelect) taxonSelect.value = draft1.taxon;

    function syncRoleBox() {
      var selected = verifyStep1Form.querySelector('input[name="role"]:checked');
      var key = selected ? selected.value : 'field-contributor';
      var meta = VERIFY_ROLE_META[key] || VERIFY_ROLE_META['field-contributor'];
      if (roleTitleEl) roleTitleEl.textContent = meta.title;
      if (roleDescEl) roleDescEl.textContent = meta.desc;
      if (roleBadgeEl) roleBadgeEl.textContent = meta.badge;
      writeVerifyDraft({
        roleKey: key,
        roleTitle: meta.title,
        region: regionSelect ? regionSelect.value : 'Cần Thơ & Hậu Giang',
        taxon: taxonSelect ? taxonSelect.value : 'Tất cả nhóm loài'
      });
    }

    roleRadios.forEach(function (r) { r.addEventListener('change', syncRoleBox); });
    if (regionSelect) regionSelect.addEventListener('change', syncRoleBox);
    if (taxonSelect) taxonSelect.addEventListener('change', syncRoleBox);
    syncRoleBox();

    verifyStep1Form.addEventListener('submit', function (e) {
      e.preventDefault();
      syncRoleBox();
      window.location.href = 'verify-identity-step2.html';
    });
  }

  // Bước 2: Đơn vị & Minh chứng (Kéo thả + Xem trước ảnh)
  var verifyStep2Form = document.getElementById('verify-step2-form');
  if (verifyStep2Form) {
    var d2 = readVerifyDraft();
    var sumRole = document.getElementById('verify-sum-role');
    var sumScope = document.getElementById('verify-sum-scope');
    if (sumRole && d2.roleTitle) sumRole.textContent = d2.roleTitle;
    if (sumScope && (d2.region || d2.taxon)) {
      sumScope.textContent = '· ' + (d2.region || 'Cần Thơ & Hậu Giang') + ' · ' + (d2.taxon || 'Tất cả nhóm loài');
    }

    var orgEl = document.getElementById('verify-org');
    var titleEl = document.getElementById('verify-title');
    var idNumEl = document.getElementById('verify-id-number');
    var workEmailEl = document.getElementById('verify-work-email');

    if (orgEl && d2.org) orgEl.value = d2.org;
    if (titleEl && d2.jobTitle) titleEl.value = d2.jobTitle;
    if (idNumEl && d2.idNumber) idNumEl.value = d2.idNumber;
    if (workEmailEl && d2.workEmail) workEmailEl.value = d2.workEmail;

    var dropzone = document.getElementById('verify-dropzone');
    var fileInput = document.getElementById('verify-file-input');
    var fileNameEl = document.getElementById('verify-file-name');
    var fileSizeEl = document.getElementById('verify-file-size');
    var fileStatusEl = document.getElementById('verify-file-status');
    var previewBox = document.getElementById('verify-preview-box');
    var previewImg = document.getElementById('verify-preview-img');
    var selectedFileName = d2.fileName || 'the_cong_tac_ctu_2026.pdf';
    var selectedFileSize = d2.fileSize || '1.2 MB';
    var activeObjectUrl = null;

    if (fileNameEl) fileNameEl.textContent = selectedFileName;
    if (fileSizeEl) fileSizeEl.textContent = selectedFileSize;

    function formatSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function handleEvidenceFile(file) {
      if (!file) return;
      var extOk = /\.(pdf|jpe?g|png)$/i.test(file.name);
      if (!extOk) {
        showToast('Định dạng tệp chưa hỗ trợ', 'Chỉ chấp nhận tệp PDF, JPG hoặc PNG.', true);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('Tệp vượt quá 5MB', 'Vui lòng chọn tài liệu minh chứng có dung lượng tối đa 5MB.', true);
        return;
      }
      selectedFileName = file.name;
      selectedFileSize = formatSize(file.size);
      if (fileNameEl) fileNameEl.textContent = selectedFileName;
      if (fileSizeEl) fileSizeEl.textContent = selectedFileSize;
      if (fileStatusEl) fileStatusEl.textContent = 'Đã tải lên';

      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }
      if (/^image\/(jpeg|png|jpg)$/i.test(file.type) && previewBox && previewImg) {
        activeObjectUrl = URL.createObjectURL(file);
        previewImg.src = activeObjectUrl;
        previewImg.alt = 'Xem trước minh chứng: ' + file.name;
        previewBox.hidden = false;
      } else if (previewBox) {
        previewBox.hidden = true;
      }
      showToast('Đã đính kèm minh chứng', file.name + ' (' + selectedFileSize + ') sẵn sàng đối chiếu.');
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files[0]) handleEvidenceFile(fileInput.files[0]);
      });
    }

    if (dropzone) {
      ['dragenter', 'dragover'].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) {
          e.preventDefault();
          dropzone.classList.add('border-primary', 'bg-surface-card');
        });
      });
      ['dragleave', 'drop'].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) {
          e.preventDefault();
          dropzone.classList.remove('border-primary', 'bg-surface-card');
        });
      });
      dropzone.addEventListener('drop', function (e) {
        var files = e.dataTransfer && e.dataTransfer.files;
        if (files && files[0]) handleEvidenceFile(files[0]);
      });
    }

    verifyStep2Form.addEventListener('submit', function (e) {
      e.preventDefault();
      var org = orgEl ? orgEl.value.trim() : '';
      var jobTitle = titleEl ? titleEl.value.trim() : '';
      var idNum = idNumEl ? idNumEl.value.trim() : '';
      var workEmail = workEmailEl ? workEmailEl.value.trim() : '';

      var ok1 = setFieldError(orgEl, org.length >= 2 ? '' : 'Vui lòng nhập tên đơn vị công tác hoặc trường học.');
      var ok2 = setFieldError(idNumEl, idNum.length >= 4 ? '' : 'Vui lòng nhập số CCCD, mã thẻ hoặc ORCID.');
      var ok3 = true;
      if (workEmail) {
        ok3 = setFieldError(workEmailEl, isValidEmail(workEmail) ? '' : 'Email công vụ chưa đúng định dạng.');
      } else {
        setFieldError(workEmailEl, '');
      }
      if (!ok1 || !ok2 || !ok3) return;

      writeVerifyDraft({
        org: org,
        jobTitle: jobTitle || 'Nghiên cứu viên',
        idNumber: idNum,
        workEmail: workEmail,
        fileName: selectedFileName,
        fileSize: selectedFileSize
      });
      window.location.href = 'verify-identity-step3.html';
    });
  }

  // Bước 3: Cam kết COI & Gửi hồ sơ thẩm định
  var verifyStep3Form = document.getElementById('verify-step3-form');
  if (verifyStep3Form) {
    var d3 = readVerifyDraft();
    var revRole = document.getElementById('verify-review-role');
    var revScope = document.getElementById('verify-review-scope');
    var revOrg = document.getElementById('verify-review-org');
    var revId = document.getElementById('verify-review-id');

    if (revRole && d3.roleTitle) revRole.textContent = d3.roleTitle;
    if (revScope && (d3.region || d3.taxon)) {
      revScope.textContent = (d3.region || 'Cần Thơ & Hậu Giang') + ' · ' + (d3.taxon || 'Tất cả nhóm loài');
    }
    if (revOrg && d3.org) {
      revOrg.textContent = d3.org + (d3.jobTitle ? (' · ' + d3.jobTitle) : '');
    }
    if (revId && (d3.idNumber || d3.fileName)) {
      revId.textContent = (d3.idNumber || '09209800xxxx') + ' · ' + (d3.fileName || 'the_cong_tac_ctu_2026.pdf');
    }

    verifyStep3Form.addEventListener('submit', function (e) {
      e.preventDefault();
      var coi1 = document.getElementById('verify-coi-1');
      var coi2 = document.getElementById('verify-coi-2');
      var errEl = document.getElementById('verify-coi-err');

      if (!(coi1 && coi1.checked && coi2 && coi2.checked)) {
        if (errEl) {
          errEl.textContent = 'Bạn cần đánh dấu xác nhận cả hai cam kết đạo đức dữ liệu & COI.';
          errEl.hidden = false;
        }
        return;
      }
      if (errEl) { errEl.textContent = ''; errEl.hidden = true; }

      var noteEl = document.getElementById('verify-coi-note');
      var payload = Object.assign({}, d3, {
        note: noteEl ? noteEl.value.trim() : '',
        submittedAt: new Date().toISOString(),
        status: 'Chờ hội đồng thẩm định (24–48 giờ)'
      });
      try {
        localStorage.setItem(VERIFY_SUBMITTED_KEY, JSON.stringify(payload));
      } catch (_) {
        // Bỏ qua nếu chặn storage
      }

      // Nâng phiên demo lên tối thiểu Member để có thể mở profile.html ngay sau khi gửi hồ sơ
      var currentRole = (window.WIKI_ROLES && window.WIKI_ROLES.getRole()) || 'guest';
      if (currentRole === 'guest') {
        applyDemoSession('member', d3.workEmail || 'khoa.nguyen@ctu.edu.vn');
      }

      var formWrap = document.getElementById('verify-step3-form-wrap');
      var doneWrap = document.getElementById('verify-step3-success');
      if (formWrap) formWrap.hidden = true;
      if (doneWrap) doneWrap.hidden = false;
      showToast('Đã gửi hồ sơ xác minh danh tính', 'Hồ sơ của bạn đang được đối chiếu và cấp quyền Member xem trước.');
    });
  }
})();
