/* Google Analytics 4, loaded only after the visitor agrees. No request to Google Analytics and no cookies before that. */
(function () {
  "use strict";

  var ID = "G-7ZWK5L4K7C";
  var KEY = "analytics-consent"; // "granted" | "denied"

  var TEXTS = {
    uk: {
      label: "Згода на аналітику",
      text: "Сайт рахує відвідування через Google Analytics: які сторінки читають і звідки приходять. Cookies з'являться лише після вашої згоди.",
      more: "Як Google використовує ці дані",
      yes: "Дозволити",
      no: "Відхилити",
      settings: "Налаштування cookies"
    },
    en: {
      label: "Analytics consent",
      text: "This site counts visits with Google Analytics: which pages are read and where visitors come from. Cookies are set only if you agree.",
      more: "How Google uses this data",
      yes: "Allow",
      no: "Decline",
      settings: "Cookie settings"
    },
    ru: {
      label: "Согласие на аналитику",
      text: "Сайт считает посещения через Google Analytics: какие страницы читают и откуда приходят. Cookies появятся только после вашего согласия.",
      more: "Как Google использует эти данные",
      yes: "Разрешить",
      no: "Отклонить",
      settings: "Настройки cookies"
    }
  };
  var lang = document.documentElement.lang.slice(0, 2);
  var t = TEXTS[lang] || TEXTS.en;

  var choice = null; // fallback when localStorage is unavailable
  function read() {
    try { return localStorage.getItem(KEY) || choice; } catch (e) { return choice; }
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(KEY, value); } catch (e) { /* keep it for this page only */ }
  }

  // Links in social posts carry ?from=linkedin, ?from=x, ?from=fb. Report them as UTM tags, the form Analytics understands.
  function pageLocation() {
    var url = new URL(location.href);
    var from = (url.searchParams.get("from") || "").toLowerCase();
    if (/^[a-z0-9._-]{1,30}$/.test(from) && !url.searchParams.has("utm_source")) {
      var names = { fb: "facebook", ig: "instagram" };
      url.searchParams.delete("from");
      url.searchParams.set("utm_source", names[from] || from);
      url.searchParams.set("utm_medium", "social");
    }
    return url.href;
  }

  var loaded = false;
  function start() {
    window["ga-disable-" + ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    // "set", not "config": this property's tag ignores parameters passed in "config".
    window.gtag("set", {
      page_location: pageLocation(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    window.gtag("js", new Date());
    window.gtag("config", ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }

  function stop() {
    window["ga-disable-" + ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(function (d) {
        document.cookie = name + "=; path=/; max-age=0" + d;
      });
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  var banner = null;
  function close() {
    if (banner) banner.remove();
    banner = null;
  }
  function open(focus) {
    if (banner) return;
    banner = el("section", "consent");
    banner.setAttribute("aria-label", t.label);
    var p = el("p", "", t.text + " ");
    var more = el("a", "", t.more);
    more.href = "https://policies.google.com/technologies/partner-sites?hl=" + lang;
    p.appendChild(more);
    var actions = el("div", "consent-actions");
    var no = el("button", "btn", t.no);
    var yes = el("button", "btn", t.yes);
    no.type = yes.type = "button";
    no.addEventListener("click", function () { save("denied"); stop(); close(); });
    yes.addEventListener("click", function () { save("granted"); start(); close(); });
    actions.append(no, yes);
    banner.append(p, actions);
    document.body.appendChild(banner);
    if (focus) no.focus();
  }

  var footer = document.querySelector("footer");
  if (footer) {
    var line = el("p");
    var settings = el("button", "consent-link", t.settings);
    settings.type = "button";
    settings.addEventListener("click", function () { open(true); });
    line.appendChild(settings);
    footer.appendChild(line);
  }

  var saved = read();
  if (saved === "granted") start();
  else if (saved !== "denied") open(false);
})();
