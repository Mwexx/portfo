(() => {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('menu-toggle');
  const installButton = document.getElementById('install-app');
  const installTriggers = [...document.querySelectorAll('[data-install-app]')];
  const installDialog = document.getElementById('install-help');
  const installInstructions = document.getElementById('install-instructions');
  const installConfirm = document.getElementById('install-confirm');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main section[id], main[id]')];
  let installPrompt = null;

  const closeMenu = () => {
    sidebar.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };

  toggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  const openInstallHelp = () => {
    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    installInstructions.textContent = isAppleMobile
      ? 'In Safari, tap Share, then choose “Add to Home Screen” and tap Add.'
      : 'Open your browser menu and choose “Install app” or “Install this site as an app”. On Android, you can also choose “Add to Home screen”.';
    installConfirm.hidden = !installPrompt;
    installDialog.showModal();
  };

  const startInstall = async () => {
    if (!installPrompt) return openInstallHelp();
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
    installDialog.close();
  };

  installTriggers.forEach(button => button.addEventListener('click', startInstall));
  installButton.addEventListener('click', startInstall);
  installConfirm.addEventListener('click', startInstall);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    installButton.hidden = true;
    installDialog.close();
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(error => {
      console.error('Portfolio offline support could not be enabled:', error);
    }));
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (window.innerWidth <= 760 && sidebar.classList.contains('open') &&
        !sidebar.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });

  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    installButton.hidden = true;
    installTriggers.forEach(button => { button.hidden = true; });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => {
        const active = link.hash === `#${visible.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: [0, .1, .3] });
    sections.forEach(section => observer.observe(section));
  }
})();
