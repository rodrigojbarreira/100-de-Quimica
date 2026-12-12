/* Tema: Natal — decoração (neve e grinalda) e timbre de sinos. */
Q.registerTheme('natal', {
  name: 'Natal',
  color: '#0c3527',
  bells: true,
  confetti: ['#d7263d', '#f4c047', '#ffffff', '#2bd47d', '#ff8fa3'],
  decorate(root) {
    const snow = document.createElement('div');
    snow.className = 'snow';
    snow.dataset.deco = '1';
    const n = window.innerWidth > 900 ? 60 : 26;
    for (let i = 0; i < n; i++) {
      const f = document.createElement('i');
      const s = 2 + Math.random() * 5;
      f.style.cssText = `left:${Math.random() * 100}%;--s:${s}px;--o:${0.25 + Math.random() * 0.5};--d:${9 + Math.random() * 14}s;--delay:-${Math.random() * 20}s;--drift:${(Math.random() - 0.5) * 120}px`;
      snow.append(f);
    }
    root.prepend(snow);

    // grinalda de luzes no topo
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'garland');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('viewBox', '0 0 1000 22');
    svg.dataset.deco = '1';
    const wire = document.createElementNS(ns, 'path');
    let d = 'M0,4';
    for (let x = 0; x < 1000; x += 50) d += ` Q${x + 25},16 ${x + 50},4`;
    wire.setAttribute('d', d);
    wire.setAttribute('fill', 'none');
    wire.setAttribute('stroke', '#0a2a1f');
    wire.setAttribute('stroke-width', '1.5');
    svg.append(wire);
    const colors = ['#d7263d', '#f4c047', '#2bd47d', '#5ec8ff'];
    for (let x = 25, i = 0; x < 1000; x += 50, i++) {
      const c = document.createElementNS(ns, 'ellipse');
      c.setAttribute('cx', x);
      c.setAttribute('cy', 13);
      c.setAttribute('rx', 3.2);
      c.setAttribute('ry', 5);
      c.setAttribute('fill', colors[i % colors.length]);
      svg.append(c);
    }
    root.prepend(svg);
  },
});
