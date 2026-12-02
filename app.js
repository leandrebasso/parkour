(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var docEl = document.documentElement;

  var h1 = document.querySelector('.split');
  if (h1) {
    var txt = h1.getAttribute('data-text') || h1.textContent;
    var parts = txt.split(' ');
    h1.textContent = '';
    var k = 0;
    parts.forEach(function(word, wi){
      var wd = document.createElement('span'); wd.className = 'word';
      word.split('').forEach(function(ch){
        var w = document.createElement('span'); w.className = 'l';
        var i = document.createElement('i'); i.textContent = ch;
        i.style.transitionDelay = (k * 0.035).toFixed(3) + 's';
        k++;
        w.appendChild(i); wd.appendChild(w);
      });
      h1.appendChild(wd);
      if (wi < parts.length - 1) { var s = document.createElement('span'); s.className = 'sp'; h1.appendChild(s); }
    });
    setTimeout(function(){ h1.classList.add('in'); }, 120);
  }

  var big = document.getElementById('bigtext');
  var words = [];
  if (big) {
    var raw = big.textContent.trim().split(/\s+/);
    big.textContent = '';
    raw.forEach(function(w){
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w + ' ';
      big.appendChild(s); words.push(s);
    });
  }

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(el){
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce || target === 0) { el.textContent = String(target); return; }
    var start = null, dur = 1400;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { runCounter(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function(el){ io2.observe(el); });
  } else { counters.forEach(runCounter); }

  var bar = document.getElementById('bar');
  var track = document.getElementById('track');
  var rail = document.getElementById('galerie');
  var marquee = document.getElementById('marquee');
  var tlfill = document.getElementById('tlfill');
  var hist = document.querySelector('.hist');
  var parsed = [];

  function measure(){
    parsed = Array.prototype.slice.call(document.querySelectorAll('[data-speed]')).map(function(el){
      var r = el.getBoundingClientRect();
      return { el: el, speed: parseFloat(el.getAttribute('data-speed')), top: r.top + window.scrollY, h: r.height };
    });
  }

  var mx = 0, lastY = window.scrollY, vel = 0;
  var mxTarget = window.innerWidth / 2, myTarget = window.innerHeight / 2, cx = 0, cy = 0;
  var cursor = document.getElementById('cursor');

  function frame(){
    var y = window.scrollY;
    var vh = window.innerHeight;

    var max = docEl.scrollHeight - vh;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    if (!reduce) {
      parsed.forEach(function(p){
        var center = p.top + p.h / 2 - y;
        var delta = (center - vh / 2) * p.speed;
        p.el.style.transform = 'translate3d(0,' + delta.toFixed(2) + 'px,0)';
      });
    }

    if (rail && track) {
      var start = rail.offsetTop;
      var span = rail.offsetHeight - vh;
      var prog = Math.max(0, Math.min(1, (y - start) / (span || 1)));
      var dist = track.scrollWidth - window.innerWidth + 40;
      if (dist < 0) dist = 0;
      track.style.transform = 'translate3d(' + (-dist * prog).toFixed(2) + 'px,0,0)';
    }

    if (big && words.length) {
      var r = big.getBoundingClientRect();
      var p2 = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      p2 = Math.max(0, Math.min(1, p2));
      var n = Math.floor(p2 * words.length * 1.15);
      for (var i = 0; i < words.length; i++) {
        if (i < n) { if (!words[i].classList.contains('on')) words[i].classList.add('on'); }
        else { words[i].classList.remove('on'); }
      }
    }

    if (tlfill && hist) {
      var hr = hist.getBoundingClientRect();
      var hp = (vh * 0.7 - hr.top) / hr.height;
      hp = Math.max(0, Math.min(1, hp));
      tlfill.style.height = (hp * 100) + '%';
    }

    if (marquee) {
      vel += ((y - lastY) - vel) * 0.08;
      mx -= 0.6 + Math.min(Math.abs(vel) * 0.12, 14);
      var w = marquee.scrollWidth / 2;
      if (-mx >= w) mx += w;
      marquee.style.transform = 'translate3d(' + mx.toFixed(2) + 'px,0,0)';
    }
    lastY = y;

    cx += (mxTarget - cx) * 0.18;
    cy += (myTarget - cy) * 0.18;
    if (cursor && !reduce && window.innerWidth > 900) {
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener('mousemove', function(e){ mxTarget = e.clientX; myTarget = e.clientY; });
  Array.prototype.forEach.call(document.querySelectorAll('a, .card, .move'), function(el){
    el.addEventListener('mouseenter', function(){ if (cursor) cursor.classList.add('big'); });
    el.addEventListener('mouseleave', function(){ if (cursor) cursor.classList.remove('big'); });
  });

  window.addEventListener('load', measure);
  window.addEventListener('resize', measure);
  measure();
  requestAnimationFrame(frame);
})();