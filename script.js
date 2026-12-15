(function () {
  'use strict';

  /* =====================================================================
     [설정] 관심고객 등록·방문예약 알림 연동
     ---------------------------------------------------------------------
     신청 버튼을 누르면 별도 절차 없이 담당 메일로 예약 내용이 자동 전송되고,
     방문자에게는 완료 안내 창이 표시됩니다.
     ===================================================================== */
  var NOTIFICATION_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyAYxWrnKOfKm80mg0H-g2mHyw7LARbAmCsqJEgHjDoFHV6Yhil_04QSLHeY1WFv7UA6g/exec';
  var SALES_PHONE = '1800-6589';
  var AGENCY_SUBJECT = '[첨단3지구 호반써밋] 관심고객 등록·방문예약 신청';

  /* ---------------- 헤더 ---------------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 8) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- 모바일 메뉴 ---------------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');

  function closeNav() {
    document.body.classList.remove('nav-open');
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = !document.body.classList.contains('nav-open');
      document.body.classList.toggle('nav-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      a.addEventListener('click', closeNav);
    });
  }
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024) closeNav();
  });

  /* ---------------- 라이트박스 ---------------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbOpen = document.getElementById('lbOpen');
  var lbCloseBtn = document.getElementById('lbClose');
  var lbTrigger = null;

  function openLightbox(btn) {
    var src = btn.getAttribute('data-lightbox');
    if (!src || !lightbox) return;
    var inner = btn.querySelector('img');
    lbImg.src = src;
    lbImg.alt = inner ? inner.alt : '';
    lbCap.textContent = btn.getAttribute('data-caption') || (inner ? inner.alt : '');
    lbOpen.href = btn.getAttribute('data-full') || src;
    lbImg.classList.remove('lb-up');
    if (lbImg.naturalWidth && lbImg.naturalWidth < window.innerWidth * 0.6) lbImg.classList.add('lb-up');
    lbTrigger = btn;
    lightbox.hidden = false;
    document.body.classList.add('lb-open');
    lbCloseBtn.focus();
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.removeAttribute('src');
    lbImg.classList.remove('lb-up');
    document.body.classList.remove('lb-open');
    if (lbTrigger && lbTrigger.focus) lbTrigger.focus();
    lbTrigger = null;
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-lightbox]'), function (btn) {
    btn.addEventListener('click', function () { openLightbox(btn); });
  });
  if (lbCloseBtn) lbCloseBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ---------------- 맨 위로 ---------------- */
  var toTop = document.getElementById('toTop');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- 연락처 자동 포맷 ---------------- */
  function formatPhone(raw) {
    var d = String(raw).replace(/[^0-9]/g, '').slice(0, 11);
    if (!d) return '';
    if (d.indexOf('02') === 0) {
      if (d.length <= 2) return d;
      if (d.length <= 5) return d.slice(0, 2) + '-' + d.slice(2);
      if (d.length <= 9) return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
      return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6, 10);
    }
    if (d.indexOf('15') === 0 || d.indexOf('16') === 0 || d.indexOf('18') === 0) {
      if (d.length <= 4) return d;
      return d.slice(0, 4) + '-' + d.slice(4, 8);
    }
    if (d.length <= 3) return d;
    if (d.length <= 7) return d.slice(0, 3) + '-' + d.slice(3);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7, 11);
  }

  /* ---------------- 입력 필드 ---------------- */
  var form = document.getElementById('reserveForm');
  var nameInput = document.getElementById('nameInput');
  var phoneInput = document.getElementById('phoneInput');
  var dateInput = document.getElementById('dateInput');
  var timeInput = document.getElementById('timeInput');
  var consentCheck = document.getElementById('consentCheck');
  var submitBtn = document.getElementById('submitBtn');
  var policyToggle = document.getElementById('policyToggle');
  var policyPanel = document.getElementById('policyPanel');

  /* ---------------- 방문 일시 선택지 (오늘부터 21일) ---------------- */
  var WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function fillVisitDates() {
    if (!dateInput) return;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    for (var i = 0; i < 21; i++) {
      var d = new Date(today.getTime());
      d.setDate(today.getDate() + i);
      var opt = document.createElement('option');
      opt.value = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      opt.textContent = (i === 0 ? '오늘 · ' : i === 1 ? '내일 · ' : '') +
        (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + WEEKDAY[d.getDay()] + ')';
      dateInput.appendChild(opt);
    }
  }
  fillVisitDates();

  function visitDateLabel() {
    if (!dateInput || !dateInput.value) return '';
    var opt = dateInput.options[dateInput.selectedIndex];
    return opt ? opt.textContent.replace('오늘 · ', '').replace('내일 · ', '').trim() : dateInput.value;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      var el = phoneInput;
      var caret = el.selectionStart || 0;
      var digitsBefore = el.value.slice(0, caret).replace(/[^0-9]/g, '').length;
      var formatted = formatPhone(el.value);
      el.value = formatted;

      var pos = 0;
      var seen = 0;
      while (pos < formatted.length && seen < digitsBefore) {
        if (/[0-9]/.test(formatted.charAt(pos))) seen += 1;
        pos += 1;
      }
      try { el.setSelectionRange(pos, pos); } catch (err) { /* noop */ }
    });
    phoneInput.addEventListener('blur', function () {
      if (phoneInput.value.replace(/[^0-9]/g, '').length >= 9) hideError('errPhone');
    });
  }
  if (nameInput) {
    nameInput.addEventListener('input', function () {
      if (nameInput.value.trim().length >= 2) hideError('errName');
    });
  }
  if (consentCheck) {
    consentCheck.addEventListener('change', function () {
      if (consentCheck.checked) hideError('errConsent');
    });
  }
  if (policyToggle && policyPanel) {
    policyToggle.addEventListener('click', function () {
      var open = policyPanel.hidden;
      policyPanel.hidden = !open;
      policyToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      policyToggle.textContent = open ? '(접기)' : '(자세히 보기)';
    });
  }

  /* ---------------- 오류 표시 ---------------- */
  function showError(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }
  function hideError(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
  }
  function clearErrors() {
    hideError('errName');
    hideError('errPhone');
    hideError('errConsent');
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    if (phoneInput) phoneInput.removeAttribute('aria-invalid');
  }

  /* ---------------- 알림 전송 ---------------- */
  var SEND_TIMEOUT = 30000;

  function postNotification(payload) {
    return fetch(NOTIFICATION_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.text().then(function (raw) {
        var data = null;
        try { data = raw ? JSON.parse(raw) : null; } catch (err) { data = null; }

        if (res.ok && data && (data.success === true || data.success === 'true')) {
          return { status: 'sent' };
        }
        var message = data && data.message ? String(data.message) : '';
        return {
          status: 'failed',
          reason: /activat/i.test(message) ? 'activation' : 'http',
          detail: 'HTTP ' + res.status
        };
      });
    }).catch(function (err) {
      return {
        status: 'failed',
        reason: (window.location && window.location.protocol === 'file:') ? 'file' : 'network',
        detail: String(err && err.message ? err.message : err)
      };
    });
  }

  function sendNotification(payload) {
    if (!NOTIFICATION_ENDPOINT) return Promise.resolve({ status: 'disabled' });
    var timer = null;
    var timedOut = new Promise(function (resolve) {
      timer = setTimeout(function () {
        resolve({ status: 'failed', reason: 'timeout', detail: 'timeout' });
      }, SEND_TIMEOUT);
    });
    var request = postNotification(payload).then(function (result) {
      clearTimeout(timer);
      return result;
    });
    return Promise.race([request, timedOut]);
  }

  /* ---------------- 확인 모달 ---------------- */
  var modal = document.getElementById('confirmModal');
  var modalTitle = document.getElementById('modalTitle');
  var modalSub = document.getElementById('modalSub');
  var modalIcon = document.getElementById('modalIcon');
  var modalInfo = document.getElementById('modalInfo');
  var modalConfirm = document.getElementById('modalConfirm');
  var modalCall = document.getElementById('modalCall');
  var modalDetails = document.getElementById('modalDetails');
  var modalNote = document.getElementById('modalNote');
  var modalCloseBtn = document.getElementById('modalClose');
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    modalCloseBtn.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalConfirm) modalConfirm.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) closeModal();
      if (lightbox && !lightbox.hidden) closeLightbox();
      closeNav();
      return;
    }
    if (!modal || modal.hidden) return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.filter.call(
        modal.querySelectorAll('a[href],button:not([disabled])'),
        function (el) { return !el.hidden; }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function renderModalDetails(payload) {
    var rows = [
      ['이름', payload['이름']],
      ['연락처', payload['연락처']]
    ];
    if (payload['방문일시'] && payload['방문일시'] !== '미지정') {
      rows.push(['방문 일시', payload['방문일시'] + (payload['방문시간'] && payload['방문시간'] !== '미지정' ? ' ' + payload['방문시간'] : '')]);
    }
    modalDetails.textContent = '';
    for (var i = 0; i < rows.length; i++) {
      var row = document.createElement('div');
      var dt = document.createElement('dt');
      var dd = document.createElement('dd');
      dt.textContent = rows[i][0];
      dd.textContent = rows[i][1];
      row.appendChild(dt);
      row.appendChild(dd);
      modalDetails.appendChild(row);
    }
  }

  function fallbackNote(result) {
    if (result.status === 'disabled') {
      return '자동 알림이 설정되어 있지 않아 예약 내용이 전달되지 않았습니다. ' + SALES_PHONE + '로 전화 주세요.';
    }
    if (result.reason === 'file') {
      return '이 페이지를 파일로 바로 열어 미리보기 중이라(file://) 브라우저 보안 정책이 자동 전송을 차단했습니다. 웹 주소로 열면 자동으로 전송됩니다. 지금 예약하시려면 ' + SALES_PHONE + '로 전화 주세요.';
    }
    if (result.reason === 'activation') {
      return '메일 알림 연동이 아직 활성화되지 않아 예약 내용이 자동으로 전달되지 않았습니다. ' + SALES_PHONE + '로 전화 주세요.';
    }
    return '네트워크 연결이 끊겼거나 전송이 차단되어 예약 내용이 자동으로 전달되지 않았습니다. ' + SALES_PHONE + '로 전화 주세요.';
  }

  function setModalState(result, payload) {
    renderModalDetails(payload);

    if (result.status === 'sent') {
      modalIcon.classList.remove('is-warn');
      modalTitle.textContent = '관심고객 등록이 완료되었습니다';
      modalSub.textContent = '담당자가 확인 후 바로 연락드려 방문 일정을 안내해 드리겠습니다.';
      modalNote.hidden = true;
      modalNote.textContent = '';
      modalInfo.textContent = '문의 ' + SALES_PHONE;
      modalInfo.hidden = false;
      modalCall.hidden = true;
      modalConfirm.textContent = '확인';
      modalConfirm.className = 'btn btn-ghost';
    } else {
      modalIcon.classList.add('is-warn');
      modalTitle.textContent = '관심고객 등록을 자동으로 접수하지 못했습니다';
      modalSub.textContent = '아래 번호로 연락 주시면 바로 등록해 드립니다.';
      modalNote.hidden = false;
      modalNote.textContent = fallbackNote(result);
      modalInfo.hidden = true;
      modalCall.hidden = false;
      modalConfirm.textContent = '닫기';
      modalConfirm.className = 'btn btn-ghost';
    }
  }

  /* ---------------- 제출 ---------------- */
  var submitting = false;

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitting) return;
      clearErrors();

      var name = nameInput.value.trim();
      var digits = phoneInput.value.replace(/[^0-9]/g, '');
      var ok = true;
      var firstBad = null;

      if (name.length < 2) {
        showError('errName', '이름을 2자 이상 입력해 주세요.');
        nameInput.setAttribute('aria-invalid', 'true');
        ok = false;
        firstBad = firstBad || nameInput;
      }

      if (digits.length < 9 || digits.length > 11) {
        showError('errPhone', '연락처를 정확히 입력해 주세요. (숫자 10~11자리)');
        phoneInput.setAttribute('aria-invalid', 'true');
        ok = false;
        firstBad = firstBad || phoneInput;
      }

      if (!consentCheck.checked) {
        showError('errConsent', '개인정보 수집·이용에 동의해 주세요.');
        ok = false;
        firstBad = firstBad || consentCheck;
      }

      if (!ok) {
        if (firstBad && firstBad.focus) firstBad.focus();
        return;
      }

      var visitDate = visitDateLabel();
      var visitTime = timeInput.value || '';

      var payload = {
        '이름': name,
        '연락처': formatPhone(digits),
        '방문일시': visitDate || '미지정',
        '방문시간': visitTime || '미지정',
        '개인정보동의': '동의',
        '_subject': AGENCY_SUBJECT,
        '_template': 'table',
        '_captcha': 'false',
        '접수페이지': '호반써밋 첨단3지구'
      };

      submitting = true;
      var originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = '등록 중…';

      sendNotification(payload).then(function (result) {
        submitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
        setModalState(result, payload);
        openModal();
        if (result.status === 'sent') {
          form.reset();
          clearErrors();
        }
      });
    });
  }

  /* ---------------- 등장 애니메이션 ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
})();
