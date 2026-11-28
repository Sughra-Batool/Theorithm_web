document.addEventListener('DOMContentLoaded', function () {
        'use strict';

        var root = document.querySelector('.thrm');
        var header = document.querySelector('.thrm-header');
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        var supportsIO = ('IntersectionObserver' in window);

        /* ------------------------------------------------------------------
           1. SHARED HELPERS
           ------------------------------------------------------------------ */
        function safeStorage(action, key, value) {
          try {
            if (action === 'get') { return window.sessionStorage.getItem(key); }
            if (action === 'remove') { window.sessionStorage.removeItem(key); }
          } catch (err) { /* storage unavailable: ignore */ }
          return null;
        }

        function pushPath(path) {
          if (!path) { return; }
          try { window.history.pushState({ path: path }, '', path); }
          catch (err) { /* file:// or sandboxed frames reject pushState */ }
        }

        function replacePath(path) {
          try { window.history.replaceState(null, '', path); }
          catch (err) { /* ignore */ }
        }

        function goTo(target) {
          if (!target) { return; }
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
          if (!target.hasAttribute('tabindex')) { target.setAttribute('tabindex', '-1'); }
          try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
        }

        /* ------------------------------------------------------------------
           2. RESTORE PATH FROM 404 REDIRECT AND SCROLL TO SECTION
           ------------------------------------------------------------------ */
        /*var redirectPath = safeStorage('get', 'redirectPath');
        if (redirectPath) {
          replacePath(redirectPath);
          safeStorage('remove', 'redirectPath');
        }*/

        var urlToSectionMap = {
          '/home': 'thrm-roadmap',
          '/research': 'thrm-research',
          '/technology': 'thrm-tech',
          '/assurance': 'thrm-assurance',
          '/human-excellence': 'thrm-human',
          '/learning': 'thrm-p01',
          '/world-models': 'thrm-p02',
          '/scientific-discovery': 'thrm-p03',
          '/decision-systems': 'thrm-p04',
          '/faq': 'thrm-faq',
          '/contact-us': 'thrm-contact',
          '/legal': 'thrm-legal',
          '/intellitecture': 'thrm-intel',
          '/emerging-technology': 'thrm-emerging'
        };

        var currentPath = window.location.pathname;
        if (urlToSectionMap[currentPath]) {
          var initialTarget = document.getElementById(urlToSectionMap[currentPath]);
          if (initialTarget) {
            window.setTimeout(function () {
              initialTarget.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
            }, 100);
          }
        }

        /* ------------------------------------------------------------------
           3. CORE SITE ANIMATIONS AND INTERACTIONS
           ------------------------------------------------------------------ */
        if (root) {
          // Footer year
          var yearEl = document.getElementById('thrm-year');
          if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

          // Entrance choreography (covers every section, including the integrated ones)
          var revealEls = Array.prototype.slice.call(root.querySelectorAll('[data-reveal]'));
          if (reduce || !supportsIO) {
            revealEls.forEach(function (el) {
              el.classList.add('is-in');
              el.removeAttribute('data-reveal');
            });
          } else {
            var revealIO = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-in');
                  revealIO.unobserve(entry.target);
                }
              });
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
            revealEls.forEach(function (el) { revealIO.observe(el); });
            root.addEventListener('animationend', function (event) {
              if (event.animationName === 'thrm-rise') {
                event.target.removeAttribute('data-reveal');
              }
            });
          }

          // Human Excellence capability rail
          var rails = Array.prototype.slice.call(root.querySelectorAll('.thrm-human2__rail'));
          rails.forEach(function (rail) {
            if (reduce || !supportsIO) {
              rail.classList.add('is-in');
              return;
            }
            var railIO = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  rail.classList.add('is-in');
                  railIO.disconnect();
                }
              });
            }, { threshold: 0.3 });
            railIO.observe(rail);
          });

          // Research road map accordions
          var cards = Array.prototype.slice.call(root.querySelectorAll('.thrm-card'));
          cards.forEach(function (card) {
            var btn = card.querySelector('.thrm-card__toggle');
            var panel = card.querySelector('.thrm-card__panel');
            if (!btn || !panel) { return; }
            if ('inert' in HTMLElement.prototype) { panel.inert = true; }
            btn.addEventListener('click', function () {
              var isOpen = card.classList.toggle('is-open');
              btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
              if ('inert' in HTMLElement.prototype) { panel.inert = !isOpen; }
            });
          });

          // Hover physics
          if (fine && !reduce) {
            Array.prototype.slice.call(root.querySelectorAll('.thrm-card, .thrm-layer')).forEach(function (card) {
              var raf = 0;
              var mx = 0, my = 0;
              card.addEventListener('pointermove', function (event) {
                var rect = card.getBoundingClientRect();
                if (!rect.width || !rect.height) { return; }
                mx = event.clientX - rect.left;
                my = event.clientY - rect.top;
                card.style.setProperty('--mx', mx + 'px');
                card.style.setProperty('--my', my + 'px');
                if (!raf) {
                  raf = window.requestAnimationFrame(function () {
                    raf = 0;
                    var rx = ((my / rect.height) - 0.5) * -2.0;
                    var ry = ((mx / rect.width) - 0.5) * 2.0;
                    card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
                    card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
                  });
                }
              }, { passive: true });
              card.addEventListener('pointerleave', function () {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
              });
            });
          }
        }

        /* ------------------------------------------------------------------
           4. EMERGING TECHNOLOGY EVALUATION: TABS AND RESEARCH FRONTIERS
           ------------------------------------------------------------------ */
        var ete = document.querySelector('.thrm-ete');
        if (ete) {
          var tablist = ete.querySelector('[role="tablist"]');
          if (tablist) {
            var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
            var activate = function (tab) {
              tabs.forEach(function (t) {
                var on = t === tab;
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.setAttribute('tabindex', on ? '0' : '-1');
                t.classList.toggle('is-active', on);
                var panel = document.getElementById(t.getAttribute('aria-controls'));
                if (panel) {
                  panel.hidden = !on;
                  panel.classList.toggle('is-active', on);
                }
              });
            };
            tabs.forEach(function (tab, i) {
              tab.addEventListener('click', function () { activate(tab); });
              tab.addEventListener('keydown', function (e) {
                var k = e.key, n = null;
                if (k === 'ArrowRight' || k === 'ArrowDown') { n = tabs[(i + 1) % tabs.length]; }
                else if (k === 'ArrowLeft' || k === 'ArrowUp') { n = tabs[(i - 1 + tabs.length) % tabs.length]; }
                else if (k === 'Home') { n = tabs[0]; }
                else if (k === 'End') { n = tabs[tabs.length - 1]; }
                if (n) { e.preventDefault(); n.focus(); activate(n); }
              });
            });
          }

          Array.prototype.forEach.call(ete.querySelectorAll('.thrm-ete__acc-q'), function (btn) {
            btn.addEventListener('click', function () {
              var item = btn.closest('.thrm-ete__acc-item');
              if (!item) { return; }
              var isOpen = btn.getAttribute('aria-expanded') === 'true';
              btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
              item.classList.toggle('is-open', !isOpen);
            });
          });
        }

        /* ------------------------------------------------------------------
           5. HEADER: MOBILE MENU, STICKY STATE, ACTIVE SECTION
           ------------------------------------------------------------------ */
        var mobileMenu = document.getElementById('thrm-header-mobile');
        var mobileToggle = header ? header.querySelector('.thrm-header__toggle') : null;

        function setMenuOpen(open) {
          if (!mobileMenu || !mobileToggle) { return; }
          mobileMenu.classList.toggle('is-open', open);
          mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
          mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }

        if (header && mobileMenu && mobileToggle) {
          mobileToggle.addEventListener('click', function () {
            setMenuOpen(!mobileMenu.classList.contains('is-open'));
          });
          document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
              setMenuOpen(false);
              mobileToggle.focus();
            }
          });
          document.addEventListener('click', function (event) {
            if (!mobileMenu.classList.contains('is-open')) { return; }
            if (header.contains(event.target)) { return; }
            setMenuOpen(false);
          });
        }

        if (header) {
          var onScroll = function () {
            header.classList.toggle('thrm-header--scrolled', window.scrollY > 10);
          };
          window.addEventListener('scroll', onScroll, { passive: true });
          onScroll();
        }

        // Active navigation state: the section crossing 40% of the viewport decides
        var navLinksAll = Array.prototype.slice.call(document.querySelectorAll('.thrm-header__menu a, .thrm-header__mobile a'));
        var groupSections = Array.prototype.slice.call(document.querySelectorAll('main > section[data-nav-group]'));
        var groupForLink = {
          '#thrm-research': 'research',
          '#thrm-tech': 'tech',
          '#thrm-assurance': 'assurance',
          '#thrm-human': 'human'
        };
        var navTicking = false;
        function updateActiveNav() {
          navTicking = false;
          var line = window.innerHeight * 0.4;
          var active = '';
          groupSections.forEach(function (section) {
            var rect = section.getBoundingClientRect();
            if (rect.top <= line && rect.bottom > line) {
              active = section.getAttribute('data-nav-group') || '';
            }
          });
          navLinksAll.forEach(function (link) {
            var isActive = !!active && groupForLink[link.getAttribute('href')] === active;
            if (isActive) { link.setAttribute('aria-current', 'true'); }
            else { link.removeAttribute('aria-current'); }
          });
        }
        function requestNavUpdate() {
          if (!navTicking) {
            navTicking = true;
            window.requestAnimationFrame(updateActiveNav);
          }
        }
        window.addEventListener('scroll', requestNavUpdate, { passive: true });
        window.addEventListener('resize', requestNavUpdate);
        updateActiveNav();

        /* ------------------------------------------------------------------
           6. CONTACT FORM OVERLAY
           ------------------------------------------------------------------ */
        var overlay = document.getElementById('thrm-contact-overlay');
        var formSection = document.getElementById('thrm-form-section');
        var thankYouSection = document.getElementById('thrm-thankyou-section');
        var contactForm = document.getElementById('thrm-contact-form');
        var formStatus = document.getElementById('thrm-form-status');
        var lastTrigger = null;

        if (header && overlay) {
          var updateHeaderHeight = function () {
            document.documentElement.style.setProperty('--thrm-header-height', header.offsetHeight + 'px');
          };
          updateHeaderHeight();
          window.addEventListener('resize', updateHeaderHeight);
        }

        function openOverlay(trigger) {
          if (!overlay) { return; }
          lastTrigger = trigger || null;
          if (contactForm) { contactForm.reset(); }
          if (formStatus) { formStatus.hidden = true; formStatus.textContent = ''; }
          if (formSection) { formSection.hidden = false; }
          if (thankYouSection) { thankYouSection.hidden = true; }
          overlay.hidden = false;
          document.body.style.overflow = 'hidden';
          var firstField = document.getElementById('thrm-company');
          if (firstField) { firstField.focus(); }
        }

        function closeOverlay() {
          if (!overlay || overlay.hidden) { return; }
          overlay.hidden = true;
          document.body.style.overflow = '';
          if (lastTrigger && document.contains(lastTrigger)) {
            try { lastTrigger.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
          }
          lastTrigger = null;
        }

        if (overlay) {
          Array.prototype.forEach.call(
            document.querySelectorAll('a[href="#thrm-contact"], a[href="https://www.theorithm.com/contact"]'),
            function (btn) {
              btn.addEventListener('click', function (e) {
                e.preventDefault();
                openOverlay(btn);
              });
            }
          );

          Array.prototype.forEach.call(document.querySelectorAll('.js-close-form'), function (btn) {
            btn.addEventListener('click', closeOverlay);
          });

          overlay.addEventListener('click', function (e) {
            if (e.target === overlay) { closeOverlay(); }
          });

          document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !overlay.hidden) { closeOverlay(); }
          });

          if (header) {
            Array.prototype.forEach.call(header.querySelectorAll('a'), function (link) {
              link.addEventListener('click', closeOverlay);
            });
          }
        }

        // Auto-open the contact overlay when arriving via ?open=contact
        if (overlay) {
          var openParam = new URLSearchParams(window.location.search).get('open');
          var isContactPath = window.location.pathname === '/contact-us' || window.location.pathname === '/contact-us/';
          if (openParam === 'contact' || isContactPath) {
            var cleanPath = window.location.pathname + window.location.hash;
            if (openParam === 'contact') {
              try { window.history.replaceState(null, '', cleanPath); } catch (err) { }
            }
            openOverlay(null);
          }
        }

        if (contactForm) {
          contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // The form uses novalidate, so validation is handled here
            if (!contactForm.checkValidity()) {
              if (formStatus) {
                formStatus.textContent = 'Please complete every field with valid details before submitting.';
                formStatus.hidden = false;
              }
              contactForm.reportValidity();
              return;
            }
            if (formStatus) { formStatus.hidden = true; }
          });
        }

        /* ------------------------------------------------------------------
           7. SECTION LINKS (clean-URL paths with anchor fallback)
           ------------------------------------------------------------------ */
        Array.prototype.forEach.call(document.querySelectorAll('a[data-path]'), function (link) {
          link.addEventListener('click', function (e) {
            var targetId = link.getAttribute('href');
            var cleanPath = link.getAttribute('data-path');

            if (cleanPath === '/home' || targetId === '#' || targetId === '#thrm-roadmap') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
              pushPath(cleanPath);
              setMenuOpen(false);
              return;
            }

            if (targetId && targetId.charAt(0) === '#' && targetId.length > 1) {
              var targetElement = document.querySelector(targetId);
              if (targetElement) {
                e.preventDefault();
                goTo(targetElement);
                pushPath(cleanPath);
              }
              setMenuOpen(false);
            }
          });
        });

        // Other in-page anchors (hero buttons, footer links) get the same scroll and focus behavior
        Array.prototype.forEach.call(document.querySelectorAll('a[href^="#thrm-"]:not([data-path]):not([href="#thrm-contact"])'), function (link) {
          link.addEventListener('click', function (e) {
            var target = document.querySelector(link.getAttribute('href'));
            if (target) { e.preventDefault(); goTo(target); }
          });
        });

        window.addEventListener('popstate', function () {
          var path = window.location.pathname;
          if (urlToSectionMap[path]) {
            var target = document.getElementById(urlToSectionMap[path]);
            if (target) { goTo(target); }
          } else if (path === '/' || path === '') {
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
          }
        });

        /* ------------------------------------------------------------------
           8. FAQ AND LEGAL TOGGLES
           ------------------------------------------------------------------ */
        Array.prototype.forEach.call(document.querySelectorAll('.thrm-faq__master-btn, .thrm-legal__master-toggle, .thrm-faq__q'), function (toggle) {
          toggle.addEventListener('click', function (e) {
            e.preventDefault();
            var isExpanded = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
          });
        });
      });