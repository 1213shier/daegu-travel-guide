/* =========================================================
   대구 여행 가이드 · 大邱旅行指南
   app.js — 내비게이션, 필터, 코스 탭, 예산 계산
   app.js — 导航、筛选、路线标签、预算计算
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. 스크롤 진행률 + 헤더 상태 / 进度条与头部状态 ---------- */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('progressBar');
  const toTop = document.getElementById('toTop');

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = height > 0 ? (scrollTop / height) * 100 : 0;

    progressBar.style.width = Math.min(100, Math.max(0, ratio)) + '%';
    header.classList.toggle('scrolled', scrollTop > 40);
    toTop.classList.toggle('is-visible', scrollTop > 600);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. 모바일 메뉴 / 移动端菜单 ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('primaryNav');

  function closeMenu() {
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', function () {
    const open = header.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('.nav-link')) closeMenu();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeMenu();
  });

  /* ---------- 3. 현재 섹션 표시 / 高亮当前区块 ---------- */
  const sections = Array.prototype.slice.call(
    document.querySelectorAll('main section[id]')
  );
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-current', link.getAttribute('href') === '#' + id);
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });

  /* ---------- 4. 등장 애니메이션 / 滚动出现动画 ---------- */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-in');
    });
  }

  /* ---------- 5. 명소 테마 필터 / 景点主题筛选 ---------- */
  const chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  const spotCards = Array.prototype.slice.call(document.querySelectorAll('.spot-card'));
  const emptyNote = document.getElementById('emptyNote');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) {
        c.classList.remove('is-active');
      });
      chip.classList.add('is-active');

      const filter = chip.getAttribute('data-filter');
      let visible = 0;

      spotCards.forEach(function (card) {
        const themes = card.getAttribute('data-theme') || '';
        const show = filter === 'all' || themes.split(/\s+/).indexOf(filter) !== -1;
        card.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });

      emptyNote.hidden = visible !== 0;
    });
  });

  /* ---------- 6. 추천 코스 탭 / 推荐路线标签 ---------- */
  const tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  const panels = {
    one: document.getElementById('route-one'),
    two: document.getElementById('route-two')
  };

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const key = tab.getAttribute('data-route');

      tabs.forEach(function (t) {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      Object.keys(panels).forEach(function (name) {
        panels[name].classList.toggle('is-active', name === key);
      });
    });
  });

  /* ---------- 7. 예산 계산기 / 预算计算器 ---------- */
  const styleSelect = document.getElementById('styleSelect');
  const daysRange = document.getElementById('daysRange');
  const daysOut = document.getElementById('daysOut');
  const peopleSelect = document.getElementById('peopleSelect');
  const totalOut = document.getElementById('totalOut');
  const perOut = document.getElementById('perOut');

  function formatNumber(value) {
    return Math.round(value).toLocaleString('ko-KR');
  }

  function paintRange() {
    const min = Number(daysRange.min) || 1;
    const max = Number(daysRange.max) || 5;
    const value = Number(daysRange.value);
    const ratio = ((value - min) / (max - min)) * 100;
    daysRange.style.setProperty('--fill', ratio + '%');
  }

  function calculate() {
    const perDay = Number(styleSelect.value);
    const days = Number(daysRange.value);
    const people = Number(peopleSelect.value);

    const perPerson = perDay * days;
    const total = perPerson * people;

    daysOut.textContent = days + '일 / ' + days + '天';
    totalOut.textContent = formatNumber(total);
    perOut.textContent = formatNumber(perPerson);
    paintRange();
  }

  [styleSelect, daysRange, peopleSelect].forEach(function (el) {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  calculate();

  /* ---------- 8. 맨 위로 / 回到顶部 ---------- */
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 9. 연도 표기 / 年份 ---------- */
  const yearTarget = document.querySelector('.footer-sub');
  if (yearTarget) {
    yearTarget.dataset.year = new Date().getFullYear();
  }
})();
