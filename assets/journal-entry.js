/* Keep the in-page OneRay experience and the stand-alone journal in sync. */
(() => {
  'use strict';
  const root = document.documentElement;
  const links = [...document.querySelectorAll('a[data-journal],a[data-software-journal]')];
  if (!links.length) return;
  const refresh = () => {
    for (const a of links) {
      const section = a.hasAttribute('data-software-journal') ? 'software' : a.dataset.journal === 'timeline' ? 'timeline' : 'highlights';
      const language = root.lang === 'en' ? 'en' : 'zh';
      const mode = root.dataset.theme === 'dark' ? '1' : '0';
      a.href = './journal.html?v=0f9fdefeca052505&lang=' + language + '&mode=' + mode +
        '&via=' + section + (section === 'timeline' ? '#tree' : '');
    }
  };
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
  document.addEventListener('maxr:language',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
