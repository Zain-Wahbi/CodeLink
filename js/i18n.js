/**
 * CodeLink — i18n (Arabic / English)
 *
 * How it works:
 *  - Every translatable element in index.html carries a data-i18n* attribute:
 *      data-i18n        -> plain text (textContent)
 *      data-i18n-html   -> HTML content (innerHTML, for elements with inner markup)
 *      data-i18n-aria   -> aria-label
 *      data-i18n-alt    -> img alt
 *      data-i18n-meta   -> meta content
 *  - setLanguage() flips <html lang> and <html dir>, swaps all strings,
 *    updates the mailto subjects and the Open Graph / Twitter meta tags,
 *    and persists the choice in localStorage.
 *  - The page is authored in Arabic, so it stays fully readable with JS disabled.
 *  - main.js subscribes via I18N.onChange() to refresh dynamic strings
 *    (menu button labels, copy-button feedback).
 */

'use strict';

var I18N = (function () {
  var SUPPORTED = ['ar', 'en'];
  var FALLBACK = 'ar';
  var STORAGE_KEY = 'codelink-lang';

  var translations = {
    ar: {
      'meta.title': 'CodeLink | شركة برمجيات في سوريا — تطوير مواقع وتطبيقات ومشاريع تخرج جامعية',
      'meta.description': 'CodeLink شركة برمجيات في سوريا: تطوير مواقع إلكترونية وتطبيقات ويب متجاوبة، مشاريع برمجية مخصصة وأنظمة إدارة وواجهات APIs، ودعم مشاريع التخرج والأبحاث والتدريب لطلاب الجامعات. راسلنا وابدأ مشروعك اليوم.',
      'brand.home': 'CodeLink — الرئيسية',
      'brand.top': 'CodeLink — العودة للأعلى',
      'brand.logoAlt': 'شعار CodeLink',
      'nav.aria': 'التنقل الرئيسي',
      'nav.about': 'من نحن',
      'nav.services': 'خدماتنا',
      'nav.process': 'كيف نعمل',
      'nav.faq': 'الأسئلة الشائعة',
      'nav.contact': 'تواصل معنا',
      'nav.cta': 'ابدأ مشروعك',
      'menu.open': 'فتح القائمة',
      'menu.close': 'إغلاق القائمة',
      'lang.switchTo': 'التبديل إلى الإنجليزية',
      'hero.title': 'نربط فكرتك <span class="accent">بالكود</span>… ونبنيها منتجاً كاملاً',
      'hero.lead': '<span class="latin">CodeLink</span> شركة برمجيات في سوريا وفريق هندسي يحوّل الأفكار إلى حلول برمجية حقيقية: تطوير مواقع إلكترونية وتطبيقات ويب للشركات، مشاريع برمجية مخصصة وأنظمة إدارة، ودعم مشاريع التخرج والأبحاث الأكاديمية لطلاب الجامعات.',
      'hero.cta1': 'راسلنا وابدأ مشروعك',
      'hero.cta2': 'تعرّف على خدماتنا',
      'hero.tagsAria': 'مجالات عملنا',
      'hero.tag1': 'مشاريع تخرج',
      'hero.tag2': 'أبحاث وتدريب',
      'hero.tag3': 'مواقع وتطبيقات',
      'hero.tag4': 'برمجيات مخصصة',
      'hero.logoAlt': 'شعار CodeLink الكامل — شركة برمجيات في سوريا لتطوير المواقع والتطبيقات ومشاريع التخرج',
      'about.title': 'من نحن',
      'about.sub': 'فريق صغير بروح كبيرة، يجمع بين الخبرة الأكاديمية والتنفيذ العملي.',
      'about.p1': '<strong><span class="latin">CodeLink</span></strong> شركة تقنية ناشئة أسّسها ثلاثة مهندسين، انطلقت من قناعة بسيطة: كل فكرة جيدة تستحق تنفيذاً برمجياً متقناً يليق بها.',
      'about.p2': 'نعمل على خطّين متوازيين: خدمات تقنية وأكاديمية لطلاب الجامعات — مشاريع تخرج، مشاريع تقنية معلومات، أبحاث وتدريب — ومشاريع برمجية مخصصة تُبنى عند الطلب، من مواقع وتطبيقات للشركات الصغيرة إلى أنظمة مصممة حسب حاجة كل عميل.',
      'about.p3': 'اسمُنا يلخّص شغلنا: نصل بين الفكرة والتنفيذ، وبين الطالب والمشروع، وبين العمل وحلّه الرقمي.',
      'fact1.title': 'مهندسون مؤسسون',
      'fact1.desc': 'فريق هندسي متكامل يقود مشروعك من البداية للنهاية',
      'fact2.title': 'مسارا عمل',
      'fact2.desc': 'خدمات أكاديمية للطلاب + مشاريع برمجية للعملاء والشركات',
      'fact3.title': 'نقطة تواصل واحدة',
      'fact3.desc': 'راسلنا مباشرة، ونتابع معك كل خطوة حتى التسليم',
      'services.title': 'خدماتنا البرمجية',
      'services.sub': 'خدمات برمجية متكاملة في سوريا: تطوير مواقع وتطبيقات، مشاريع تخرج جامعية، أبحاث وتدريب أكاديمي، وأنظمة مخصصة — تغطي احتياج الطالب والشركة على حدّ سواء.',
      'svc1.title': 'مشاريع التخرج الجامعية',
      'svc1.text': 'تنفيذ ودعم مشاريع تخرج طلاب الهندسة وتقنية المعلومات، من اختيار الفكرة حتى العرض النهائي.',
      'svc1.li1': 'مشاريع هندسة المعلوماتية والاتصالات',
      'svc1.li2': 'توثيق وشرح كامل للمشروع',
      'svc2.title': 'الأبحاث والتدريب الأكاديمي',
      'svc2.text': 'مساندة بحثية وتدريب عملي يساعد الطالب على فهم مشروعه وإتقانه، لا مجرد تسليمه.',
      'svc2.li1': 'أبحاث ومشاريع تقنية معلومات',
      'svc2.li2': 'تدريب عملي على أدوات المشروع وتقنياته',
      'svc3.title': 'مواقع وتطبيقات للشركات',
      'svc3.text': 'مواقع إلكترونية وتطبيقات عملية للشركات الصغيرة والأعمال الناشئة، بتصميم يعكس هويتك ويخدم عملاءك.',
      'svc3.li1': 'مواقع تعريفية ومتاجر إلكترونية',
      'svc3.li2': 'تطبيقات ويب متجاوبة مع الجوال',
      'svc4.title': 'مشاريع برمجية مخصصة',
      'svc4.text': 'أنظمة وحلول برمجية تُبنى عند الطلب وحسب مواصفاتك بالضبط، مهما كانت طبيعة عملك.',
      'svc4.li1': 'أنظمة إدارة ولوحات تحكم',
      'svc4.li2': 'واجهات برمجية <span class="latin">APIs</span> وربط بين الأنظمة',
      'process.title': 'كيف نعمل',
      'process.sub': 'أربع خطوات واضحة من أول رسالة حتى التسليم.',
      'step1.title': 'نسمع فكرتك',
      'step1.text': 'راسلنا واشرح مشروعك أو فكرتك بكلماتك، وسنطرح الأسئلة اللازمة لفهمها بدقة.',
      'step2.title': 'خطة واضحة',
      'step2.text': 'نحوّل الفكرة إلى خطة عمل محددة: نطاق المشروع، مراحله، ومدته الزمنية.',
      'step3.title': 'تنفيذ ومتابعة',
      'step3.text': 'ننفّذ المشروع مرحلة مرحلة، وتبقى على اطّلاع على التقدّم أولاً بأول.',
      'step4.title': 'تسليم وشرح',
      'step4.text': 'تستلم مشروعك كاملاً مع شرح وافٍ لكل جزء فيه، جاهزاً للاستخدام أو العرض.',
      'faq.title': 'الأسئلة الشائعة',
      'faq.sub': 'إجابات سريعة عن خدماتنا البرمجية وطريقة العمل معنا.',
      'faq1.q': 'ما هي الخدمات التي تقدّمها شركة CodeLink؟',
      'faq1.a': 'تقدّم CodeLink أربع خدمات أساسية: تنفيذ ودعم مشاريع التخرج الجامعية لطلاب الهندسة وتقنية المعلومات، الأبحاث والتدريب الأكاديمي، تطوير مواقع إلكترونية وتطبيقات ويب للشركات الصغيرة والأعمال الناشئة، وبناء مشاريع برمجية مخصصة عند الطلب مثل أنظمة الإدارة ولوحات التحكم والواجهات البرمجية APIs.',
      'faq2.q': 'هل تساعدون طلاب الجامعات في مشاريع التخرج؟',
      'faq2.a': 'نعم. ندعم طلاب الهندسة وتقنية المعلومات في مشاريع التخرج من اختيار الفكرة وبناء الخطة، مروراً بالتنفيذ مرحلة مرحلة، وحتى التوثيق الكامل والشرح الوافي والتحضير للعرض النهائي — بحيث يفهم الطالب مشروعه ويتقنه، لا مجرد يسلّمه.',
      'faq3.q': 'هل تطوّرون مواقع وتطبيقات للشركات الصغيرة؟',
      'faq3.a': 'نعم. نطوّر مواقع تعريفية ومتاجر إلكترونية وتطبيقات ويب متجاوبة مع الجوال للشركات الصغيرة والأعمال الناشئة، بتصميم يعكس هوية عملك ويخدم عملاءك، إضافة إلى أنظمة مخصصة تُبنى حسب طبيعة عملك بالضبط.',
      'faq4.q': 'كيف نبدأ مشروعاً مع CodeLink؟',
      'faq4.a': 'راسلنا عبر الإيميل <span class="latin">codelink.sy@gmail.com</span> واشرح فكرتك أو مشروعك بكلماتك. نسمع الفكرة أولاً ونطرح الأسئلة اللازمة لفهمها، ثم نحوّلها إلى خطة عمل واضحة بنطاق ومراحل ومدة زمنية، وننفّذ مع متابعة أولاً بأول حتى التسليم مع شرح كامل.',
      'faq5.q': 'هل تعملون مع عملاء خارج سوريا؟',
      'faq5.a': 'فريقنا في سوريا، ونعمل عن بُعد بالكامل عبر الإيميل: نقطة تواصل واحدة تتابع معك كل خطوة من أول رسالة حتى التسليم، بالعربية أو الإنجليزية.',
      'contact.title': 'عندك فكرة مشروع؟ خلّينا نبنيها معاً',
      'contact.text': 'سواء كنت طالباً عندك مشروع تخرج، أو صاحب عمل يحتاج موقعاً أو نظاماً خاصاً — رسالة واحدة تفصلك عن البداية.',
      'contact.cta': 'راسلنا عبر الإيميل',
      'contact.copy': 'نسخ الإيميل',
      'copy.done': 'تم النسخ',
      'copy.doneNote': 'تم نسخ الإيميل — بانتظار رسالتك.',
      'copy.fallbackPrefix': 'الإيميل: ',
      'footer.navAria': 'روابط الموقع',
      'footer.seo': 'CodeLink — شركة برمجيات في سوريا: تطوير مواقع إلكترونية وتطبيقات ويب، مشاريع برمجية مخصصة وأنظمة إدارة، مشاريع تخرج جامعية وأبحاث وتدريب أكاديمي لطلاب الجامعات.',
      'footer.rights': 'جميع الحقوق محفوظة.',
      'mailto.subject': 'طلب مشروع جديد'
    },
    en: {
      'meta.title': 'CodeLink | Software Company in Syria — Web & App Development and Graduation Projects',
      'meta.description': 'CodeLink is a software company in Syria: website and responsive web app development, custom software and management systems and APIs, plus graduation project, research and training support for university students. Email us and start your project today.',
      'brand.home': 'CodeLink — Home',
      'brand.top': 'CodeLink — Back to top',
      'brand.logoAlt': 'CodeLink logo',
      'nav.aria': 'Main navigation',
      'nav.about': 'About',
      'nav.services': 'Services',
      'nav.process': 'How we work',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',
      'nav.cta': 'Start your project',
      'menu.open': 'Open menu',
      'menu.close': 'Close menu',
      'lang.switchTo': 'Switch to Arabic',
      'hero.title': 'We turn your idea <span class="accent">into code</span>… and build it into a complete product',
      'hero.lead': '<span class="latin">CodeLink</span> is a software company in Syria and an engineering team that turns ideas into real software solutions: website and web app development for businesses, custom software and management systems, and graduation project and academic research support for university students.',
      'hero.cta1': 'Email us and start your project',
      'hero.cta2': 'Explore our services',
      'hero.tagsAria': 'Our areas of work',
      'hero.tag1': 'Graduation projects',
      'hero.tag2': 'Research & training',
      'hero.tag3': 'Websites & apps',
      'hero.tag4': 'Custom software',
      'hero.logoAlt': 'The full CodeLink logo — a software company in Syria for website and app development and graduation projects',
      'about.title': 'About us',
      'about.sub': 'A small team with a big spirit, combining academic expertise with hands-on execution.',
      'about.p1': '<strong><span class="latin">CodeLink</span></strong> is a tech startup founded by three engineers, built on a simple belief: every good idea deserves software execution worthy of it.',
      'about.p2': 'We work on two parallel tracks: tech and academic services for university students — graduation projects, IT projects, research and training — and custom software projects built on demand, from websites and apps for small businesses to systems designed around each client’s needs.',
      'about.p3': 'Our name sums up what we do: we connect the idea to the execution, the student to the project, and the business to its digital solution.',
      'fact1.title': 'Founding engineers',
      'fact1.desc': 'A complete engineering team leading your project from start to finish',
      'fact2.title': 'Lines of work',
      'fact2.desc': 'Academic services for students + software projects for clients and companies',
      'fact3.title': 'One point of contact',
      'fact3.desc': 'Message us directly, and we follow up with you at every step until delivery',
      'services.title': 'Our software services',
      'services.sub': 'Complete software services in Syria: website and app development, university graduation projects, academic research and training, and custom systems — covering the needs of students and businesses alike.',
      'svc1.title': 'University graduation projects',
      'svc1.text': 'Building and supporting graduation projects for engineering and IT students, from choosing the idea to the final presentation.',
      'svc1.li1': 'Computer and communications engineering projects',
      'svc1.li2': 'Full documentation and explanation of the project',
      'svc2.title': 'Research & academic training',
      'svc2.text': 'Research support and hands-on training that help the student understand and master their project — not just receive it.',
      'svc2.li1': 'IT research and projects',
      'svc2.li2': 'Practical training on the project’s tools and technologies',
      'svc3.title': 'Websites & apps for businesses',
      'svc3.text': 'Websites and practical apps for small businesses and startups, designed to reflect your identity and serve your customers.',
      'svc3.li1': 'Intro websites and online stores',
      'svc3.li2': 'Mobile-friendly responsive web apps',
      'svc4.title': 'Custom software projects',
      'svc4.text': 'Systems and software solutions built on demand and exactly to your specifications, whatever your business is.',
      'svc4.li1': 'Management systems and dashboards',
      'svc4.li2': '<span class="latin">APIs</span> and integrations between systems',
      'process.title': 'How we work',
      'process.sub': 'Four clear steps, from the first message to delivery.',
      'step1.title': 'We hear your idea',
      'step1.text': 'Message us and explain your project or idea in your own words, and we will ask the right questions to understand it precisely.',
      'step2.title': 'A clear plan',
      'step2.text': 'We turn the idea into a defined action plan: project scope, phases, and timeline.',
      'step3.title': 'Build & follow-up',
      'step3.text': 'We build the project step by step, keeping you updated on progress all along.',
      'step4.title': 'Delivery & walkthrough',
      'step4.text': 'You receive your complete project with a full walkthrough of every part, ready to use or present.',
      'faq.title': 'Frequently asked questions',
      'faq.sub': 'Quick answers about our software services and how we work.',
      'faq1.q': 'What services does CodeLink offer?',
      'faq1.a': 'CodeLink offers four core services: building and supporting university graduation projects for engineering and IT students, academic research and training, website and web app development for small businesses and startups, and custom software projects built on demand such as management systems, dashboards and APIs.',
      'faq2.q': 'Do you help university students with graduation projects?',
      'faq2.a': 'Yes. We support engineering and IT students with their graduation projects from choosing the idea and building the plan, through stage-by-stage implementation, to full documentation, a thorough walkthrough and preparation for the final presentation — so the student truly understands and masters their project, not just hands it in.',
      'faq3.q': 'Do you build websites and apps for small businesses?',
      'faq3.a': 'Yes. We build company websites, online stores and mobile-responsive web apps for small businesses and startups, with a design that reflects your identity and serves your customers, plus custom systems built to your exact line of work.',
      'faq4.q': 'How do we start a project with CodeLink?',
      'faq4.a': 'Email us at <span class="latin">codelink.sy@gmail.com</span> and describe your idea or project in your own words. We first hear the idea and ask the questions needed to understand it, then turn it into a clear work plan with scope, stages and timeline, and build it with step-by-step follow-up until delivery with a full walkthrough.',
      'faq5.q': 'Do you work with clients outside Syria?',
      'faq5.a': 'Our team is based in Syria and we work fully remotely over email: one point of contact follows up with you at every step, from the first message to delivery, in Arabic or English.',
      'contact.title': 'Got a project idea? Let’s build it together',
      'contact.text': 'Whether you are a student with a graduation project or a business owner needing a website or a custom system — one message is all it takes to start.',
      'contact.cta': 'Email us',
      'contact.copy': 'Copy email',
      'copy.done': 'Copied',
      'copy.doneNote': 'Email copied — waiting for your message.',
      'copy.fallbackPrefix': 'Email: ',
      'footer.navAria': 'Site links',
      'footer.seo': 'CodeLink — a software company in Syria: website and web app development, custom software and management systems, university graduation projects, and academic research and training for students.',
      'footer.rights': 'All rights reserved.',
      'mailto.subject': 'New project request'
    }
  };

  function getInitialLanguage() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (err) {
      /* storage unavailable (e.g. private mode) — fall through to default */
    }
    return FALLBACK;
  }

  var current = getInitialLanguage();

  function t(key) {
    var dict = translations[current] || translations[FALLBACK];
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    return translations[FALLBACK][key] || key;
  }

  function setMetaContent(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  }

  function applyTranslations() {
    var els;
    els = document.querySelectorAll('[data-i18n]');
    els.forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    els = document.querySelectorAll('[data-i18n-html]');
    els.forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
    els = document.querySelectorAll('[data-i18n-aria]');
    els.forEach(function (el) { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    els = document.querySelectorAll('[data-i18n-alt]');
    els.forEach(function (el) { el.setAttribute('alt', t(el.dataset.i18nAlt)); });
    els = document.querySelectorAll('[data-i18n-meta]');
    els.forEach(function (el) { el.setAttribute('content', t(el.dataset.i18nMeta)); });

    // Open Graph / Twitter cards follow the active language too.
    setMetaContent('meta[property="og:title"]', t('meta.title'));
    setMetaContent('meta[property="og:description"]', t('meta.description'));
    setMetaContent('meta[name="twitter:title"]', t('meta.title'));
    setMetaContent('meta[name="twitter:description"]', t('meta.description'));
    setMetaContent('meta[property="og:locale"]', current === 'ar' ? 'ar_SY' : 'en_US');

    // Mailto CTAs carry the email subject in the visitor's language.
    document.querySelectorAll('[data-mailto]').forEach(function (a) {
      a.href = 'mailto:codelink.sy@gmail.com?subject=' + encodeURIComponent(t('mailto.subject'));
    });

    // Toggle button shows the language you can switch TO.
    var btn = document.getElementById('langBtn');
    if (btn) {
      var other = current === 'ar' ? 'en' : 'ar';
      var label = btn.querySelector('.lang-label');
      if (label) {
        label.textContent = other === 'en' ? 'EN' : 'عربي';
        label.setAttribute('lang', other);
      }
      btn.setAttribute('aria-label', t('lang.switchTo'));
    }
  }

  function setLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) return;
    current = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      /* storage unavailable — the switch still works for this visit */
    }
    applyTranslations();
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: lang } }));
  }

  function init() {
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    applyTranslations();
    var btn = document.getElementById('langBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        setLanguage(current === 'ar' ? 'en' : 'ar');
      });
    }
  }

  init();

  return {
    t: t,
    setLanguage: setLanguage,
    get current() { return current; },
    onChange: function (fn) {
      document.addEventListener('languagechange', function (e) { fn(e.detail.lang); });
    }
  };
})();

window.I18N = I18N;
