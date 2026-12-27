/* بازار خیاو — لایه داده
   واسط (adapter) یکپارچه برای داده‌ها. پیاده‌سازی فعلی روی localStorage گوشی کاربر است
   (نسخه آزمایشی). برای انتشار عمومی، همین واسط به سرور و پایگاه داده مشترک وصل می‌شود؛
   برنامه اصلی (app.js) نیازی به تغییر ندارد. جزئیات در docs/production-plan-fa.md */
(function () {
  "use strict";

  var KEY = "bazarxiyav-store-v1";

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* حافظه در دسترس نیست */ }
    return { listings: [], demands: [], inquiries: [], registrations: [] };
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* نادیده بگیر */ }
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  var state = load();

  window.BKStore = {
    /* آگهی‌های قابل مشاهده عموم: نمونه‌ها + آگهی‌های تأییدشده */
    listPublicListings: function () {
      var approved = state.listings.filter(function (l) { return l.status === "approved"; });
      return window.BKData.sampleListings.concat(approved);
    },

    /* ثبت آگهی توسط فروشنده/موجر/بنگاه همکار؛ تا تأیید آران منتشر نمی‌شود.
       شماره تماس و نشانی دقیق آگهی‌دهنده فقط در رکورد داخلی می‌ماند و در فهرست عمومی نیست. */
    addListing: function (listing) {
      listing.id = uid("listing");
      listing.status = "pending";
      listing.createdAt = new Date().toISOString();
      state.listings.push(listing);
      save(state);
      return listing;
    },

    addDemand: function (demand) {
      demand.id = uid("demand");
      demand.status = "pending";
      demand.createdAt = new Date().toISOString();
      state.demands.push(demand);
      save(state);
      return demand;
    },

    /* درخواست بازدید/پیگیری؛ از مسیر بنگاه آران */
    addInquiry: function (inquiry) {
      inquiry.id = uid("inquiry");
      inquiry.status = "pending";
      inquiry.createdAt = new Date().toISOString();
      state.inquiries.push(inquiry);
      save(state);
      return inquiry;
    },

    /* ثبت‌نام خریدار، فروشنده/موجر یا بنگاه همکار.
       بنگاه همکار با نام خودش ثبت‌نام می‌کند و فعال‌سازی‌اش نیازمند تأیید آران است. */
    register: function (profile) {
      profile.id = uid("profile");
      profile.status = profile.role === "agency" ? "pending-approval" : "active";
      profile.createdAt = new Date().toISOString();
      state.registrations.push(profile);
      save(state);
      return profile;
    },

    mySubmissions: function () {
      return {
        listings: state.listings.slice(),
        demands: state.demands.slice(),
        inquiries: state.inquiries.slice(),
        registrations: state.registrations.slice()
      };
    }
  };
})();
