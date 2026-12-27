/* بازار خیاو — منطق اپلیکیشن */
(function () {
  "use strict";

  var data = window.BKData;
  var store = window.BKStore;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function faNum(n) {
    return Number(n).toLocaleString("fa-IR");
  }
  function locationOf(city) {
    return data.locations.filter(function (l) { return l.city === city; })[0] || null;
  }

  /* ---------- زبانه‌ها ---------- */
  $$(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      $$(".tab").forEach(function (t) { t.classList.remove("active"); });
      $$(".view").forEach(function (v) { v.classList.remove("active"); });
      tab.classList.add("active");
      $("#view-" + tab.dataset.view).classList.add("active");
      if (tab.dataset.view === "mine") renderMine();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  /* ---------- گزینه‌های مکان سه‌سطحی ---------- */
  function fillSelect(select, items, placeholder) {
    select.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      select.appendChild(opt);
    });
  }

  /* یک گروه شهر/دهستان/محله را به هم وصل می‌کند */
  function wireLocationGroup(citySel, districtSel, placeSel, cityPlaceholder) {
    fillSelect(citySel, data.locations.map(function (l) { return l.city; }), cityPlaceholder);
    fillSelect(districtSel, [], "همه");
    fillSelect(placeSel, [], "همه");
    citySel.addEventListener("change", function () {
      var loc = locationOf(citySel.value);
      fillSelect(districtSel, loc ? loc.districts : [], "همه");
      fillSelect(placeSel, loc ? loc.places : [], "همه");
    });
  }

  wireLocationGroup($("#fCity"), $("#fDistrict"), $("#fPlace"), "همه شهرها");
  $$("form").forEach(function (form) {
    var city = $(".citySelect", form);
    if (!city) return;
    var district = $(".districtSelect", form);
    var place = $(".placeSelect", form);
    if (district && place) {
      wireLocationGroup(city, district, place, "انتخاب شهر");
    } else {
      fillSelect(city, data.locations.map(function (l) { return l.city; }), "انتخاب شهر");
    }
  });

  /* ---------- فهرست آگهی‌ها ---------- */
  var grid = $("#listingGrid");

  function listingCard(l) {
    var media = (l.media || [])[0];
    var mediaHtml = media && media.type === "image"
      ? '<img src="' + esc(media.src) + '" alt="' + esc(l.title) + '" loading="lazy" onerror="this.remove()">'
      : '<div class="placeholder">' + esc(l.kind) + "</div>";
    var specs = [];
    if (l.area) specs.push(faNum(l.area) + " متر");
    if (l.rooms) specs.push(faNum(l.rooms) + " اتاق");
    if (l.buildYear) specs.push("ساخت " + faNum(l.buildYear));
    return '' +
      '<article class="listing">' +
        '<div class="listing-media">' + mediaHtml +
          '<span class="badge">' + esc(data.typeLabels[l.type] || l.type) + "</span>" +
          (l.sample ? '<span class="badge badge-sample">نمونه</span>' : "") +
        "</div>" +
        '<div class="listing-body">' +
          "<h3>" + esc(l.title) + "</h3>" +
          '<p class="meta">' + esc(l.kind) + " · " + esc(l.city) +
            (l.place ? " · " + esc(l.place) : "") + "</p>" +
          (specs.length ? '<div class="specs">' + specs.map(function (s) {
            return "<span>" + esc(s) + "</span>"; }).join("") + "</div>" : "") +
          '<div class="call-note"><strong>برای استعلام قیمت تماس بگیرید</strong>' +
            '<a class="btn btn-call btn-small" href="' + data.aranPhoneHref + '">تماس با آران</a></div>' +
          '<button class="btn btn-ghost btn-small" data-detail="' + esc(l.id) +
            '" style="color:var(--blue);border-color:var(--line)">جزئیات و درخواست بازدید</button>' +
        "</div>" +
      "</article>";
  }

  function renderListings() {
    var type = $("#fType").value;
    var kind = $("#fKind").value;
    var city = $("#fCity").value;
    var district = $("#fDistrict").value;
    var place = $("#fPlace").value;
    var query = $("#fQuery").value.trim();
    var sort = $("#fSort").value;

    var items = store.listPublicListings().filter(function (l) {
      if (type && l.type !== type) return false;
      if (kind && l.kind !== kind) return false;
      if (city && l.city !== city) return false;
      if (district && l.district !== district) return false;
      if (place && l.place !== place) return false;
      if (query) {
        var hay = [l.title, l.city, l.district, l.place, l.kind].join(" ");
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    items.sort(function (a, b) {
      if (sort === "area-desc") return (b.area || 0) - (a.area || 0);
      if (sort === "area-asc") return (a.area || 0) - (b.area || 0);
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    grid.innerHTML = items.map(listingCard).join("");
    $("#emptyList").hidden = items.length > 0;
    $("#resultCount").textContent = items.length
      ? faNum(items.length) + " آگهی در محدوده شهرستان مشگین‌شهر و شهرهای تابعه"
      : "";
    $$("[data-detail]", grid).forEach(function (btn) {
      btn.addEventListener("click", function () { openDetail(btn.dataset.detail); });
    });
  }

  ["fType", "fKind", "fCity", "fDistrict", "fPlace", "fSort"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", renderListings);
  });
  $("#fQuery").addEventListener("input", renderListings);
  renderListings();

  /* ---------- جزئیات آگهی و درخواست بازدید ---------- */
  var modal = $("#detailModal");

  function openDetail(id) {
    var l = store.listPublicListings().filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    var mediaHtml = (l.media || []).map(function (m) {
      return m.type === "video"
        ? '<video src="' + esc(m.src) + '" controls></video>'
        : '<img src="' + esc(m.src) + '" alt="' + esc(l.title) + '">';
    }).join("");
    $("#detailBody").innerHTML =
      '<div class="detail-media">' + mediaHtml + "</div>" +
      '<h2 id="detailTitle">' + esc(l.title) + (l.sample ? " (نمونه)" : "") + "</h2>" +
      '<p class="meta">' + esc(data.typeLabels[l.type] || l.type) + " · " + esc(l.kind) +
        " · " + esc(l.city) + (l.district ? " · " + esc(l.district) : "") +
        (l.place ? " · " + esc(l.place) : "") + "</p>" +
      '<p class="meta">' +
        (l.area ? "متراژ: " + faNum(l.area) + " متر · " : "") +
        (l.rooms ? "اتاق: " + faNum(l.rooms) + " · " : "") +
        (l.buildYear ? "سال ساخت: " + faNum(l.buildYear) : "") + "</p>" +
      "<p>" + esc(l.description || "") + "</p>" +
      '<div class="call-note"><strong>برای استعلام قیمت تماس بگیرید: ' +
        data.aranPhoneDisplay + '</strong>' +
        '<a class="btn btn-call btn-small" href="' + data.aranPhoneHref + '">تماس با آران</a></div>';
    $("#inquiryForm").elements.listingId.value = l.id;
    modal.hidden = false;
  }

  $("#detailClose").addEventListener("click", function () { modal.hidden = true; });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.hidden = true; });

  function formData(form) {
    var out = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (el.name && el.type !== "file") out[el.name] = el.value.trim();
    });
    return out;
  }
  function showMsg(form, text) {
    var msg = $(".form-msg", form);
    if (msg) msg.textContent = text;
  }

  $("#inquiryForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = formData(e.target);
    store.addInquiry(d);
    e.target.reset();
    showMsg(e.target, "درخواست شما ثبت شد؛ بنگاه املاک آران برای هماهنگی بازدید تماس می‌گیرد.");
  });

  /* ---------- ثبت آگهی با پیش‌نمایش عکس و ویدئو ---------- */
  var mediaInput = $('#listingForm input[name="media"]');
  mediaInput.addEventListener("change", function () {
    var box = $("#mediaPreview");
    box.innerHTML = "";
    Array.prototype.forEach.call(mediaInput.files, function (file) {
      var url = URL.createObjectURL(file);
      var el = document.createElement(file.type.indexOf("video") === 0 ? "video" : "img");
      el.src = url;
      if (el.tagName === "VIDEO") el.controls = true;
      box.appendChild(el);
    });
  });

  $("#listingForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = formData(e.target);
    d.place = d.placeFree || d.place;
    delete d.placeFree;
    d.area = d.area ? Number(d.area) : null;
    d.rooms = d.rooms ? Number(d.rooms) : 0;
    d.buildYear = d.buildYear ? Number(d.buildYear) : null;
    d.media = Array.prototype.map.call(mediaInput.files, function (f) {
      return { type: f.type.indexOf("video") === 0 ? "video" : "image", name: f.name, pendingUpload: true };
    });
    store.addListing(d);
    e.target.reset();
    $("#mediaPreview").innerHTML = "";
    showMsg(e.target, "آگهی شما برای بررسی بنگاه املاک آران ثبت شد و پس از تأیید منتشر می‌شود.");
  });

  /* ---------- ثبت تقاضا ---------- */
  $("#demandForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = formData(e.target);
    d.place = d.placeFree || d.place;
    delete d.placeFree;
    store.addDemand(d);
    e.target.reset();
    showMsg(e.target, "تقاضای شما نزد بنگاه املاک آران ثبت شد؛ به‌زودی تماس می‌گیریم.");
  });

  /* ---------- ثبت‌نام ---------- */
  var roleSelect = $("#roleSelect");
  roleSelect.addEventListener("change", function () {
    var isAgency = roleSelect.value === "agency";
    $("#agencyNameField").hidden = !isAgency;
    $('#registerForm input[name="agencyName"]').required = isAgency;
  });

  $("#registerForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = formData(e.target);
    var profile = store.register(d);
    e.target.reset();
    $("#agencyNameField").hidden = true;
    showMsg(e.target, profile.status === "pending-approval"
      ? "ثبت‌نام بنگاه شما ثبت شد و پس از تأیید بنگاه املاک آران فعال می‌شود."
      : "ثبت‌نام شما انجام شد. به بازار خیاو خوش آمدید.");
  });

  /* ---------- درخواست‌های من ---------- */
  function statusLabel(status) {
    return {
      "pending": "در انتظار بررسی آران",
      "pending-approval": "در انتظار تأیید آران",
      "approved": "تأیید و منتشر شده",
      "active": "فعال"
    }[status] || status;
  }

  function renderMine() {
    var mine = store.mySubmissions();
    var html = "";
    function block(title, items, render) {
      if (!items.length) return;
      html += "<h3>" + title + "</h3>" + items.map(render).join("");
    }
    block("آگهی‌های من", mine.listings, function (l) {
      return '<div class="submission"><strong>' + esc(l.title) + '</strong> · ' +
        esc(data.typeLabels[l.type] || l.type) + " · " + esc(l.city) +
        (l.place ? " · " + esc(l.place) : "") +
        '<br><span class="status">' + esc(statusLabel(l.status)) + "</span></div>";
    });
    block("تقاضاهای من", mine.demands, function (d) {
      return '<div class="submission"><strong>تقاضای ' +
        esc(data.typeLabels[d.type] || d.type) + "</strong> · " + esc(d.city) +
        (d.place ? " · " + esc(d.place) : "") +
        '<br><span class="status">' + esc(statusLabel(d.status)) + "</span></div>";
    });
    block("درخواست‌های بازدید من", mine.inquiries, function (q) {
      return '<div class="submission"><strong>درخواست بازدید</strong>' +
        (q.message ? " · " + esc(q.message) : "") +
        '<br><span class="status">' + esc(statusLabel(q.status)) + "</span></div>";
    });
    block("ثبت‌نام من", mine.registrations, function (p) {
      var role = { buyer: "خریدار / مستأجر", seller: "فروشنده / موجر", agency: "بنگاه همکار" }[p.role] || p.role;
      return '<div class="submission"><strong>' + esc(p.agencyName || p.name) + "</strong> · " +
        esc(role) + '<br><span class="status">' + esc(statusLabel(p.status)) + "</span></div>";
    });
    $("#mySubmissions").innerHTML = html ||
      '<p class="empty">هنوز درخواستی ثبت نکرده‌اید.</p>';
  }

  /* ---------- نصب PWA و سرویس‌ورکر ---------- */
  var installPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installPrompt = e;
    $("#installBtn").hidden = false;
  });
  $("#installBtn").addEventListener("click", function () {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt = null;
    $("#installBtn").hidden = true;
  });

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("service-worker.js").catch(function () { /* آفلاین اختیاری است */ });
  }
})();
