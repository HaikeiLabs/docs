// Tiny vanilla enhancements: theme toggle, copy buttons, mobile nav, GA4 events.
(function () {
  // GA4 events (C4). gtag is absent on localhost or when blocked, so track() is a no-op then.
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params);
    } catch (e) {}
  }
  // The build sets data-assistant on skills commands; the -a flag is the fallback.
  function classifyCopy(text, assistant, page) {
    var match = text.match(/\bcurl\b[^\n]*?\bhttps?:\/\/[^\s'"|]+/);
    if (match) {
      try {
        var script = new URL(match[0].match(/https?:\/\/[^\s'"|]+/)[0]);
        if (/\/install\.sh$/.test(script.pathname)) return { name: 'quickstart_copy', params: { kind: 'install_script', target: script.hostname + script.pathname } };
      } catch (e) {}
    }
    match = text.match(/\b(?:git\s+clone|gh\s+repo\s+clone)\s+(?:--?[^\s]+\s+)*([^\s'";|]+)/);
    if (match) {
      var clone = match[1].replace(/^https?:\/\/[^/]+\//, '').replace(/^ssh:\/\/[^/]+\//, '').replace(/^[^@\s]+@[^:]+:/, '').replace(/\.git\/?$/, '').replace(/\/$/, '');
      if (/^[\w.-]+\/[\w.-]+$/.test(clone)) return { name: 'quickstart_copy', params: { kind: 'git_clone', target: clone } };
    }
    match = text.match(/\b(?:docker|podman)\s+pull\s+([^\s'";|]+)/);
    if (match) return { name: 'quickstart_copy', params: { kind: 'docker_pull', target: match[1].split('@')[0] } };
    if (/\bskills add\b/.test(text)) {
      var flag = text.match(/\s-a\s+([\w-]+)/);
      return { name: 'skills_command_copy', params: { assistant: assistant || (flag ? flag[1] : 'auto'), page: page } };
    }
    var language = /\b(npm (install|i)|pnpm add|yarn add)\b/.test(text) ? 'ts'
      : /\b(pip3? install|uv (add|pip install))\b/.test(text) ? 'python'
      : /\bgo (get|install)\b/.test(text) ? 'go' : '';
    if (language) return { name: 'sdk_install_copy', params: { language: language } };
    // D-2 (share links): on QuickStart pages, the agent prompt block (it tells the agent
    // to read the quickstart's markdown) and the kei login / kei connect commands are the
    // prompt-copy funnel step. The event stays quickstart_copy and the target is the
    // QuickStart slug; the copied text itself is never sent.
    var quickstart = page.match(/^\/quickstart\/([\w-]+)\/?$/);
    if (quickstart) {
      if (text.indexOf('https://docs.haikeilabs.com/quickstart/') !== -1) return { name: 'quickstart_copy', params: { kind: 'agent_prompt', target: quickstart[1] } };
      if (/^\s*kei (?:login|connect)\b/.test(text)) return { name: 'quickstart_copy', params: { kind: 'kei_connect', target: quickstart[1] } };
    }
    return null;
  }
  function outboundDestination(href) {
    var host;
    try { host = new URL(href).hostname; } catch (e) { return null; }
    if (host === 'github.com' || host.slice(-11) === '.github.com') return 'github';
    if (host === 'discord.gg' || host === 'discord.com' || host.slice(-12) === '.discord.com') return 'discord';
    if (host === 'substack.com' || host.slice(-13) === '.substack.com') return 'substack';
    return null;
  }
  function githubRepo(href) {
    try {
      var url = new URL(href);
      if (url.hostname !== 'github.com') return '';
      var parts = url.pathname.split('/').filter(Boolean);
      return parts.length >= 2 ? parts[0] + '/' + parts[1].replace(/\.git$/, '') : '';
    } catch (e) { return ''; }
  }
  window.haikeiAnalytics = { track: track, classifyCopy: classifyCopy, outboundDestination: outboundDestination };

  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  function renderMermaid() {
    if (!window.mermaid) return;
    var dark = root.dataset.theme === 'dark';
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      themeVariables: dark ? {
        background: '#07110d', primaryColor: '#064e3b', primaryTextColor: '#f6f8f6',
        primaryBorderColor: '#34d399', lineColor: '#6ee7b7', secondaryColor: '#0f1c17',
        tertiaryColor: '#0b1712', nodeTextColor: '#f6f8f6', mainBkg: '#064e3b',
        clusterBkg: '#0f1c17', clusterBorder: '#34d399', edgeLabelBackground: '#0f1c17',
        fontFamily: 'Inter, system-ui, sans-serif'
      } : {
        background: '#f6f8f6', primaryColor: '#d1fae5', primaryTextColor: '#07110d',
        primaryBorderColor: '#047857', lineColor: '#047857', secondaryColor: '#ffffff',
        tertiaryColor: '#ecfdf5', nodeTextColor: '#07110d', mainBkg: '#d1fae5',
        clusterBkg: '#ffffff', clusterBorder: '#047857', edgeLabelBackground: '#ffffff',
        fontFamily: 'Inter, system-ui, sans-serif'
      }
    });
    var wrappers = document.querySelectorAll('.mermaid-wrap');
    wrappers.forEach(function (wrapper) {
      wrapper.innerHTML = '<pre class="mermaid"></pre>';
      wrapper.firstElementChild.textContent = wrapper.getAttribute('data-source');
    });
    window.mermaid.run({ nodes: document.querySelectorAll('pre.mermaid') });
  }
  function paint() { toggle.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; }
  toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('haikei-theme', next); } catch (e) {}
    paint();
    renderMermaid();
  });
  paint();
  renderMermaid();

  // A link to a closed reference table, or to something inside it, opens the table.
  function openLinkedDisclosure() {
    var target = document.getElementById(location.hash.slice(1));
    var disclosure = target && target.closest('.disclosure');
    if (!disclosure || disclosure.open) return;
    disclosure.open = true;
    target.scrollIntoView();
  }
  if (document.querySelectorAll('.disclosure').length) {
    window.addEventListener('hashchange', openLinkedDisclosure);
    openLinkedDisclosure();
  }

  var nav = document.querySelector('.nav-toggle');
  nav.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    nav.setAttribute('aria-expanded', String(open));
    nav.textContent = open ? 'Close menu' : 'Menu';
  });

  // Header menus close on Escape, on a click elsewhere and when focus moves on.
  // The menus in the mobile panel are accordions and stay open.
  function closeMenus(except) {
    document.querySelectorAll('.site-header .site-menu[open]').forEach(function (menu) {
      if (menu !== except) menu.open = false;
    });
  }
  ['click', 'focusin'].forEach(function (type) {
    document.addEventListener(type, function (event) {
      closeMenus(event.target.closest && event.target.closest('.site-menu'));
    });
  });
  document.querySelectorAll('.site-header .site-menu').forEach(function (menu) {
    // The name attribute does this natively; older browsers need the toggle event.
    menu.addEventListener('toggle', function () { if (menu.open) closeMenus(menu); });
  });
  document.addEventListener('keydown', function (event) {
    var open = event.key === 'Escape' && document.querySelector('.site-header .site-menu[open]');
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
  });

  document.querySelectorAll('[data-nav-product]').forEach(function (button) {
    button.addEventListener('click', function () {
      var product = button.getAttribute('data-nav-product');
      document.querySelectorAll('[data-nav-product]').forEach(function (tab) {
        tab.setAttribute('aria-pressed', String(tab === button));
      });
      document.querySelectorAll('[data-nav-tree]').forEach(function (tree) {
        tree.hidden = tree.getAttribute('data-nav-tree') !== product;
      });
    });
  });

  // Search the published page manifest. Never send the query text to analytics.
  var searchIndex;
  var searchRequest;
  function loadSearchIndex() {
    if (!searchRequest) searchRequest = fetch('/index.json').then(function (response) {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).then(function (entries) { searchIndex = entries; return entries; });
    return searchRequest;
  }
  function setupSearch(box) {
    var input = box.querySelector('[data-search-box]');
    var results = box.querySelector('.search-results');
    var activeIndex = -1;
    var timer;
    function hide() {
      results.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      activeIndex = -1;
    }
    function show(entries) {
      results.replaceChildren();
      entries.forEach(function (entry, index) {
        var item = document.createElement('li');
        item.setAttribute('role', 'option');
        var link = document.createElement('a');
        link.href = entry.path;
        link.textContent = entry.nav_title || entry.title;
        var category = document.createElement('span');
        category.className = 'search-result-category';
        category.textContent = entry.product;
        item.append(link, category);
        link.addEventListener('mouseenter', function () { activeIndex = index; markActive(); });
        results.append(item);
      });
      results.hidden = entries.length === 0;
      input.setAttribute('aria-expanded', String(entries.length > 0));
      activeIndex = -1;
    }
    function markActive() {
      Array.prototype.forEach.call(results.querySelectorAll('a'), function (link, index) {
        link.setAttribute('aria-selected', String(index === activeIndex));
        if (index === activeIndex) link.scrollIntoView({ block: 'nearest' });
      });
    }
    input.addEventListener('input', function () {
      var query = input.value.trim().toLowerCase();
      clearTimeout(timer);
      if (!query) { hide(); return; }
      loadSearchIndex().then(function (entries) {
        var matches = entries.filter(function (entry) {
          return (entry.nav_title + ' ' + entry.title + ' ' + entry.product).toLowerCase().includes(query);
        }).slice(0, 8);
        show(matches);
        timer = setTimeout(function () {
          window.haikeiAnalytics.track('docs_search', { query_length: input.value.length, result_count: matches.length });
        }, 250);
      }).catch(hide);
    });
    input.addEventListener('keydown', function (event) {
      var links = results.querySelectorAll('a');
      if (event.key === 'ArrowDown' && links.length) {
        event.preventDefault(); activeIndex = (activeIndex + 1) % links.length; markActive();
      } else if (event.key === 'ArrowUp' && links.length) {
        event.preventDefault(); activeIndex = activeIndex <= 0 ? links.length - 1 : activeIndex - 1; markActive();
      } else if (event.key === 'Enter' && activeIndex >= 0 && links[activeIndex]) {
        event.preventDefault(); links[activeIndex].click();
      } else if (event.key === 'Escape') hide();
    });
    document.addEventListener('click', function (event) { if (!box.contains(event.target)) hide(); });
  }
  document.querySelectorAll('.docs-search').forEach(setupSearch);
  document.addEventListener('keydown', function (event) {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var input = document.querySelector('.header-search [data-search-box]');
    if (input) { event.preventDefault(); input.focus(); }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
      document.body.classList.remove('nav-open');
      nav.setAttribute('aria-expanded', 'false');
      nav.textContent = 'Menu';
      nav.focus();
    }
  });

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.copy');
    if (!button || button.textContent === 'Copied') return;
    // Prompt buttons carry their text; their label comes back after "Copied".
    var label = button.textContent;
    var done = function () {
      button.textContent = 'Copied';
      setTimeout(function () { button.textContent = label; }, 1500);
    };
    var prompt = button.getAttribute('data-prompt');
    if (prompt) {
      track('docs_page_action', { action: 'copy_prompt', path: location.pathname });
      if (navigator.clipboard) navigator.clipboard.writeText(prompt).then(done);
      return;
    }
    var block = button.closest('.code-block');
    var codeNode = block.querySelector('code').cloneNode(true);
    var courseLines = codeNode.querySelectorAll('.course-code-line');
    codeNode.querySelectorAll('.course-mark, .course-mark-empty').forEach(function (mark) { mark.remove(); });
    var code = courseLines.length ? Array.from(courseLines, function (line) { return line.textContent; }).join('\n') : codeNode.textContent;
    var copied = classifyCopy(code, block.getAttribute('data-assistant') || '', location.pathname);
    if (copied) track(copied.name, copied.params);
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done);
  });

  // Agent tabs on the home (R3). Without JavaScript they are links to stacked panels.
  document.querySelectorAll('[data-tabs]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('a[href^="#"]'));
    var panelOf = function (tab) { return document.getElementById(tab.getAttribute('href').slice(1)); };
    function select(current) {
      tabs.forEach(function (tab) {
        var on = tab === current;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panelOf(tab).classList.toggle('is-active', on);
      });
    }
    function fromHash() {
      return tabs.filter(function (tab) { return tab.getAttribute('href') === location.hash; })[0];
    }
    list.setAttribute('role', 'tablist');
    tabs.forEach(function (tab, index) {
      var panel = panelOf(tab);
      tab.id = panel.id + '-tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        select(tab);
        history.replaceState(null, '', tab.getAttribute('href'));
      });
      tab.addEventListener('keydown', function (event) {
        var next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (event.key === ' ') { event.preventDefault(); tab.click(); return; }
        if (next === undefined) return;
        event.preventDefault();
        next = tabs[(next + tabs.length) % tabs.length];
        next.focus();
        next.click();
      });
    });
    select(fromHash() || tabs[0]);
    if (fromHash()) list.scrollIntoView();
    window.addEventListener('hashchange', function () {
      if (!fromHash()) return;
      select(fromHash());
      list.scrollIntoView();
    });
  });

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var card = link.closest('.path-card[data-path]');
    if (card) {
      var params = { path: card.getAttribute('data-path') };
      var placement = link.getAttribute('data-placement');
      if (placement) params.placement = placement;
      track('path_choice', params);
    } else if (link.hasAttribute('data-placement')) {
      track('path_choice', { path: link.pathname, placement: link.getAttribute('data-placement') });
    }
    var destination = outboundDestination(link.href);
    if (destination) {
      var outbound = { destination: destination };
      var repo = destination === 'github' && githubRepo(link.href);
      if (repo) outbound.repo = repo;
      track('outbound_click', outbound);
    }
  });

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('button[data-checkpoint]');
    if (!button) return;
    var main = button.closest('main[data-tutorial]');
    if (!main) return;
    track(button.getAttribute('data-checkpoint'), { tutorial: main.getAttribute('data-tutorial'), language: button.getAttribute('data-language') });
    var confirmation = button.nextElementSibling;
    if (confirmation) confirmation.textContent = 'Nice.';
  });

  document.addEventListener('click', function (event) {
    var action = event.target.closest && event.target.closest('[data-page-action]');
    if (!action) return;
    track('docs_page_action', { action: action.getAttribute('data-page-action'), path: location.pathname });
    if (action.getAttribute('data-page-action') === 'view_markdown') return;
    event.preventDefault();
    var status = action.closest('.page-links').querySelector('.page-action-status');
    var text = action.getAttribute('data-prompt');
    if (action.getAttribute('data-page-action') === 'copy_markdown') {
      text = fetch(action.getAttribute('data-markdown-url')).then(function (response) {
        if (!response.ok) throw new Error('Markdown unavailable');
        return response.text();
      });
    }
    Promise.resolve(text).then(function (value) {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      return navigator.clipboard.writeText(value);
    }).then(function () {
      status.textContent = 'Copied.';
      setTimeout(function () { status.textContent = ''; }, 1600);
    }).catch(function () {
      status.textContent = 'Copy unavailable in this browser.';
    });
  });

  // Send feedback (R10): multipart form data to the guest bug-report endpoint, with no credential.
  // TODO(confirm): the guest endpoint is live in production.
  var FEEDBACK_URL = 'https://api.haikeilabs.com/api/v1/bug-reports';
  var feedback = document.querySelector('.feedback');
  var feedbackForm = feedback && feedback.querySelector('.feedback-form');
  if (feedbackForm) feedbackForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var error = feedback.querySelector('.feedback-error');
    var send = feedbackForm.querySelector('button[type="submit"]');
    var choice = feedbackForm.querySelector('input[name="useful"]:checked');
    var message = feedbackForm.elements.message.value.trim();
    function fail(text, help) {
      error.querySelector('[data-feedback-message]').textContent = text;
      error.querySelector('[data-feedback-help]').hidden = !help;
      error.hidden = false;
    }
    error.hidden = true;
    if (!choice && !message) { fail('Choose Helpful or Not helpful, or tell us what to change.', false); return; }
    // The page path is in the text too: the endpoint masks long path segments as ":id".
    var about = (choice ? choice.value + '\n' : '') + 'Page: ' + location.pathname;
    var report = new FormData();
    report.append('source', 'docs');
    report.append('page', location.pathname);
    report.append('description', message ? about + '\n\n' + message : about);
    send.disabled = true;
    fetch(FEEDBACK_URL, { method: 'POST', body: report, credentials: 'omit' }).then(function (response) {
      if (response.ok) {
        feedbackForm.hidden = true;
        feedback.querySelector('.feedback-done').textContent = 'Thanks. Your feedback went to the team.';
      } else if (response.status === 429) fail('Too many reports from your network. Try again in a few minutes.', true);
      else throw new Error('Feedback was not accepted');
    }).catch(function () {
      fail('Your feedback didn’t send. Try again in a few minutes.', true);
    }).then(function () { send.disabled = false; });
  });

  // tutorial_start: once the reader scrolls past the "Before you start" heading.
  var tutorialMain = document.querySelector('main[data-tutorial]');
  var start = tutorialMain && tutorialMain.querySelector('#before-you-start');
  if (start) {
    var onScroll = function () {
      if (start.getBoundingClientRect().bottom >= 0) return;
      window.removeEventListener('scroll', onScroll);
      track('tutorial_start', { tutorial: tutorialMain.getAttribute('data-tutorial') });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
