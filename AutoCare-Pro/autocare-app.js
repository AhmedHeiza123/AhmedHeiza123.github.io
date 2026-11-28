/* AutoCare Pro landing page. No framework, analytics, backend or automatic sends. */
(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.remove("no-js");
  const arabic = root.lang === "ar";
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const text = arabic ? {
    zoom: "الحجم الأصلي", fit: "ملاءمة الشاشة",
    screenNote: "واجهة فعلية — بيانات تجريبية وهمية",
    nameError: "يرجى إدخال اسمك.", workshopError: "يرجى إدخال اسم الورشة.",
    phoneError: "أدخل رقم تواصل صحيحًا مع رمز الدولة (من 8 إلى 15 رقمًا).",
    requestHeading: "طلب عرض تجريبي — AutoCare Pro",
    name: "الاسم", workshop: "الورشة", phone: "رقم التواصل", interest: "الاهتمام", notes: "ملاحظات",
    generalMessage: "مرحبًا، أرغب في عرض تجريبي لبرنامج AutoCare Pro لإدارة ورش السيارات في قطر.",
    configuredContact: "تفتح الرسالة في WhatsApp لتراجعها وترسلها بنفسك.",
    configuredRequest: "لم يتم إرسال الطلب. افتح WhatsApp لمراجعة الرسالة وإرسالها بنفسك، أو انسخها واحفظها.",
    continue: "المتابعة إلى WhatsApp",
    copied: "تم نسخ الطلب. لم يتم إرساله.",
    copyFallback: "حدّدنا النص لك؛ استخدم أمر النسخ في جهازك. لم يتم إرسال الطلب.",
    downloaded: "تم تجهيز ملف الطلب للتنزيل. لم يتم إرسال الطلب."
  } : {
    zoom: "Actual size", fit: "Fit to screen",
    screenNote: "Actual product screen — Fictional demo data",
    nameError: "Please enter your name.", workshopError: "Please enter your workshop name.",
    phoneError: "Enter a valid contact number with country code (8–15 digits).",
    requestHeading: "Demo request — AutoCare Pro",
    name: "Name", workshop: "Workshop", phone: "Contact number", interest: "Interest", notes: "Notes",
    generalMessage: "Hello, I would like a demo of AutoCare Pro for car workshop management in Qatar.",
    configuredContact: "Opens a message in WhatsApp for you to review and send.",
    configuredRequest: "Your request has not been sent. Open WhatsApp to review and send the message yourself, or copy and save it.",
    continue: "Continue to WhatsApp",
    copied: "Request copied. It has not been sent.",
    copyFallback: "The text is selected. Use your device’s Copy command. The request has not been sent.",
    downloaded: "Your request file is ready to download. The request has not been sent."
  };

  // A malformed or empty number always leaves the page in non-sending preview mode.
  function asciiDigits(value) {
    return String(value).replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
      .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776));
  }
  function internationalNumber(value) {
    const number = asciiDigits(value || "").replace(/[\s()+-]/g, "");
    return /^[1-9]\d{7,14}$/.test(number) ? number : "";
  }
  const whatsappNumber = internationalNumber(window.AUTOCARE_CONFIG?.whatsappNumber);
  const whatsappURL = message => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  // Static language pages remain usable, indexable and linked without JavaScript.
  $$('[data-language-switch]').forEach(link => {
    link.addEventListener("click", () => {
      if (location.hash && document.getElementById(location.hash.slice(1))) link.hash = location.hash;
    });
  });

  const menuButton = $('[data-menu]');
  const navigation = $('#site-nav');
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  };
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
  });
  $$('a', navigation).forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu(); menuButton.focus();
    }
  });
  window.matchMedia("(min-width: 901px)").addEventListener("change", closeMenu);

  function openDialog(dialog) {
    closeMenu();
    dialog.showModal();
    document.body.classList.add("modal-open");
  }
  $$('dialog').forEach(dialog => {
    $$('[data-close]', dialog).forEach(button => button.addEventListener("click", () => dialog.close()));
    dialog.addEventListener("close", () => {
      if (!$('dialog[open]')) document.body.classList.remove("modal-open");
    });
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  });
  $$('[data-privacy]').forEach(trigger => trigger.addEventListener("click", event => {
    event.preventDefault(); openDialog($('#privacy-dialog'));
  }));
  $('[data-go-demo]').addEventListener("click", () => {
    $('#contact-dialog').close();
    $('#contact-name').focus({ preventScroll: true });
  });

  const tabs = $$('[data-gallery-index]');
  let activeScreen = 0;
  function selectScreen(index, focus = false) {
    activeScreen = (index + tabs.length) % tabs.length;
    const selected = tabs[activeScreen];
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === activeScreen));
      tab.tabIndex = i === activeScreen ? 0 : -1;
    });
    $('#gallery-panel').setAttribute("aria-labelledby", selected.id);
    $('#gallery-image').src = selected.getAttribute("href");
    $('#gallery-image').alt = `${selected.dataset.title} — ${text.screenNote}`;
    $('[data-gallery-image-link]').href = selected.getAttribute("href");
    $('#gallery-screen-title').textContent = selected.dataset.title;
    $('#gallery-description').textContent = selected.dataset.description;
    $('#gallery-count').textContent = `${activeScreen + 1} / ${tabs.length}`;
    if (focus) selected.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", event => { event.preventDefault(); selectScreen(index); });
    tab.addEventListener("keydown", event => {
      const next = arabic ? "ArrowLeft" : "ArrowRight";
      const prev = arabic ? "ArrowRight" : "ArrowLeft";
      let target;
      if (event.key === next || event.key === "ArrowDown") target = index + 1;
      else if (event.key === prev || event.key === "ArrowUp") target = index - 1;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = tabs.length - 1;
      else return;
      event.preventDefault(); selectScreen(target, true);
    });
  });

  const zoomViewport = $('#zoom-viewport');
  const zoomButton = $('#zoom-toggle');
  function openImage(index) {
    const selected = tabs[index];
    $('#lightbox-image').src = selected.getAttribute("href");
    $('#lightbox-image').alt = `${selected.dataset.title} — ${text.screenNote}`;
    $('#lightbox-title').textContent = selected.dataset.title;
    $('#original-image-link').href = selected.getAttribute("href");
    zoomViewport.classList.remove("is-zoomed");
    zoomButton.setAttribute("aria-pressed", "false");
    $('span', zoomButton).textContent = text.zoom;
    openDialog($('#image-dialog'));
    zoomViewport.scrollTo(0, 0);
  }
  $('[data-hero-zoom]').addEventListener("click", event => { event.preventDefault(); openImage(0); });
  $('[data-gallery-zoom]').addEventListener("click", () => openImage(activeScreen));
  $('[data-gallery-image-link]').addEventListener("click", event => { event.preventDefault(); openImage(activeScreen); });
  zoomButton.addEventListener("click", () => {
    const zoomed = zoomViewport.classList.toggle("is-zoomed");
    zoomButton.setAttribute("aria-pressed", String(zoomed));
    $('span', zoomButton).textContent = zoomed ? text.fit : text.zoom;
    zoomViewport.scrollTo(0, 0);
  });

  // General sales contact. This does not connect WhatsApp to the actual product.
  $$('[data-whatsapp]').forEach(button => {
    if (whatsappNumber) {
      const link = document.createElement("a");
      link.href = whatsappURL(text.generalMessage);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = button.className;
      if (button.getAttribute("aria-label")) link.setAttribute("aria-label", button.getAttribute("aria-label"));
      if (button.title) link.title = button.title;
      link.setAttribute("data-whatsapp-link", "");
      while (button.firstChild) link.appendChild(button.firstChild);
      button.replaceWith(link);
    } else {
      button.addEventListener("click", () => openDialog($('#contact-dialog')));
    }
  });
  if (whatsappNumber) $('[data-contact-status]').textContent = text.configuredContact;

  const form = $('#demo-form');
  const fieldRules = [
    { name: "name", error: "name-error", message: text.nameError, valid: value => Boolean(value.trim()) },
    { name: "workshop", error: "workshop-error", message: text.workshopError, valid: value => Boolean(value.trim()) },
    { name: "phone", error: "phone-error", message: text.phoneError, valid: value => Boolean(internationalNumber(value)) }
  ];
  function validateField(rule) {
    const input = form.elements.namedItem(rule.name);
    const valid = rule.valid(input.value);
    const error = document.getElementById(rule.error);
    error.textContent = valid ? "" : rule.message;
    error.hidden = valid;
    input.setAttribute("aria-invalid", String(!valid));
    return valid;
  }
  fieldRules.forEach(rule => form.elements.namedItem(rule.name).addEventListener("input", () => {
    if (form.elements.namedItem(rule.name).getAttribute("aria-invalid") === "true") validateField(rule);
  }));
  form.addEventListener("submit", event => {
    event.preventDefault();
    let firstInvalid = null;
    fieldRules.forEach(rule => {
      if (!validateField(rule) && !firstInvalid) firstInvalid = form.elements.namedItem(rule.name);
    });
    if (firstInvalid) { firstInvalid.focus(); return; }
    const field = name => form.elements.namedItem(name).value.trim();
    const request = [
      text.requestHeading, "",
      `${text.name}: ${field("name")}`,
      `${text.workshop}: ${field("workshop")}`,
      `${text.phone}: ${asciiDigits(field("phone"))}`,
      `${text.interest}: ${form.elements.namedItem("interest").selectedOptions[0].textContent}`
    ];
    if (field("notes")) request.push(`${text.notes}: ${field("notes")}`);
    $('#request-text').value = request.join("\n");
    $('#request-status').textContent = "";
    if (whatsappNumber) {
      $('#request-whatsapp').hidden = false;
      $('#request-whatsapp').href = whatsappURL(request.join("\n"));
      $('#request-whatsapp span').textContent = text.continue;
      $('#request-note').textContent = text.configuredRequest;
    }
    openDialog($('#request-dialog'));
  });

  $('#copy-request').addEventListener("click", async () => {
    const field = $('#request-text');
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error("Clipboard requires a secure context.");
      await navigator.clipboard.writeText(field.value);
      $('#request-status').textContent = text.copied;
    } catch {
      field.focus(); field.select(); field.setSelectionRange(0, field.value.length);
      $('#request-status').textContent = text.copyFallback;
    }
  });
  $('#download-request').addEventListener("click", () => {
    const blob = new Blob(["\ufeff", $('#request-text').value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "AutoCare-Pro-Demo-Request.txt";
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('#request-status').textContent = text.downloaded;
  });
})();
