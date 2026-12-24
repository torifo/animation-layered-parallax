/* D·Sc · Layered Parallax — product page edition（属性の書き方は README.md の「組み込み手順」） */

(() => {
  const SIDE = .3;   // 横にずれる幅。縦に動く幅（--pa-range）の 3 割
  const KICK = 8;    // 軽く押したとき・初めて見えたときの、ひと揺れの強さ
  // 固定して動かす条件。動きを減らす設定と、中身が入りきらない低い画面（横向きのスマホなど）では 1 枚の図のまま
  const live = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 31em)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const init = (root) => {
    const stage = root.querySelector('.pa-stage');
    if (!stage) return;
    const prog = root.querySelector('[data-progress]');
    const pct = root.querySelector('[data-pct]');

    const parts = [...root.querySelectorAll('[data-speed],[data-rotate-y],[data-rotate-x],[data-scale],[data-from]')].map((el) => {
      const n = (key, or = 0) => parseFloat(el.dataset[key]) || or;
      const ranged = 'from' in el.dataset, from = n('from'), to = n('to', 1);
      // mid：CSS に書いた位置・向きになる進み。範囲があればその真ん中、無ければ全体の真ん中
      return { el, ranged, from, to, mid: ranged ? (from + to) / 2 : .5, s: n('speed'), ry: n('rotateY'), rx: n('rotateX'), sc: n('scale') };
    });

    let start = 0, span = 1, reach = 1;     // 固定が始まる位置・固定されている長さ・いっぱいまで向くのに要る指の幅
    let d = 0, v = 0, goal = 0;             // 横になぞった量・その速さ・行き先
    let raf = 0, last = 0, shown = false, hinted = false, hold = null;

    const request = () => { raf ||= requestAnimationFrame(frame); };

    const frame = (t) => {
      raf = 0;
      if (!live.matches) { for (const m of parts) m.el.style.transform = ''; return; }

      const dt = Math.min((t - last) / 1000, .032);
      last = t;
      if (!hold) { v += ((goal - d) * 50 - v * 10) * dt; d += v * dt; }   // 離したあとは、ばねで戻る
      if (Math.abs(goal - d) + Math.abs(v) > .002) request(); else { d = goal; v = 0; }

      const raw = (scrollY - start) / span, p = clamp(raw, 0, 1);
      for (const m of parts) {
        const c = p - m.mid;
        if (m.s || m.ry || m.rx || m.sc) m.el.style.transform =
          `translate3d(calc(var(--pa-range) * ${(d * m.s * SIDE).toFixed(4)}),calc(var(--pa-range) * ${(-c * m.s).toFixed(4)}),0) ` +
          `rotateY(${((c + d * .8) * m.ry).toFixed(2)}deg) rotateX(${(c * m.rx).toFixed(2)}deg) scale(${(1 + c * m.sc).toFixed(4)})`;
        if (m.ranged) {
          m.el.classList.toggle('is-on', raw >= m.from && raw <= m.to);
          if (raw >= m.from) m.el.classList.add('is-seen');
        }
      }
      if (prog) prog.style.setProperty('--p', p.toFixed(4));
      const label = `${Math.round(p * 100)}%`;
      if (pct && pct.textContent !== label) pct.textContent = label;
    };

    // 位置を読むのは、大きさが変わったときだけ（書体が届いた・向きが変わった・上の中身が増えた）
    const measure = () => {
      root.classList.toggle('is-live', live.matches);
      start = root.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
      span = Math.max(1, root.offsetHeight - stage.offsetHeight);
      reach = Math.min(stage.offsetWidth * .4, 360);
      request();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    ro.observe(stage);
    live.addEventListener('change', measure);
    measure();

    addEventListener('scroll', () => { if (shown) request(); }, { passive: true });
    new IntersectionObserver((es) => {
      const e = es.at(-1);
      shown = e.isIntersecting;
      if (!hinted && e.intersectionRatio >= .6) { hinted = true; v = KICK; }   // 向きが変わることを、1 回だけ見せる
      request();
    }, { threshold: [0, .6] }).observe(stage);

    // 横になぞると、層が data-speed に合わせて横へずれ、data-rotate-y の要素が向きを変える（縦の流しは CSS の touch-action で残す）
    stage.addEventListener('pointerdown', (e) => {
      if (!live.matches || e.button || !e.isPrimary || e.target.closest('a,button,input')) return;
      hold = { id: e.pointerId, x: e.clientX, d };
      goal = d; v = 0;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (hold?.id !== e.pointerId) return;
      goal = d = clamp(hold.d + (e.clientX - hold.x) / reach, -1, 1);
      request();
    });
    const release = (e) => {
      if (hold?.id !== e.pointerId) return;
      if (e.type === 'pointerup' && Math.abs(e.clientX - hold.x) < 4) v = e.clientX < innerWidth / 2 ? -KICK : KICK;
      hold = null; goal = 0;
      request();
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
  };

  document.querySelectorAll('[data-parallax]').forEach(init);
})();
