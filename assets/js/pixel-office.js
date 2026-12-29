(function () {
  "use strict";

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var STORAGE_KEY = "po_utm_v1";
  var utm = {};

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }

  function clean(value) {
    return String(value || "").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 64);
  }

  function track(name, params) {
    var payload = {
      page_path: location.pathname,
      utm_source: utm.utm_source || "",
      utm_medium: utm.utm_medium || "",
      utm_campaign: utm.utm_campaign || "",
      utm_content: utm.utm_content || ""
    };
    if (params) {
      Object.keys(params).forEach(function (k) { payload[k] = params[k]; });
    }
    try { window.gtag("event", name, payload); } catch (e) {}
  }

  function initUtm() {
    var search = new URLSearchParams(location.search);
    var fresh = {};
    UTM_KEYS.forEach(function (key) {
      var v = clean(search.get(key));
      if (v) fresh[key] = v;
    });
    if (Object.keys(fresh).length) {
      utm = fresh;
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm)); } catch (e) {}
    } else {
      try { utm = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch (e) { utm = {}; }
    }

    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (key) {
      var input = document.getElementById("po-" + key.replace("_", "-"));
      if (input) input.value = utm[key] || "";
    });

    if (Object.keys(utm).length) {
      document.querySelectorAll("a[data-po-utm]").forEach(function (link) {
        var raw = link.getAttribute("href") || "";
        if (!raw || raw.charAt(0) === "#" || raw.indexOf("mailto:") === 0 || raw.indexOf("tel:") === 0) return;
        try {
          var url = new URL(raw, location.href);
          ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (key) {
            if (utm[key]) url.searchParams.set(key, utm[key]);
          });
          link.setAttribute("href", url.toString());
        } catch (e) {}
      });
    }

    track("po_view", {});
  }

  function initCtaTracking() {
    document.addEventListener("click", function (event) {
      var el = event.target.closest ? event.target.closest("[data-po-cta]") : null;
      if (!el) return;
      track("po_cta_click", {
        cta: el.getAttribute("data-po-cta") || "",
        href: el.getAttribute("href") || "",
        label: (el.textContent || "").trim().slice(0, 40)
      });
    });
  }

  function initTabs() {
    document.querySelectorAll("[data-po-tabs]").forEach(function (group) {
      var scope = group.parentElement || document;
      var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;

      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
        track("po_tab_change", { tab: tab.id });
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () { select(tab, false); });
        tab.addEventListener("keydown", function (event) {
          var next = null;
          if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
          else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
          else if (event.key === "Home") next = tabs[0];
          else if (event.key === "End") next = tabs[tabs.length - 1];
          if (next) { event.preventDefault(); select(next, true); }
        });
      });
      void scope;
    });

    document.querySelectorAll("[data-po-goto-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-po-goto-tab") || "";
        var tab = id ? document.getElementById(id) : null;
        if (tab && typeof tab.click === "function") tab.click();
        var target = document.getElementById("prompts");
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
        track("po_step_nav", { tab: id });
      });
    });
  }

  function initHashTab() {
    var hash = String(location.hash || "").replace(/^#/, "");
    if (!hash) return;
    var panel = document.getElementById(hash);
    if (!panel || panel.getAttribute("role") !== "tabpanel") return;
    var tab = document.querySelector('[aria-controls="' + hash + '"]');
    if (tab && typeof tab.click === "function") tab.click();
  }

  function sourceText(ctrl) {
    var join = ctrl.getAttribute("data-po-join");
    if (join) {
      return join.split(",").map(function (id) {
        var el = document.getElementById(id);
        return el ? el.textContent.trim() : "";
      }).filter(Boolean).join("\n\n---\n\n");
    }
    var target = ctrl.getAttribute("data-po-target");
    var node = target ? document.getElementById(target) : null;
    return node ? node.textContent.trim() : "";
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.left = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function initCopy() {
    document.querySelectorAll("[data-po-copy]").forEach(function (btn) {
      var original = btn.textContent;
      var timer = null;
      btn.addEventListener("click", function () {
        var text = sourceText(btn);
        var item = btn.getAttribute("data-po-item") || "unknown";
        if (!text) return;
        copyText(text).then(function (ok) {
          if (timer) clearTimeout(timer);
          btn.textContent = ok ? "복사됨 ✓" : "복사 실패 — 본문을 선택해 주십시오";
          btn.classList.toggle("is-copied", ok);
          timer = setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove("is-copied");
          }, 1800);
          track("po_copy", { item: item, chars: text.length, ok: ok ? 1 : 0 });
        });
      });
    });
  }

  function saveText(text, filename, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function initDownload() {
    document.querySelectorAll("[data-po-download]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filename = btn.getAttribute("data-po-filename") || "pixel-office.txt";
        var item = btn.getAttribute("data-po-item") || "";
        var fileUrl = btn.getAttribute("data-po-url");
        if (fileUrl) {
          fetch(fileUrl, { cache: "no-cache" }).then(function (res) {
            if (!res.ok) throw new Error("http " + res.status);
            return res.text();
          }).then(function (text) {
            saveText(text, filename, "text/markdown;charset=utf-8");
            track("po_download", { file: filename, item: item, chars: text.length, source: "url" });
          }).catch(function () {
            var fallback = sourceText(btn);
            if (!fallback) return;
            var fallbackName = filename.replace(/\.md$/i, "") + "-prompts-only.md";
            saveText(fallback + "\n", fallbackName, "text/plain;charset=utf-8");
            track("po_download", { file: fallbackName, item: item, chars: fallback.length, source: "fallback" });
          });
          return;
        }
        var text = sourceText(btn);
        if (!text) return;
        saveText(text + "\n", filename, "text/plain;charset=utf-8");
        track("po_download", { file: filename, item: item, chars: text.length });
      });
    });
  }

  var STATE_ORDER = ["meeting", "collab", "work", "wait", "away"];
  var STATE_LABEL = { meeting: "회의중", collab: "협업중", work: "작업중", wait: "대기", away: "자리비움" };

  function agent(name, role, signal, minutes) {
    return { name: name, role: role, signal: signal, minutes: minutes };
  }

  var SCENARIOS = [
    {
      title: "스타터 모의 JSON — 5상태와 경계값",
      stamp: "12:05:00",
      agents: [
        agent("에이전트 01", "리서치", "channel", 3), agent("에이전트 02", "콘텐츠", "channel", 7),
        agent("에이전트 03", "디자인", "dm", 4), agent("에이전트 04", "개발", "mention", 6),
        agent("에이전트 05", "영상", "dm", 9), agent("에이전트 06", "검증", "work", 5),
        agent("에이전트 07", "운영", "work", 12), agent("에이전트 08", "데이터", "work", 20),
        agent("에이전트 09", "기획", "work", 28), agent("에이전트 10", "마케팅", "channel", 10),
        agent("에이전트 11", "편집", "work", 30), agent("에이전트 12", "리서치", "work", 120),
        agent("에이전트 13", "디자인", "work", 1440), agent("에이전트 14", "운영", "none", null)
      ]
    },
    {
      title: "회의·협업이 섞인 장면",
      stamp: "20:31:11",
      agents: [
        agent("에이전트 01", "리서치", "channel", 2), agent("에이전트 02", "콘텐츠", "channel", 4),
        agent("에이전트 03", "디자인", "channel", 8), agent("에이전트 04", "개발", "dm", 5),
        agent("에이전트 05", "영상", "mention", 9), agent("에이전트 06", "검증", "work", 3),
        agent("에이전트 07", "운영", "work", 7), agent("에이전트 08", "데이터", "work", 12),
        agent("에이전트 09", "기획", "work", 18), agent("에이전트 10", "마케팅", "work", 24),
        agent("에이전트 11", "편집", "work", 29), agent("에이전트 12", "리서치", "work", 120),
        agent("에이전트 13", "디자인", "dm", 300), agent("에이전트 14", "운영", "work", 1500)
      ]
    },
    {
      title: "업무 시간이 끝난 뒤",
      stamp: "23:10:02",
      agents: [
        agent("에이전트 01", "리서치", "mention", 6), agent("에이전트 02", "콘텐츠", "work", 5),
        agent("에이전트 03", "디자인", "work", 15), agent("에이전트 04", "개발", "work", 22),
        agent("에이전트 05", "영상", "work", 45), agent("에이전트 06", "검증", "work", 90),
        agent("에이전트 07", "운영", "work", 180), agent("에이전트 08", "데이터", "work", 300),
        agent("에이전트 09", "기획", "work", 600), agent("에이전트 10", "마케팅", "work", 900),
        agent("에이전트 11", "편집", "work", 1440), agent("에이전트 12", "리서치", "work", 1500),
        agent("에이전트 13", "디자인", "work", 1600), agent("에이전트 14", "운영", "work", 2000)
      ]
    }
  ];

  function computeState(a) {
    if (a.minutes === null || a.minutes === undefined || a.minutes === "") return "away";
    var m = Number(a.minutes);
    if (isNaN(m)) return "away";
    if (a.signal === "channel" && m < 10) return "meeting";
    if ((a.signal === "dm" || a.signal === "mention") && m < 10) return "collab";
    if (a.signal === "work" && m < 30) return "work";
    if (m < 1440) return "wait";
    return "away";
  }

  function agoText(minutes) {
    if (minutes === null || minutes === undefined || minutes === "") return "기록 없음";
    var m = Number(minutes);
    if (isNaN(m)) return "기록 없음";
    if (m < 1) return "방금 전";
    if (m < 60) return m + "분 전";
    if (m < 1440) return Math.floor(m / 60) + "시간 전";
    return "24시간 이상";
  }

  function initDemo() {
    var root = document.getElementById("po-demo");
    var pills = document.getElementById("po-demo-pills");
    var grid = document.getElementById("po-demo-grid");
    var meta = document.getElementById("po-demo-meta");
    var next = document.getElementById("po-demo-next");
    if (!root || !pills || !grid) return;

    var index = 0;

    function render() {
      var scenario = SCENARIOS[index];
      var counts = { total: scenario.agents.length, meeting: 0, collab: 0, work: 0, wait: 0, away: 0 };
      var states = scenario.agents.map(function (a) {
        var state = computeState(a);
        counts[state] += 1;
        return state;
      });

      pills.textContent = "";
      var pillOrder = [["total", "전체"]].concat(STATE_ORDER.map(function (s) { return [s, STATE_LABEL[s]]; }));
      pillOrder.forEach(function (pair) {
        var key = pair[0];
        var li = document.createElement("li");
        li.className = "po-pill" + (key === "total" ? " po-pill--total" : "");
        li.setAttribute("data-state", key);
        var dot = document.createElement("span");
        dot.className = "po-dot" + (key === "total" ? " po-dot--total" : " po-dot--" + key);
        dot.setAttribute("aria-hidden", "true");
        var label = document.createElement("span");
        label.className = "po-pill__label";
        label.textContent = pair[1];
        var count = document.createElement("strong");
        count.className = "po-pill__count";
        count.textContent = String(counts[key]);
        li.appendChild(dot);
        li.appendChild(label);
        li.appendChild(count);
        li.setAttribute("aria-label", pair[1] + " " + counts[key] + "명");
        pills.appendChild(li);
      });

      grid.textContent = "";
      scenario.agents.forEach(function (a, i) {
        var state = states[i];
        var card = document.createElement("article");
        card.className = "po-seat po-seat--" + state;
        card.setAttribute("data-state", state);
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", a.name + " · " + a.role + " · " + STATE_LABEL[state] + " · 최근 활동 " + agoText(a.minutes));

        var avatar = document.createElement("span");
        avatar.className = "po-seat__avatar po-seat__avatar--" + state;
        avatar.setAttribute("aria-hidden", "true");

        var body = document.createElement("div");
        body.className = "po-seat__body";
        var name = document.createElement("p");
        name.className = "po-seat__name";
        name.textContent = a.name;
        var role = document.createElement("p");
        role.className = "po-seat__role";
        role.textContent = a.role;
        body.appendChild(name);
        body.appendChild(role);

        var badge = document.createElement("p");
        badge.className = "po-seat__badge po-seat__badge--" + state;
        badge.textContent = STATE_LABEL[state];

        var ago = document.createElement("p");
        ago.className = "po-seat__ago";
        ago.textContent = agoText(a.minutes);

        card.appendChild(avatar);
        card.appendChild(body);
        card.appendChild(badge);
        card.appendChild(ago);
        grid.appendChild(card);
      });

      if (meta) {
        meta.textContent = "장면 " + (index + 1) + "/" + SCENARIOS.length + " · " + scenario.title + " · 모의 갱신 " + scenario.stamp + " · 30초 자동 갱신";
      }
      root.setAttribute("data-scenario", String(index));
      root.setAttribute("data-counts", JSON.stringify(counts));
    }

    if (next) {
      next.addEventListener("click", function () {
        index = (index + 1) % SCENARIOS.length;
        render();
        track("po_demo_next", { scenario: index + 1 });
      });
    }
    render();
  }

  function initSessionButton() {
    document.querySelectorAll("[data-po-session]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var check = document.getElementById("po-session");
        if (check) check.checked = true;
        var company = document.getElementById("po-company");
        var card = document.getElementById("po-form-card");
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "start" });
        if (company) setTimeout(function () { company.focus(); }, 350);
        track("po_session_select", {});
      });
    });
  }

  function initForm() {
    var form = document.getElementById("po-inquiry-form");
    if (!form) return;
    var status = document.getElementById("po-form-status");
    var addr = (form.getAttribute("action") || "mailto:interpiad@gmail.com").replace(/^mailto:/, "");
    var monthNames = null;

    function selectedText(select) {
      if (!select) return "";
      var opt = select.options[select.selectedIndex];
      return opt ? opt.textContent : "";
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        if (form.reportValidity) form.reportValidity();
        return;
      }
      var fd = new FormData(form);
      var company = String(fd.get("company") || "").trim();
      var name = String(fd.get("name") || "").trim();
      var contact = String(fd.get("contact") || "").trim();
      var toolLabel = selectedText(document.getElementById("po-tool"));
      var agentsLabel = selectedText(document.getElementById("po-agents"));
      var message = String(fd.get("message") || "").trim();
      var session = fd.get("session") ? "예" : "아니오";
      var source = utm.utm_source || "direct";
      var campaign = utm.utm_campaign || "-";
      var medium = utm.utm_medium || "-";

      var lines = [
        "AI 픽셀 오피스 실무 연동·맞춤 구축 문의",
        "",
        "회사·팀명: " + company,
        "담당자: " + (name || "-"),
        "연락처: " + contact,
        "사용 중인 상태 소스: " + toolLabel,
        "등록된 AI(에이전트) 수: " + agentsLabel,
        "30분 진단 세션 신청: " + session,
        "",
        "문의 내용:",
        message,
        "",
        "---",
        "유입 경로: " + source + " / " + medium + " / " + campaign,
        "페이지: " + location.origin + location.pathname
      ];
      var subject = "[AI 픽셀 오피스] 실무 연동 문의 — " + company;
      var mailto = "mailto:" + addr + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
      window.__poLastMailto = mailto;

      try {
        var link = document.createElement("a");
        link.href = mailto;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (e) {
        window.location.href = mailto;
      }

      if (status) {
        status.textContent = "메일 앱에 문의 내용이 채워집니다. 열리지 않으면 " + addr + "으로 같은 내용을 보내 주십시오.";
      }
      track("po_form_submit", {
        tool: String(fd.get("tool") || ""),
        agents: String(fd.get("agents") || ""),
        session: fd.get("session") ? 1 : 0,
        chars: message.length
      });
      void monthNames;
    });
  }

  function start() {
    initUtm();
    initCtaTracking();
    initTabs();
    initHashTab();
    initCopy();
    initDownload();
    initDemo();
    initSessionButton();
    initForm();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
