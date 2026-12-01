/**
 * CodeLink — main interactions
 *
 * Depends on js/i18n.js (window.I18N) for user-facing strings; every
 * dynamic string falls back to Arabic when i18n.js is not loaded, so the
 * page never shows a raw translation key.
 */
'use strict';

/**
 * Translate a UI key, falling back to the given Arabic string.
 */
function t(key, fallback) {
  if (window.I18N) return window.I18N.t(key);
  return fallback;
}

/* ---------- Mobile menu ---------- */
(function () {
  var menuBtn = document.getElementById('menuBtn');
  var mainNav = document.getElementById('mainNav');
  if (!menuBtn || !mainNav) return;

  function syncMenuLabel(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute(
      'aria-label',
      t(open ? 'menu.close' : 'menu.open', open ? 'إغلاق القائمة' : 'فتح القائمة')
    );
  }

  menuBtn.addEventListener('click', function () {
    syncMenuLabel(mainNav.classList.toggle('open'));
  });

  mainNav.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      mainNav.classList.remove('open');
      syncMenuLabel(false);
    }
  });

  // Keep the button label correct when the language changes.
  if (window.I18N) {
    window.I18N.onChange(function () {
      syncMenuLabel(mainNav.classList.contains('open'));
    });
  }
})();

/* ---------- Copy email ---------- */
(function () {
  var copyBtn = document.getElementById('copyBtn');
  var copyNote = document.getElementById('copyNote');
  if (!copyBtn || !copyNote) return;

  var EMAIL = 'codelink.sy@gmail.com';
  var resetTimer = null;

  function done() {
    copyNote.textContent = t('copy.doneNote', 'تم نسخ الإيميل — بانتظار رسالتك.');
    copyBtn.textContent = t('copy.done', 'تم النسخ');
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(function () {
      copyBtn.textContent = t('contact.copy', 'نسخ الإيميل');
      copyNote.textContent = '';
    }, 2600);
  }

  function fallbackCopy() {
    var ta = document.createElement('textarea');
    ta.value = EMAIL;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      copyNote.textContent = t('copy.fallbackPrefix', 'الإيميل: ') + EMAIL;
    }
    document.body.removeChild(ta);
  }

  copyBtn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, fallbackCopy);
    } else {
      fallbackCopy();
    }
  });

  // Reset the button label when the language changes mid-feedback.
  if (window.I18N) {
    window.I18N.onChange(function () {
      window.clearTimeout(resetTimer);
      copyBtn.textContent = t('contact.copy', 'نسخ الإيميل');
      copyNote.textContent = '';
    });
  }
})();

/* ---------- Footer year ---------- */
(function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ---------- Contact buttons: email + WhatsApp ---------- */
/* A plain mailto: or wa.me link silently does nothing on many desktops (no
   mail app installed, or wa.me blocked), so on desktop we open Gmail / the
   WhatsApp web page directly, and always show the address as a fallback.
   On phones the native mail / WhatsApp apps open instead. */
(function () {
  var EMAIL = 'codelink.sy@gmail.com';
  var WHATSAPP_NUMBER = '963951481594'; // international format, digits only
  var WHATSAPP_SHOWN = '\u2066+963 951 481 594\u2069';
  var isMobile = /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var note = document.getElementById('ctaNote');
  var waBtn = document.getElementById('waBtn');

  function say(key, fallback, extra) {
    if (note) note.textContent = t(key, fallback) + ' ' + extra;
  }
  function waText() {
    return encodeURIComponent(t('wa.text', 'مرحباً CodeLink، أريد الاستفسار عن مشروع.'));
  }

  document.querySelectorAll('[data-mailto]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (isMobile) return; // let the phone open its mail app
      e.preventDefault();
      var url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + EMAIL +
        '&su=' + encodeURIComponent(t('mailto.subject', 'طلب مشروع جديد'));
      // Open Gmail's compose window; if the browser blocks the new tab, use this one.
      var win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
      else window.location.href = url;
      try { if (navigator.clipboard) navigator.clipboard.writeText(EMAIL); } catch (err) { /* ignore */ }
      say('contact.mailNote', 'إذا لم تفتح نافذة الرسالة، راسلنا على:', EMAIL);
    });
  });

  if (waBtn) {
    function syncWa() {
      var base = isMobile ? 'https://wa.me/' + WHATSAPP_NUMBER + '?text='
                          : 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=';
      waBtn.setAttribute('href', base + waText());
      waBtn.setAttribute('target', '_blank');
      waBtn.setAttribute('rel', 'noopener');
    }
    waBtn.addEventListener('click', function () {
      say('contact.waNote', 'إذا لم يفتح واتساب، تواصل معنا على الرقم:', WHATSAPP_SHOWN);
    });
    syncWa();
    if (window.I18N) window.I18N.onChange(syncWa);
  }
})();