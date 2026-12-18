// Motion and click sounds for the portfolio.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var root = document.documentElement;

  // ---------- words that write themselves ----------
  // Thai has no spaces between words, so let the browser find the breaks. "|" marks a line break.
  function writeWords(text, t0, step) {
    var parts = window.Intl && Intl.Segmenter
      ? Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(text), function (x) { return x.segment; })
      : text.split(/(\s+)/);
    var k = 0;
    var html = parts.map(function (w) {
      if (w === '|') return '<br>';
      if (/^\s+$/.test(w)) return w;
      return '<span class="mx-w" aria-hidden="true"><span style="--d:' + (t0 + (k++) * step).toFixed(2) + 's">' + w + '</span></span>';
    }).join('');
    return { html: html, end: t0 + k * step };
  }
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.5h2c.7-1.3 2.2-2.5 4.3-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  // a frosted note that lands, shrinks into place and writes itself once it scrolls into view
  function note(text, role, dark) {
    var w = writeWords(text, 0.75, 0.09);
    var el = document.createElement('div');
    el.className = 'mx-note mx-hold' + (dark ? ' mx-dark' : '');
    el.setAttribute('aria-label', text.replace('|', ' ') + ' — Preeyanun Inta, ' + role);
    el.innerHTML = '<q>' + w.html + '</q><div class="mx-who" style="--d:' + (w.end + 0.15).toFixed(2) + 's"><b>PI</b>' +
      '<span>Preeyanun Inta<br>' + role + '</span>' + HEART + '</div>';
    return el;
  }

  // ---------- hero intro ----------
  var hero = document.getElementById('top');
  var h1 = hero && hero.querySelector('h1');
  if (h1) {
    var lines = h1.innerHTML.split(/<br\s*\/?>/i);
    var n = 0;
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = lines.map(function (line) {
      var chars = line.trim().split('').map(function (c) {
        return '<span class="mx-ch" aria-hidden="true" style="--i:' + (n++) + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
      }).join('');
      return '<span class="mx-line">' + chars + '</span>';
    }).join('');
  }
  if (hero) {
    var textCol = hero.querySelector('h1').parentElement;
    var kids = textCol.children;
    if (kids[0]) kids[0].classList.add('mx-eyebrow');
    var pills = kids[2] ? kids[2].children : [];
    Array.prototype.forEach.call(pills, function (p, i) { p.classList.add('mx-pill'); p.style.setProperty('--d', (900 + i * 80) + 'ms'); });
    if (kids[3]) { kids[3].setAttribute('aria-label', kids[3].textContent); kids[3].innerHTML = writeWords(kids[3].textContent, 1.15, 0.05).html; }
    if (kids[4]) { kids[4].classList.add('mx-fade'); kids[4].style.setProperty('--d', '1300ms'); }
    var shapes = hero.querySelectorAll('[aria-hidden="true"][style*="position: absolute"]');
    if (shapes[0]) shapes[0].classList.add('mx-block');
    if (shapes[1]) shapes[1].classList.add('mx-float-a');
    if (shapes[2]) shapes[2].classList.add('mx-float-b');
    var photo = hero.querySelector('img');
    if (photo) {
      // wrap the picture so it can zoom inside the arch
      var frame = document.createElement('div');
      frame.className = 'mx-frame mx-photo';
      photo.parentNode.insertBefore(frame, photo);
      frame.appendChild(photo);
      var badge = frame.nextElementSibling;
      if (badge) badge.style.display = 'none';
      if (badge) { badge.style.display = ''; badge.classList.add('mx-badge'); }
      photo = frame;
    }
    // gentle parallax: shapes drift against the mouse, at different depths
    if (finePointer.matches && !reduce.matches) {
      var layers = [[shapes[0], 6], [shapes[1], -14], [shapes[2], 18], [photo, -4]];
      layers.forEach(function (l) { if (l[0]) l[0].classList.add('mx-par'); });
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (l) { if (l[0]) l[0].style.translate = (x * l[1]).toFixed(1) + 'px ' + (y * l[1]).toFixed(1) + 'px'; });
      });
      hero.addEventListener('mouseleave', function () {
        layers.forEach(function (l) { if (l[0]) l[0].style.translate = '0px 0px'; });
      });
    }
  }

  // ---------- self-written notes beside each section's heading ----------
  var NOTES = {
    overview: ['ทุกภาพมีเรื่องเล่า —|หน้าที่ของฉันคือเล่าให้ถึงคนดู', 'Content Creator']
  };
  var dark = { video: 1, event: 1, contact: 1 };
  var noteIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('mx-hold'); noteIO.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;
  Object.keys(NOTES).forEach(function (id) {
    var h2 = document.querySelector('#' + id + ' h2');
    if (!h2) return;
    var n = note(NOTES[id][0], NOTES[id][1], dark[id]);
    if (id === 'contact') { n.style.margin = '0'; h2.insertAdjacentElement('afterend', n); }
    else h2.parentElement.appendChild(n);
    if (noteIO) noteIO.observe(n); else n.classList.remove('mx-hold');
  });

  // ---------- premium layer: flowing mesh gradient, glowing buttons, rolling skills ----------
  function mesh(section, dark) {
    if (!section) return;
    var m = document.createElement('div');
    m.className = 'mx-mesh' + (dark ? ' mx-mesh-dark' : '');
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<i></i><i></i><i></i><i></i>';
    section.classList.add('mx-has-mesh');
    section.insertBefore(m, section.firstChild);
  }
  mesh(document.getElementById('top'));
  mesh(document.getElementById('contact'), true);

  var glowBtns = document.querySelectorAll('#top a[href="#video"], header a[href="#contact"]');
  Array.prototype.forEach.call(glowBtns, function (a) { a.classList.add('mx-glow'); });

  var SKILLS = [
    ['Content Creation', 'p-community.jpg'], ['Photography', 'she-2.jpg'], ['Video Editing', 'p-teams.jpg'],
    ['Event Production', 'forum-live.jpg'], ['Storytelling', 'she-1.jpg'], ['Live Production', 'bts-4.jpg'],
    ['Behind the Scenes', 'bts-3.jpg'], ['Copywriting', 'p-alumni.jpg'], ['Graphic Design', 'forum-poster.jpg'],
    ['Corporate Comms', 'bts-2.jpg']
  ];
  var ov = document.getElementById('overview');
  if (ov) {
    var sk = document.createElement('section');
    sk.className = 'mx-skills';
    sk.setAttribute('aria-label', 'สิ่งที่ฉันทำ');
    var pics = SKILLS.map(function (k, i) { return '<img src="assets/' + k[1] + '" alt="" loading="lazy"' + (i ? '' : ' class="on"') + '>'; }).join('');
    var list = SKILLS.concat(SKILLS).map(function (k) { return '<li>' + k[0] + '</li>'; }).join('');
    sk.innerHTML = '<div class="mx-skills-in">' +
      '<div class="mx-skills-pic">' + pics + '<span class="mx-skills-n">01 / ' + (SKILLS.length < 10 ? '0' : '') + SKILLS.length + '</span></div>' +
      '<div class="mx-skills-txt"><div class="mx-skills-k">What I do — สิ่งที่ฉันทำ</div>' +
      '<div class="mx-skills-win"><ul>' + list + '</ul></div>' +
      '<p class="mx-skills-p">เล่าเรื่องขององค์กรครบทุกขั้น — ตั้งแต่คิด ถ่าย ตัดต่อ เขียน จนถึงวันงานจริง</p></div></div>';
    ov.parentNode.insertBefore(sk, ov);
    var ul = sk.querySelector('ul'), lis = ul.children, imgs = sk.querySelectorAll('.mx-skills-pic img'), num = sk.querySelector('.mx-skills-n');
    var idx = 0, ROW = 0;
    var setActive = function (instant) {
      ROW = lis[0].offsetHeight;
      ul.style.transition = instant ? 'none' : '';
      ul.style.transform = 'translateY(' + (-(idx) * ROW + ROW * 2) + 'px)';
      Array.prototype.forEach.call(lis, function (li, i) { li.classList.toggle('on', i === idx); li.classList.toggle('near', Math.abs(i - idx) === 1); });
      var k = idx % SKILLS.length;
      Array.prototype.forEach.call(imgs, function (im, i) { im.classList.toggle('on', i === k); });
      num.textContent = (k + 1 < 10 ? '0' : '') + (k + 1) + ' / ' + (SKILLS.length < 10 ? '0' : '') + SKILLS.length;
    };
    setActive(true);
    window.addEventListener('resize', function () { setActive(true); });
    if (!reduce.matches) {
      var visible = false;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(sk);
      setInterval(function () {
        if (!visible || document.hidden) return;
        idx++;
        setActive(false);
        if (idx === SKILLS.length) {               // second copy reached: jump back without a visible jump
          setTimeout(function () { idx = 0; setActive(true); }, 750);
        }
      }, 1700);
    }
  }

  // ---------- moving ribbon ----------
  var overview = document.getElementById('contact');
  if (overview) {
    var words = ['Content Creator', 'Photographer', 'Video Editor', 'Event Production', 'Storytelling', 'Corporate Communications'];
    var spans = words.concat(words).concat(words).concat(words).map(function (w) { return '<span>' + w + '</span>'; }).join('');
    var bar = document.createElement('div');
    bar.className = 'mx-marquee';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="mx-track">' + spans + '</div>';
    overview.parentNode.insertBefore(bar, overview);
  }

  // ---------- scroll progress + header shadow ----------
  var progress = document.createElement('div');
  progress.className = 'mx-progress';
  document.body.appendChild(progress);
  var header = document.querySelector('header');
  function onScroll() {
    var max = root.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    if (header) header.classList.toggle('mx-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- glass tags on the work pictures ----------
  // a small frosted label lands on a picture and writes itself when the picture scrolls into view
  var tagIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('mx-hold'); tagIO.unobserve(e.target); } });
  }, { threshold: 0.55 }) : null;
  function tag(host, title, sub, opts) {
    opts = opts || {};
    var w = writeWords(title, 0.55, 0.08);
    var t = document.createElement('div');
    t.className = 'mx-tag mx-hold' + (opts.pos ? ' mx-' + opts.pos : '') + (opts.light ? ' mx-tag-light' : '');
    t.setAttribute('aria-hidden', 'true');
    t.innerHTML = (opts.live ? '<i class="mx-live"></i>' : '') + '<span class="mx-tag-t">' + w.html + '</span>' +
      (sub ? '<span class="mx-tag-s" style="--d:' + (w.end + 0.1).toFixed(2) + 's">' + sub + '</span>' : '');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(t);
    if (tagIO) tagIO.observe(t); else t.classList.remove('mx-hold');
    return t;
  }
  // wrap a bare <img> so a tag can sit on top of it; the wrapper takes over the img's flex sizing
  function wrapPic(img) {
    var box = document.createElement('div');
    box.className = 'mx-pic';
    ['flex', 'minWidth', 'alignSelf'].forEach(function (k) { if (img.style[k]) { box.style[k] = img.style[k]; img.style[k] = ''; } });
    if (!box.style.alignSelf) box.style.alignSelf = 'flex-start'; // hug the picture so a tag sits on it
    img.parentNode.insertBefore(box, img);
    box.appendChild(img);
    img.style.width = '100%';
    if (img.style.alignSelf === '' && box.style.alignSelf === 'stretch') img.style.height = '100%';
    return box;
  }

  // content: a tag on each coloured picture panel, and the panels tilt toward the mouse
  var panels = document.querySelectorAll('#content article > div[style*="border-radius: 28px"]');
  var panelTags = [['เครือเพจ ชีวิตติดรีวิว', '4 เพจ · Editor · Content · Graphic'], ['BN Gloves × 7-11', 'Public Relations'], ['Circularity Quest', 'PTT · PRISM · Game Campaign']];
  Array.prototype.forEach.call(panels, function (p, i) {
    if (panelTags[i]) tag(p, panelTags[i][0], panelTags[i][1], { light: true });
    p.classList.add('mx-tilt');
  });

  // event: tags on the pictures, behind-the-scenes laid out as a staggered strip
  var ev = document.getElementById('event');
  if (ev) {
    var evTags = {
      'forum-poster': ['Key Visual', 'Petroleum Outlook Forum 2022', { pos: 'tl' }],
      'forum-live':   ['LIVE · ถ่ายทอดสด', 'Facebook & YouTube · PRISM', { live: true }],
      'she-1':        ['ภาพยนตร์ SHE', 'ร่วมเขียนบท · Costume · Make-up'],
      'she-2':        ['สุพรรณหงส์ ครั้งที่ 27', 'ทีมภาพยนตร์ SHE']
    };
    Array.prototype.forEach.call(ev.querySelectorAll('img'), function (img) {
      var key = (img.getAttribute('src') || '').replace(/^.*\//, '').replace(/\.\w+$/, '');
      var box = wrapPic(img);
      if (/^bts-/.test(key)) {
        box.classList.add('mx-bts');
        tag(box, img.alt, 'เบื้องหลัง 0' + key.slice(4));
      } else if (evTags[key]) {
        tag(box, evTags[key][0], evTags[key][1], evTags[key][2]);
      }
      box.classList.add('mx-px');
      box.dataset.speed = /^bts-/.test(key) ? (key.slice(-1) % 2 ? '0.06' : '-0.06') : '0.03';
    });
    var strip = ev.querySelector('.mx-bts');
    if (strip) strip.parentElement.classList.add('mx-bts-row');
  }

  // video: a glass title on the main film and a number on each reel; they step aside once a video plays
  var vids = document.querySelectorAll('#video video');
  Array.prototype.forEach.call(vids, function (v, i) {
    var box = document.createElement('div');
    box.className = 'mx-vbox';
    v.parentNode.insertBefore(box, v);
    box.appendChild(v);
    var t = i === 0 ? tag(box, 'สารคดีกิจกรรมคณะสี', 'Documentary · Teams', { pos: 'tl' })
                    : tag(box, 'Reel 0' + i, '', { pos: 'tl' });
    v.addEventListener('play', function () { t.classList.add('mx-gone'); });
    v.addEventListener('pause', function () { if (v.currentTime === 0 || v.ended) t.classList.remove('mx-gone'); });
  });

  // scroll parallax (pictures drift at slightly different speeds)
  var pxEls = document.querySelectorAll('.mx-px');
  if (pxEls.length && !reduce.matches) {
    var ticking = false;
    var runPx = function () {
      ticking = false;
      var vh = window.innerHeight;
      Array.prototype.forEach.call(pxEls, function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed || 0.04);
        el.style.translate = '0 ' + off.toFixed(1) + 'px';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(runPx); } }, { passive: true });
    runPx();
  }

  // tilt toward the mouse
  if (finePointer.matches && !reduce.matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.mx-tilt'), function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -8).toFixed(2) + 'deg');
      });
      el.addEventListener('mouseleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // ---------- scroll reveal ----------
  if ('IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      'section:not(#top) h2, section:not(#top) h3, section:not(#top) p, section:not(#top) figure, ' +
      'section:not(#top) .row-link, #overview [style*="border-radius: 24px"], #content article > div, ' +
      '#experience [style*="padding: 28px 0"], #contact a, .mx-pic > img'
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('mx-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(targets, function (el) {
      if (el.closest('figure') && el.tagName !== 'FIGURE') return;
      var sibs = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty('--d', Math.min(sibs, 6) * 90 + 'ms');
      if (el.tagName === 'H2') { el.innerHTML = '<span class="mx-hin">' + el.innerHTML + '</span>'; el.classList.add('mx-rv-h'); }
      else el.classList.add(el.tagName === 'IMG' ? 'mx-rv-img' : 'mx-rv');
      io.observe(el);
    });
  }

  // ---------- click sounds (Web Audio, no files) ----------
  var ctx = null;
  var soundOn = true;
  try { soundOn = localStorage.getItem('mx-sound') !== 'off'; } catch (e) {}
  function audio() {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, endFreq, dur, type, gain, delay) {
    var a = audio(); if (!a) return;
    var t = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function clickSound() { if (soundOn) tone(900, 420, 0.09, 'sine', 0.18); }
  function softTick() { if (soundOn) tone(1500, 1200, 0.035, 'triangle', 0.035); }
  function chime() { tone(660, 660, 0.18, 'sine', 0.14); tone(990, 990, 0.22, 'sine', 0.1, 0.09); }

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mx-sound';
  btn.innerHTML = '<span class="mx-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  function syncBtn() {
    btn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    btn.setAttribute('aria-label', soundOn ? 'ปิดเสียงคลิก' : 'เปิดเสียงคลิก');
    btn.title = btn.getAttribute('aria-label');
  }
  syncBtn();
  btn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    soundOn = !soundOn;
    try { localStorage.setItem('mx-sound', soundOn ? 'on' : 'off'); } catch (e) {}
    syncBtn();
    if (soundOn) chime();
  });
  document.body.appendChild(btn);

  document.addEventListener('click', function (ev) {
    if (ev.target.closest('a, button, video')) clickSound();
    if (!reduce.matches) {
      var r = document.createElement('span');
      r.className = 'mx-ripple';
      r.style.left = ev.clientX + 'px'; r.style.top = ev.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(function () { r.remove(); }, 650);
    }
  });

  // ---------- cursor follower (mouse only) ----------
  if (finePointer.matches) {
    var cur = document.createElement('div');
    cur.className = 'mx-cursor';
    document.body.appendChild(cur);
    var mx = -100, my = -100, cx = -100, cy = -100, lastHot = null;
    document.addEventListener('mouseleave', function () { cur.classList.remove('mx-on'); });
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!cur.classList.contains('mx-on')) { cx = mx; cy = my; cur.classList.add('mx-on'); }
      var hot = e.target.closest('a, button, .row-link');
      cur.classList.toggle('mx-hot', !!hot);
      cur.classList.toggle('mx-off', !!e.target.closest('video'));
      if (hot && hot !== lastHot) softTick();
      lastHot = hot;
    });
    (function loop() {
      if (reduce.matches) { cx = mx; cy = my; } else { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; }
      cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
      requestAnimationFrame(loop);
    })();
  }
})();
