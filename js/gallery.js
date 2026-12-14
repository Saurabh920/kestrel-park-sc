/* ==========================================================================
   Kestrel Park Sports Club - gallery page
   1. Category filter buttons (aria-pressed + live status message)
   2. Lightbox built on the native <dialog> element:
      - click / Enter / Space on a thumbnail opens the large image
      - Left / Right arrow keys or the buttons move between visible images
      - Esc, the close button or a click on the backdrop closes it
      - focus returns to the thumbnail that opened it
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.querySelector(".gallery-grid");
    var dialog = document.getElementById("lightbox");
    if (!grid || !dialog) return;

    var items = Array.prototype.slice.call(grid.querySelectorAll("li"));
    var filterButtons = document.querySelectorAll(".filter-btn");
    var status = document.getElementById("gallery-status");

    var img = dialog.querySelector(".lightbox-img");
    var title = dialog.querySelector(".lightbox-title");
    var desc = dialog.querySelector(".lightbox-desc");
    var count = dialog.querySelector(".lightbox-count");
    var visible = items;
    var index = 0;
    var opener = null;

    /* ---------- 1. Filters ---------- */
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-filter");
        filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        items.forEach(function (li) {
          li.hidden = !(cat === "all" || li.getAttribute("data-category") === cat);
        });
        visible = items.filter(function (li) { return !li.hidden; });
        status.textContent = "Showing " + visible.length + " of " + items.length + " images" +
          (cat === "all" ? "." : " in " + btn.textContent.trim() + ".");
      });
    });

    /* ---------- 2. Lightbox ---------- */
    function preload(i) {
      var li = visible[(i + visible.length) % visible.length];
      if (li) {
        var pre = new Image();
        pre.src = li.querySelector(".thumb").getAttribute("data-full");
      }
    }

    function show(i) {
      index = (i + visible.length) % visible.length;
      var thumb = visible[index].querySelector(".thumb");
      var thumbImg = thumb.querySelector("img");
      img.classList.add("is-loading");
      img.onload = function () { img.classList.remove("is-loading"); };
      img.src = thumb.getAttribute("data-full");
      img.alt = thumbImg.alt;
      title.textContent = thumb.getAttribute("data-title");
      desc.textContent = thumb.getAttribute("data-desc");
      count.textContent = "Image " + (index + 1) + " of " + visible.length;
      preload(index + 1);
      preload(index - 1);
    }

    grid.addEventListener("click", function (event) {
      var thumb = event.target.closest(".thumb");
      if (!thumb) return;
      opener = thumb;
      var li = thumb.closest("li");
      show(visible.indexOf(li));
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", ""); // very old browsers
      }
      dialog.querySelector(".lightbox-close").focus();
    });

    dialog.querySelector("[data-lb-prev]").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector("[data-lb-next]").addEventListener("click", function () { show(index + 1); });
    dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); show(index - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); show(index + 1); }
    });

    // A click on the dark backdrop (outside the dialog box) closes it
    dialog.addEventListener("click", function (event) {
      var r = dialog.getBoundingClientRect();
      var outside = event.clientX < r.left || event.clientX > r.right ||
                    event.clientY < r.top || event.clientY > r.bottom;
      if (outside) dialog.close();
    });

    dialog.addEventListener("close", function () {
      if (opener) opener.focus();
    });
  });
})();
