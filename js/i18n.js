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

/* ---------- WhatsApp button ---------- */
/* International format, digits only (no +, spaces or dashes).
   If left empty, the button does nothing. */
(function () {
  var WHATSAPP_NUMBER = '963951481594';
  var btn = document.getElementById('waBtn');
  if (!btn) return;

  function sync() {
    if (!WHATSAPP_NUMBER) {
      btn.setAttribute('aria-disabled', 'true');
      btn.setAttribute('href', '#contact');
      return;
    }
    btn.removeAttribute('aria-disabled');
    btn.setAttribute('href', 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' +
      encodeURIComponent(t('wa.text', 'مرحباً CodeLink، أريد الاستفسار عن مشروع.')));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  }
  btn.addEventListener('click', function (e) {
    if (!WHATSAPP_NUMBER) e.preventDefault();
  });
  sync();
  if (window.I18N) window.I18N.onChange(sync);
})();