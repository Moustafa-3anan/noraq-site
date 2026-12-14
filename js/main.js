const secs = [...document.querySelectorAll('.sec')];
const dots = document.getElementById('dots');
const bar  = document.getElementById('bar');

// نقاط التنقل
secs.forEach((s, i) => {
  const b = document.createElement('button');
  b.dataset.t = s.dataset.title;
  b.onclick = () => secs[i].scrollIntoView({ behavior: 'smooth' });
  dots.appendChild(b);
});

// ظهور العناصر + عدّاد الأسعار
const counted = new WeakSet();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('show');
    e.target.querySelectorAll('[data-count]').forEach(el => {
      if (counted.has(el)) return;
      counted.add(el);
      const end = +el.dataset.count, t0 = performance.now(), dur = 1200;
      const tick = t => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
}, { threshold: .18 });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 0.08 + 's';
  io.observe(el);
});

// السكشن الحالي + شريط التقدم
function update() {
  const y = scrollY + innerHeight / 2;
  let cur = 0;
  secs.forEach((s, i) => { if (y >= s.offsetTop) cur = i; });
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur));
  bar.style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + '%';
  return cur;
}
addEventListener('scroll', update, { passive: true });
update();

// التنقل بالأسهم (للعرض)
addEventListener('keydown', e => {
  const cur = update();
  if (['ArrowDown', 'ArrowLeft', 'PageDown'].includes(e.key)) {
    e.preventDefault(); secs[Math.min(cur + 1, secs.length - 1)].scrollIntoView({ behavior: 'smooth' });
  }
  if (['ArrowUp', 'ArrowRight', 'PageUp'].includes(e.key)) {
    e.preventDefault(); secs[Math.max(cur - 1, 0)].scrollIntoView({ behavior: 'smooth' });
  }
});

// ميل ثلاثي الأبعاد للكروت
document.querySelectorAll('.tilt').forEach(c => {
  c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
  });
  c.addEventListener('mouseleave', () => c.style.transform = '');
});
