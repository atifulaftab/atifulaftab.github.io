(function () {
  var root = document.documentElement;
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var themeToggle = document.getElementById("theme-toggle");
  var themeLabel = document.getElementById("theme-label");
  var toTop = document.getElementById("to-top");
  var modal = document.getElementById("project-modal");
  var modalDialog = modal ? modal.querySelector(".modal-dialog") : null;
  var modalTitle = document.getElementById("modal-title");
  var modalKicker = document.getElementById("modal-kicker");
  var modalBody = document.getElementById("modal-body");
  var lastFocus = null;
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));

  var projects = {
    pos: { kicker: "Enterprise project", title: "POS upgrade" },
    voip: { kicker: "Enterprise project", title: "VoIP migration" },
    mfa: { kicker: "Security rollout", title: "MFA rollout" },
    jsm: { kicker: "ITSM platform", title: "Jira Service Management" }
  };

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    var next = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    }
    if (themeLabel) {
      themeLabel.textContent = next === "dark" ? "Switch to light theme" : "Switch to dark theme";
    }
    try {
      localStorage.setItem("theme", next);
    } catch (err) {
      /* Storage can be blocked; the choice still applies for this view. */
    }
  }

  function setMenu(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = navToggle.querySelector(".visually-hidden");
    if (label) label.textContent = open ? "Close menu" : "Menu";
  }

  function spy() {
    var marker = (header ? header.offsetHeight : 68) + 24;
    var current = "";
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) current = section.id;
    });
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + current;
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function formatStat(value, decimals) {
    if (decimals) return Number(value).toFixed(decimals);
    return Math.round(value).toLocaleString("en-CA");
  }

  function animateStat(el) {
    var target = Number(el.getAttribute("data-count"));
    var decimals = Number(el.getAttribute("data-decimals") || 0);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinite(target) || reduce) {
      el.textContent = prefix + formatStat(target, decimals) + suffix;
      return;
    }
    var start = null;
    var duration = 1100;
    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + formatStat(target * eased, decimals) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function openModal(key, opener) {
    var data = projects[key];
    var tpl = document.getElementById("tpl-" + key);
    if (!modal || !modalDialog || !data || !tpl) return;
    lastFocus = opener || document.activeElement;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalBody.replaceChildren(tpl.content.cloneNode(true));
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
    else modalDialog.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function focusables(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return !el.closest("[hidden]");
    });
  }

  applyTheme(currentTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  document.querySelectorAll(".text-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      if (!panel) return;
      var open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      button.textContent = open ? "View details" : "Hide details";
      panel.hidden = open;
    });
  });

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", selected ? "true" : "false");
      item.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectTab(tab);
    });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
    });
  });

  var eduFilters = Array.prototype.slice.call(document.querySelectorAll("[data-edu]"));
  function applyEdu(button) {
    var level = button.getAttribute("data-edu");
    eduFilters.forEach(function (item) {
      var on = item === button;
      item.setAttribute("aria-pressed", on ? "true" : "false");
      item.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll("#education [data-level]").forEach(function (card) {
      var show = level === "all" || card.getAttribute("data-level") === level;
      card.hidden = !show;
    });
  }
  eduFilters.forEach(function (button, index) {
    button.addEventListener("click", function () {
      applyEdu(button);
    });
    button.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = eduFilters[(index + 1) % eduFilters.length];
      else if (event.key === "ArrowLeft") next = eduFilters[(index - 1 + eduFilters.length) % eduFilters.length];
      else if (event.key === "Home") next = eduFilters[0];
      else if (event.key === "End") next = eduFilters[eduFilters.length - 1];
      if (!next) return;
      event.preventDefault();
      applyEdu(next);
      next.focus();
    });
  });

  document.querySelectorAll(".project-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openModal(card.getAttribute("data-project"), card);
    });
  });

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) closeModal();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (modal && !modal.hidden) {
        closeModal();
        return;
      }
      if (header && header.classList.contains("is-open")) {
        setMenu(false);
        if (navToggle) navToggle.focus();
      }
      return;
    }
    if (event.key !== "Tab" || !modal || modal.hidden || !modalDialog) return;
    var items = focusables(modalDialog);
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.querySelectorAll("main .section-kicker, main h2").forEach(function (el) {
    el.classList.add("reveal");
  });
  document.querySelectorAll("main section").forEach(function (section) {
    var bits = section.querySelectorAll(".reveal");
    for (var i = 0; i < bits.length; i++) bits[i].style.setProperty("--d", Math.min(i, 10) * 55 + "ms");
  });
  document.querySelectorAll(".chips").forEach(function (list) {
    for (var c = 0; c < list.children.length; c++) list.children[c].style.setProperty("--i", String(c));
  });
  requestAnimationFrame(function () {
    var tabs = document.querySelector(".tabs");
    if (tabs) tabs.classList.add("chips-ready");
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  typeTitles(reduceMotion);
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) tiltCards();

  var timeline = document.querySelector(".timeline");
  if ("IntersectionObserver" in window) {
    var revealed = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) {
      revealed.observe(el);
    });

    if (timeline) {
      var drawLine = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-drawn");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.15 });
      drawLine.observe(timeline);
    }

    var counted = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateStat(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll(".stat-value").forEach(function (el) {
      counted.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
    if (timeline) timeline.classList.add("is-drawn");
  }

  var progress = document.getElementById("scroll-progress");
  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      scrollTick = false;
      spy();
      if (progress) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        progress.style.transform = "scaleX(" + ratio + ")";
        progress.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      }
      if (!toTop) return;
      var show = window.scrollY > 500;
      if (show && toTop.hidden) toTop.hidden = false;
      if (!show && !toTop.hidden) toTop.hidden = true;
    });
  }

  function typeTitles(reduce) {
    var el = document.getElementById("title-typed");
    var live = document.getElementById("title-live");
    if (!el) return;
    var phrases = ["IT Project Manager", "Client Delivery Manager", "Service Delivery Lead", "IT Support & Operations Manager"];
    if (reduce) {
      var all = phrases.join(" · ");
      el.textContent = all;
      if (live) live.textContent = all;
      return;
    }
    var index = 0;
    var count = phrases[0].length;
    var dir = -1;
    function step() {
      var phrase = phrases[index];
      count += dir;
      if (count >= phrase.length && dir > 0) {
        count = phrase.length;
        el.textContent = phrase;
        if (live) live.textContent = phrase;
        dir = -1;
        setTimeout(step, 1500);
        return;
      }
      if (count <= 0 && dir < 0) {
        count = 0;
        el.textContent = "";
        dir = 1;
        index = (index + 1) % phrases.length;
        setTimeout(step, 260);
        return;
      }
      el.textContent = phrase.slice(0, count);
      setTimeout(step, dir < 0 ? 32 : 62);
    }
    setTimeout(step, 1100);
  }

  function tiltCards() {
    document.querySelectorAll(".project-card, .service-card, .edu-card, .stat").forEach(function (card) {
      var frame = 0;
      var px = 0;
      var py = 0;
      card.addEventListener("pointerenter", function () {
        card.style.transition = "transform 0.12s ease-out";
      });
      card.addEventListener("pointermove", function (event) {
        px = event.clientX;
        py = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          var rect = card.getBoundingClientRect();
          var x = (px - rect.left) / rect.width - 0.5;
          var y = (py - rect.top) / rect.height - 0.5;
          card.style.transform = "translateY(-6px) rotateX(" + (-y * 4).toFixed(2) + "deg) rotateY(" + (x * 4).toFixed(2) + "deg)";
        });
      });
      card.addEventListener("pointerleave", function () {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        card.style.transform = "";
        card.style.transition = "";
      });
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", spy);
  onScroll();
})();
