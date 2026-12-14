/* ==========================================================================
   Kestrel Park Sports Club - shared site script (all pages)
   Plain JavaScript (no libraries). Each feature checks that its elements
   exist, so the same file can be loaded on every page.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Mobile navigation toggle ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector(".nav-toggle-text").textContent = open ? "Close" : "Menu";
      nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Esc closes the menu and returns focus to the button (keyboard users)
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Close after choosing an in-page link, and when resizing up to desktop
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    window.matchMedia("(min-width: 68.75em)").addEventListener("change", function () {
      setOpen(false);
    });
  }

  /* ---------- 2. Header shadow and back-to-top button ---------- */
  function initScrollUI() {
    var header = document.querySelector(".site-header");
    var toTop = document.querySelector(".to-top");
    var ticking = false;

    function update() {
      var y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 10);
      if (toTop) toTop.classList.toggle("is-visible", y > 600);
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        var skip = document.querySelector(".skip-link");
        if (skip) skip.focus({ preventScroll: true });
      });
    }
    update();
  }

  /* ---------- 3. Current year in the footer ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- 4. Scroll reveal (progressive enhancement) ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length || reduceMotion || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("reveal-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 5. Animated statistic counters ---------- */
  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    function format(n) {
      return n.toLocaleString("en-AU");
    }

    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) {
        el.textContent = format(target) + suffix;
        return;
      }
      var start = null;
      var duration = 1600;
      function step(time) {
        if (!start) start = time;
        var progress = Math.min((time - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = format(Math.round(target * eased)) + suffix;
        if (progress < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 6. Countdown to the next match day (Saturday 8:00 am) ---------- */
  function nextMatchDay(now) {
    var d = new Date(now);
    var daysUntilSat = (6 - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + daysUntilSat);
    d.setHours(8, 0, 0, 0);
    // Matches run 8 am to 5 pm. After 5 pm on a Saturday, count to next week.
    var endOfPlay = new Date(d);
    endOfPlay.setHours(17, 0, 0, 0);
    if (now >= endOfPlay) d.setDate(d.getDate() + 7);
    return d;
  }

  function initCountdown() {
    var box = document.getElementById("countdown");
    if (!box) return;
    var parts = {
      days: box.querySelector("[data-unit='days']"),
      hours: box.querySelector("[data-unit='hours']"),
      mins: box.querySelector("[data-unit='mins']"),
      secs: box.querySelector("[data-unit='secs']")
    };
    var label = document.getElementById("countdown-date");
    var status = document.getElementById("countdown-status");
    var target = nextMatchDay(new Date());

    // Screen readers get one readable date instead of a ticking clock
    if (label) {
      label.textContent = target.toLocaleDateString("en-AU", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      }) + ", 8:00 am";
      label.setAttribute("datetime", target.toISOString());
    }

    function pad(n) { return String(n).padStart(2, "0"); }

    function tick() {
      var now = new Date();
      var diff = target - now;
      if (diff <= 0) {
        // It is match day (8 am - 5 pm)
        Object.keys(parts).forEach(function (k) { parts[k].textContent = "00"; });
        if (status) status.textContent = "Match day is on now. Come down and cheer!";
        return;
      }
      var s = Math.floor(diff / 1000);
      parts.days.textContent = pad(Math.floor(s / 86400));
      parts.hours.textContent = pad(Math.floor((s % 86400) / 3600));
      parts.mins.textContent = pad(Math.floor((s % 3600) / 60));
      parts.secs.textContent = pad(s % 60);
    }
    tick();
    window.setInterval(tick, 1000);
  }

  /* ---------- 7. Testimonial carousel (manual, no auto-play) ---------- */
  function initCarousel() {
    var carousel = document.querySelector(".carousel");
    if (!carousel) return;
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".slide"));
    var dotsWrap = carousel.querySelector(".dots");
    var current = 0;

    slides.forEach(function (slide, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Show story " + (i + 1) + " of " + slides.length);
      dot.addEventListener("click", function () { show(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll("button");

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
        dots[i].setAttribute("aria-current", active ? "true" : "false");
      });
    }

    carousel.querySelector("[data-prev]").addEventListener("click", function () { show(current - 1); });
    carousel.querySelector("[data-next]").addEventListener("click", function () { show(current + 1); });
    carousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
    });
    show(0);
  }

  /* ---------- 8. Membership price toggle (season / monthly) ---------- */
  function initBilling() {
    var buttons = document.querySelectorAll("[data-billing]");
    if (!buttons.length) return;
    var prices = document.querySelectorAll(".price");
    var live = document.getElementById("billing-status");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-billing");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        prices.forEach(function (price) {
          var amount = price.querySelector(".price-amount");
          var period = price.querySelector(".price-period");
          amount.classList.add("is-changing");
          window.setTimeout(function () {
            amount.textContent = "$" + price.getAttribute("data-" + mode);
            period.textContent = mode === "month" ? "/ month" : "/ season";
            amount.classList.remove("is-changing");
          }, reduceMotion ? 0 : 180);
        });
        if (live) live.textContent = mode === "month" ? "Showing monthly prices." : "Showing full-season prices.";
      });
    });
  }

  /* ---------- 9. Accessible tabs (fixtures page) ---------- */
  function initTabs() {
    document.querySelectorAll("[role='tablist']").forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll("[role='tab']"));

      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
        });
        if (focus) tab.focus();
      }

      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(tab, false); });
        tab.addEventListener("keydown", function (event) {
          var next = null;
          if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
          if (event.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (event.key === "Home") next = tabs[0];
          if (event.key === "End") next = tabs[tabs.length - 1];
          if (next) {
            event.preventDefault();
            select(next, true);
          }
        });
      });
    });
  }

  /* ---------- 10. Fixtures filter by sport ---------- */
  function initFixtureFilter() {
    var select = document.getElementById("sport-filter");
    if (!select) return;
    var live = document.getElementById("fixture-status");

    select.addEventListener("change", function () {
      var sport = select.value;
      var shown = 0;
      document.querySelectorAll("[data-fixture-table]").forEach(function (table) {
        var visible = 0;
        table.querySelectorAll("tbody tr[data-sport]").forEach(function (row) {
          var match = sport === "all" || row.getAttribute("data-sport") === sport;
          row.hidden = !match;
          if (match) visible++;
        });
        table.querySelector(".empty-row").hidden = visible !== 0;
        shown += visible;
      });
      if (live) {
        var name = select.options[select.selectedIndex].text;
        live.textContent = shown + " games shown for " + name + ".";
      }
    });
  }

  /* ---------- 11. Program finder (sports page) ---------- */
  function initFinder() {
    var sportSel = document.getElementById("finder-sport");
    var ageSel = document.getElementById("finder-age");
    if (!sportSel || !ageSel) return;
    var programs = document.querySelectorAll(".program");
    var status = document.getElementById("finder-status");
    var empty = document.getElementById("finder-empty");

    function apply() {
      var count = 0;
      programs.forEach(function (p) {
        var okSport = sportSel.value === "all" || p.getAttribute("data-sport") === sportSel.value;
        var okAge = ageSel.value === "all" || p.getAttribute("data-age").split(" ").indexOf(ageSel.value) !== -1;
        p.hidden = !(okSport && okAge);
        if (!p.hidden) count++;
      });
      status.textContent = count === 1 ? "1 program matches." : count + " programs match.";
      empty.hidden = count !== 0;
    }
    sportSel.addEventListener("change", apply);
    ageSel.addEventListener("change", apply);
    apply();
  }

  /* ---------- 12. Highlight the sports sub-navigation while scrolling ---------- */
  function initSubnav() {
    var links = document.querySelectorAll(".subnav a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
          var link = map[entry.target.id];
          if (link) {
            link.classList.add("is-current");
            link.setAttribute("aria-current", "location");
          }
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) io.observe(section);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initScrollUI();
    initYear();
    initReveal();
    initCounters();
    initCountdown();
    initCarousel();
    initBilling();
    initTabs();
    initFixtureFilter();
    initFinder();
    initSubnav();
  });
})();
