/* =========================================================================
   호반써밋 첨단3지구 · script.js
   - 헤더 상태 / 모바일 메뉴 / 등장 애니메이션
   - 평면도 탭 + 확대 보기
   - 모델하우스 방문예약 폼 검증 · 전송(FormSubmit) · 결과 모달
   - PC 플로팅 / 모바일 하단 바 가림 처리
   ========================================================================= */
(function () {
  "use strict";

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var mqDesktop = window.matchMedia("(min-width: 901px)");
  var TEL = "1800-6589";
  var MAIL = "realnest@naver.com";
  var ENDPOINT = "https://formsubmit.co/ajax/" + encodeURIComponent(MAIL);

  /* ---------- 1. 헤더 스크롤 상태 ---------- */
  var hdr = $("#hdr");
  var autoCollapsed = false;
  var manualOpen = false;

  function collapseCard() {
    var fCard = $("#floatCard"), fTab = $("#floatTab");
    if (!fCard || !fTab) return;
    fCard.hidden = true;
    fTab.hidden = false;
    var fcClose = $("#fcClose");
    if (fcClose) fcClose.setAttribute("aria-expanded", "false");
  }
  function expandCard() {
    var fCard = $("#floatCard"), fTab = $("#floatTab");
    if (!fCard || !fTab) return;
    manualOpen = true;
    fCard.hidden = false;
    fTab.hidden = true;
    var fcClose = $("#fcClose");
    if (fcClose) {
      fcClose.setAttribute("aria-expanded", "true");
      fcClose.focus({ preventScroll: true });
    }
  }

  function onScroll() {
    if (hdr) hdr.classList.toggle("solid", window.scrollY > 40);
    if (!autoCollapsed && !manualOpen && window.scrollY > 260) {
      autoCollapsed = true;
      collapseCard();
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var fcCloseBtn = $("#fcClose");
  var fcTab = $("#floatTab");
  if (fcCloseBtn) fcCloseBtn.addEventListener("click", function () { manualOpen = false; collapseCard(); });
  if (fcTab) fcTab.addEventListener("click", expandCard);

  /* ---------- 2. 모바일 메뉴 ---------- */
  var mnavBtn = $("#mnavBtn");
  var mnav = $("#mnav");
  function closeNav() {
    if (!mnav || !mnavBtn) return;
    mnav.hidden = true;
    mnavBtn.setAttribute("aria-expanded", "false");
    mnavBtn.setAttribute("aria-label", "메뉴 열기");
  }
  if (mnavBtn && mnav) {
    mnavBtn.addEventListener("click", function () {
      var open = mnav.hidden;
      mnav.hidden = !open;
      mnavBtn.setAttribute("aria-expanded", open ? "true" : "false");
      mnavBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    $$("a", mnav).forEach(function (a) { a.addEventListener("click", closeNav); });
  }
  window.addEventListener("resize", function () { if (window.innerWidth > 1080) closeNav(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- 3. 등장 애니메이션 ---------- */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 4. 연락처 자동 하이픈 ---------- */
  var phone = $("#rPhone");
  if (phone) {
    phone.addEventListener("input", function () {
      var v = phone.value.replace(/[^0-9]/g, "").slice(0, 11);
      if (v.length < 4) phone.value = v;
      else if (v.length < 8) phone.value = v.slice(0, 3) + "-" + v.slice(3);
      else phone.value = v.slice(0, 3) + "-" + v.slice(3, 7) + "-" + v.slice(7);
    });
  }

  /* ---------- 5. 방문 희망일: 오늘부터 3주간 날짜 목록 ---------- */
  var dateEl = $("#rDate");
  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  function ymd(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  if (dateEl) {
    var base = new Date();
    base.setHours(0, 0, 0, 0);
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 21; i++) {
      var d = new Date(base.getTime() + i * 86400000);
      var o = document.createElement("option");
      o.value = ymd(d);
      o.textContent = (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + WEEK[d.getDay()] + ")" + (i === 0 ? " · 오늘" : i === 1 ? " · 내일" : "");
      frag.appendChild(o);
    }
    dateEl.appendChild(frag);
  }

  /* ---------- 6. 개인정보 내용 보기 ---------- */
  var more = $("#consentMore");
  var cbody = $("#consentBody");
  if (more && cbody) {
    more.addEventListener("click", function () {
      var open = cbody.classList.toggle("open");
      more.setAttribute("aria-expanded", open ? "true" : "false");
      more.textContent = open ? "접기" : "내용 보기";
    });
  }

  /* ---------- 7. 평면도 탭 ---------- */
  var planBtns = $$(".ptab-btn");
  var planImg = $("#planImg");
  var planPanel = $("#planPanel");
  var planLbImg = $("#planLbImg");
  var planLb = $("#planLb");

  function setPlan(btn) {
    if (!btn) return;
    planBtns.forEach(function (b) {
      var on = b === btn;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    var t = btn.getAttribute("data-type");
    var name = btn.getAttribute("data-name");
    var src = "assets/img/plan-" + t + ".jpg";
    if (planImg) {
      planImg.src = src;
      planImg.alt = name + " 평면도";
    }
    if (planLbImg) {
      planLbImg.src = src;
      planLbImg.alt = name + " 평면도 확대";
    }
    if (planPanel) planPanel.setAttribute("aria-labelledby", btn.id);
    var map = {
      planName: name,
      planBlk: btn.getAttribute("data-blk") + (btn.getAttribute("data-blk") === "A7BL" ? " · 5개 동" : " · 6개 동"),
      planNum: btn.getAttribute("data-num") + "세대",
      planJu: btn.getAttribute("data-ju") + "㎡",
      planGong: btn.getAttribute("data-gong") + "㎡",
      planPyeong: btn.getAttribute("data-pyeong") + "평"
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }
  if (planBtns.length) {
    planBtns.forEach(function (b) {
      b.addEventListener("click", function () { setPlan(b); });
      b.addEventListener("keydown", function (e) {
        var i = planBtns.indexOf(b);
        var next = null;
        if (e.key === "ArrowRight") next = planBtns[(i + 1) % planBtns.length];
        if (e.key === "ArrowLeft") next = planBtns[(i - 1 + planBtns.length) % planBtns.length];
        if (next) {
          e.preventDefault();
          next.focus();
          setPlan(next);
        }
      });
    });
  }

  /* ---------- 8. 평면도 확대 ---------- */
  var zoomBtn = $("#planZoom");
  var lastFocus = null;
  function openLb() {
    if (!planLb) return;
    lastFocus = document.activeElement;
    planLb.hidden = false;
    planLb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(function () { planLb.classList.add("open"); });
    var x = $(".lb-x", planLb);
    if (x) x.focus({ preventScroll: true });
  }
  function closeLb() {
    if (!planLb || planLb.hidden) return;
    planLb.classList.remove("open");
    planLb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    window.setTimeout(function () { planLb.hidden = true; }, 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  if (zoomBtn) zoomBtn.addEventListener("click", openLb);
  $$("[data-lb-close]").forEach(function (el) { el.addEventListener("click", closeLb); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && planLb && !planLb.hidden) closeLb();
  });

  /* ---------- 9. 플로팅 / 하단 바 가림 처리 ---------- */
  var mbar = $("#mbar");
  var reg = $("#reserve");
  var barTimer = null;

  function setBarHidden(hide) {
    if (!mbar) return;
    mbar.classList.toggle("is-hidden", !!hide);
    mbar.setAttribute("aria-hidden", hide ? "true" : "false");
    mbar.querySelectorAll("a").forEach(function (a) {
      if (hide) a.setAttribute("tabindex", "-1");
      else a.removeAttribute("tabindex");
    });
  }

  if (reg && "IntersectionObserver" in window) {
    var fCard = $("#floatCard");
    var regIO = new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting && entries[0].intersectionRatio > 0.06;
      if (fCard) fCard.classList.toggle("quiet", on);
      document.body.classList.toggle("at-form", on);
      if (mbar) setBarHidden(on);
    }, { threshold: [0, 0.06, 0.3], rootMargin: "0px 0px -8% 0px" });
    regIO.observe(reg);
  }

  if (reg && mbar) {
    reg.addEventListener("focusin", function () {
      if (window.innerWidth <= 900) {
        clearTimeout(barTimer);
        setBarHidden(true);
      }
    });
    reg.addEventListener("focusout", function () {
      clearTimeout(barTimer);
      barTimer = setTimeout(function () {
        var r = reg.getBoundingClientRect();
        var visible = r.top < window.innerHeight * 0.9 && r.bottom > 0;
        if (!visible) setBarHidden(false);
      }, 220);
    });
  }

  $$("a[href='#reserve']").forEach(function (a) {
    a.addEventListener("click", function () {
      closeNav();
      if (mqDesktop.matches) {
        setTimeout(function () {
          var n = $("#rName");
          if (n) n.focus({ preventScroll: true });
        }, 620);
      }
    });
  });

  /* ---------- 10. 모달 ---------- */
  var modal = $("#modal");
  var mBox = $("#modalBox");
  var mTitle = $("#mTitle");
  var mBody = $("#mBody");
  var mRows = $("#mRows");
  var modalFocus = null;

  function openModal(o) {
    if (!modal) return;
    modalFocus = document.activeElement;
    if (mBox) mBox.classList.toggle("fail", !o.ok);
    if (mTitle) mTitle.textContent = o.title;
    if (mBody) mBody.textContent = o.body || "";
    if (mRows) {
      if (o.rows && o.rows.length) {
        mRows.hidden = false;
        mRows.innerHTML = o.rows.map(function (r) {
          return "<div><dt>" + r[0] + "</dt><dd>" + String(r[1]).replace(/</g, "&lt;") + "</dd></div>";
        }).join("");
      } else {
        mRows.hidden = true;
        mRows.innerHTML = "";
      }
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var btn = $(".m-btn", modal);
    if (btn) btn.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (modalFocus) modalFocus.focus({ preventScroll: true });
  }
  $$("[data-close]").forEach(function (el) { el.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
  });

  /* ---------- 11. 방문예약 폼 ---------- */
  var form = $("#reserveForm");
  var submitBtn = $("#submitBtn");

  function setErr(name, on) {
    var el = $('[data-err="' + name + '"]');
    if (!el) return;
    var fld = el.closest(".fld");
    if (fld) fld.classList.toggle("invalid", !!on);
  }
  function clearErrs() {
    ["name", "phone", "consent"].forEach(function (n) { setErr(n, false); });
  }
  function collect() {
    var fd = new FormData(form);
    return {
      name: (fd.get("name") || "").toString().trim(),
      phone: (fd.get("phone") || "").toString().trim(),
      date: (fd.get("date") || "").toString().trim(),
      time: (fd.get("time") || "").toString().trim(),
      consent: fd.get("consent") ? "동의" : "미동의"
    };
  }
  function datePretty(v) {
    if (!v) return "";
    var p = v.split("-");
    if (p.length !== 3) return v;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var w = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
    return p[0] + "." + p[1] + "." + p[2] + " (" + w + ")";
  }
  function validate(d) {
    var ok = true;
    clearErrs();
    if (d.name.length < 2) { setErr("name", true); ok = false; }
    if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(d.phone.replace(/\s/g, ""))) { setErr("phone", true); ok = false; }
    if (d.consent !== "동의") { setErr("consent", true); ok = false; }
    if (!ok) {
      var first = $(".fld.invalid");
      if (first) {
        var y = first.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: y, behavior: "smooth" });
        var inp = $("input:not([type=radio]):not([type=checkbox])", first);
        if (inp) setTimeout(function () { inp.focus({ preventScroll: true }); }, 300);
      }
    }
    return ok;
  }

  if (form) {
    [["name", "#rName"], ["phone", "#rPhone"]].forEach(function (pair) {
      var input = form.querySelector('[name="' + pair[0] + '"]');
      if (input) input.addEventListener("input", function () { setErr(pair[0], false); });
    });
    var ck = form.querySelector('input[name="consent"]');
    if (ck) ck.addEventListener("change", function () { setErr("consent", false); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = collect();
      if (!validate(d)) return;

      if (submitBtn) submitBtn.disabled = true;
      var label = submitBtn ? submitBtn.querySelector("span") : null;
      if (label) label.textContent = "예약을 접수하고 있습니다";

      var payload = {
        _subject: "호반써밋 첨단3지구 방문예약 · " + d.name,
        _template: "table",
        이름: d.name,
        연락처: d.phone,
        방문희망일: d.date ? datePretty(d.date) : "미지정",
        희망시간대: d.time || "미지정",
        개인정보동의: d.consent,
        접수페이지: "hoban-cheomdan3"
      };

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json().catch(function () { return {}; });
      }).then(function () {
        var rows = [["성함", d.name], ["연락처", d.phone]];
        if (d.date) rows.push(["방문 희망일", datePretty(d.date)]);
        if (d.time) rows.push(["희망 시간대", d.time]);
        openModal({
          ok: true,
          title: "방문예약이 접수되었습니다",
          body: d.name + "님, 모델하우스 방문예약이 접수되었습니다.\n확인 후 방문 안내를 위해 연락드리겠습니다.",
          rows: rows
        });
        form.reset();
        clearErrs();
      }).catch(function () {
        openModal({
          ok: false,
          title: "예약이 접수되지 않았습니다",
          body: "네트워크 또는 접수 서버 문제로 예약이 전달되지 않았습니다.\n번거로우시더라도 " + TEL + "로 전화 주시면 바로 예약을 도와드립니다.",
          rows: [["성함", d.name], ["연락처", d.phone]]
        });
      }).finally(function () {
        if (submitBtn) submitBtn.disabled = false;
        if (label) label.textContent = "방문예약 신청하기";
      });
    });
  }

  /* ---------- 12. 연도 표기 ---------- */
  var copy = $(".foot-copy");
  if (copy) copy.textContent = copy.textContent.replace("2026", String(new Date().getFullYear()));
})();
