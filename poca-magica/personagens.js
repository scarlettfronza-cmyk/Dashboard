/* Milo (capivara) e Lulu (axolote) em SVG vetorial, adesivos, formas e ícones. */
{
  // Milo: capivara marrom, calma, com vitória-régia verde na cabeça.
  const milo = (mood = 'feliz') => {
    const dorme = mood === 'dormindo';
    const olhos = dorme
      ? `<path d="M74 92q8 7 16 0M118 92q8 7 16 0" stroke="#3b2414" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<circle cx="82" cy="90" r="8" fill="#2a1a0e"/><circle cx="126" cy="90" r="8" fill="#2a1a0e"/><circle cx="85" cy="87" r="3" fill="#fff"/><circle cx="129" cy="87" r="3" fill="#fff"/>`;
    const boca = mood === 'falando'
      ? `<ellipse cx="104" cy="133" rx="9" ry="7" fill="#7a2e2e"/><ellipse cx="104" cy="136" rx="5" ry="3" fill="#f28b9b"/>`
      : `<path d="M94 130q10 9 20 0" stroke="#3b2414" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const zz = dorme ? `<text x="160" y="52" font-size="26" font-weight="800" fill="#5b7fd6" font-family="Baloo 2,sans-serif">z</text><text x="176" y="34" font-size="18" font-weight="800" fill="#5b7fd6" font-family="Baloo 2,sans-serif">z</text>` : '';
    return `<svg viewBox="0 0 208 210" class="ch milo" role="img" aria-label="Milo, a capivara">
      <ellipse cx="104" cy="200" rx="70" ry="8" fill="#1f3b6b" opacity=".12"/>
      <path d="M40 150q-6 52 64 52t64-52q0-40-64-44t-64 44z" fill="#a8703f"/>
      <path d="M60 160q4 30 44 34" stroke="#c48a55" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="70" cy="196" rx="16" ry="8" fill="#6b4122"/><ellipse cx="138" cy="196" rx="16" ry="8" fill="#6b4122"/>
      <circle cx="58" cy="52" r="14" fill="#8f5a2f"/><circle cx="58" cy="52" r="7" fill="#e39a8f"/>
      <circle cx="150" cy="52" r="14" fill="#8f5a2f"/><circle cx="150" cy="52" r="7" fill="#e39a8f"/>
      <path d="M44 96q0-56 60-56t60 56q0 38-24 52h-72q-24-14-24-52z" fill="#b57a45"/>
      <path d="M70 110q0-14 34-14t34 14v12q0 26-34 26t-34-26z" fill="#7d4b27"/>
      <ellipse cx="94" cy="112" rx="5" ry="4" fill="#2a1a0e"/><ellipse cx="114" cy="112" rx="5" ry="4" fill="#2a1a0e"/>
      ${olhos}${boca}
      <ellipse cx="62" cy="114" rx="10" ry="6" fill="#f08a8a" opacity=".55"/><ellipse cx="146" cy="114" rx="10" ry="6" fill="#f08a8a" opacity=".55"/>
      <g transform="rotate(-8 104 40)">
        <path d="M60 42q44-26 88 0q-44 20-88 0z" fill="#4caf5a"/>
        <path d="M104 28v14M104 42l-22-6M104 42l22-6M104 42l-30 2M104 42l30 2" stroke="#2f8a3f" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M104 30l6-12q3-2 4 2l-6 12z" fill="#4caf5a"/>
        <circle cx="128" cy="40" r="3" fill="#bfe9ff"/><circle cx="84" cy="44" r="2.5" fill="#bfe9ff"/>
      </g>${zz}
    </svg>`;
  };

  // Lulu: axolote lilás, olhos rosa e guelras que brilham quando ela fica animada.
  const lulu = (mood = 'feliz') => {
    const anim = mood === 'animada';
    const guelra = (lado) => {
      const s = lado === 'e' ? 1 : -1, x = lado === 'e' ? 50 : 160;
      return [[-26, -30], [-34, -6], [-28, 18]].map(([dx, dy]) => {
        const x2 = x + s * dx, y2 = 80 + dy;
        const brilho = `<path d="M${x} 80Q${(x + x2) / 2} ${y2 - 10} ${x2} ${y2}" stroke="#ffb3f2" stroke-width="18" stroke-linecap="round" fill="none" class="brilho"/>`;
        return brilho + `<path d="M${x} 80Q${(x + x2) / 2} ${y2 - 10} ${x2} ${y2}" stroke="#b46ee6" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M${x - s * 6} ${(80 + y2) / 2 - 6}l${s * -6} -6M${(x + x2) / 2} ${y2 - 4}l${s * -5} -7M${x2 + s * 6} ${y2 - 2}l${s * -7} -3" stroke="#d9a6ff" stroke-width="4" stroke-linecap="round"/>`;
      }).join('');
    };
    const boca = mood === 'falando'
      ? `<ellipse cx="105" cy="112" rx="10" ry="8" fill="#8a2f6e"/><ellipse cx="105" cy="116" rx="6" ry="3" fill="#ff8fc4"/>`
      : anim ? `<path d="M88 106q17 22 34 0z" fill="#8a2f6e"/><path d="M96 113q9 6 18 0" fill="#ff8fc4"/>`
      : `<path d="M90 106q15 14 30 0" stroke="#7a3166" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 210 210" class="ch lulu${anim ? ' animada' : ''}" role="img" aria-label="Lulu, a axolote">
      <ellipse cx="105" cy="200" rx="62" ry="8" fill="#1f3b6b" opacity=".12"/>
      <path d="M140 170q46-4 54-34q-24 14-56 12z" fill="#c9a2ef"/>
      <path d="M62 150q-6 50 43 50t43-50q-4-26-43-26t-43 26z" fill="#d8b8f5"/>
      <ellipse cx="105" cy="170" rx="24" ry="20" fill="#eedcff"/>
      <ellipse cx="74" cy="196" rx="13" ry="7" fill="#c9a2ef"/><ellipse cx="136" cy="196" rx="13" ry="7" fill="#c9a2ef"/>
      <path d="M62 156q-14 4-16-8" stroke="#d8b8f5" stroke-width="12" stroke-linecap="round" fill="none"/>
      <path d="M148 156q14 4 16-8" stroke="#d8b8f5" stroke-width="12" stroke-linecap="round" fill="none"/>
      ${guelra('e')}${guelra('d')}
      <ellipse cx="105" cy="92" rx="58" ry="46" fill="#dcbff7"/>
      <ellipse cx="105" cy="78" rx="38" ry="18" fill="#e8d4fb"/>
      <circle cx="80" cy="90" r="11" fill="#ff5fa2"/><circle cx="130" cy="90" r="11" fill="#ff5fa2"/>
      <circle cx="80" cy="90" r="5.5" fill="#5a1239"/><circle cx="130" cy="90" r="5.5" fill="#5a1239"/>
      <circle cx="84" cy="86" r="3.5" fill="#fff"/><circle cx="134" cy="86" r="3.5" fill="#fff"/>
      <ellipse cx="66" cy="106" rx="9" ry="5" fill="#ff8fc4" opacity=".6"/><ellipse cx="144" cy="106" rx="9" ry="5" fill="#ff8fc4" opacity=".6"/>
      ${boca}
    </svg>`;
  };

  const personagem = (ch, mood) => ch === 'lulu' ? lulu(mood) : milo(mood);

  // Formas para a trilha de cores e formas
  const FORMAS = {
    'círculo': '<circle cx="50" cy="50" r="40"/>',
    'quadrado': '<rect x="12" y="12" width="76" height="76" rx="6"/>',
    'triângulo': '<path d="M50 8L94 88H6z" stroke-linejoin="round"/>',
    'retângulo': '<rect x="4" y="26" width="92" height="48" rx="6"/>',
    'estrela': '<path d="M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32-25-20 32-2z"/>',
    'coração': '<path d="M50 88C10 60 4 40 14 24c10-14 30-12 36 4 6-16 26-18 36-4 10 16 4 36-36 64z"/>',
  };
  const forma = (nome, cor) => `<svg viewBox="0 0 100 100" class="forma" aria-hidden="true"><g fill="${cor}" stroke="#1f2b55" stroke-opacity=".18" stroke-width="3">${FORMAS[nome]}</g></svg>`;

  // Adesivos do álbum
  const ADESIVOS = [
    { id: 'm1', ch: 'milo', mood: 'feliz', nome: 'Milo Calminho', bg: '#bfe6ff', extra: 'bolha' },
    { id: 'l1', ch: 'lulu', mood: 'animada', nome: 'Lulu Brilhante', bg: '#f1ddff', extra: 'brilho' },
    { id: 'm2', ch: 'milo', mood: 'dormindo', nome: 'Milo Dorminhoco', bg: '#d6e4ff', extra: 'lua' },
    { id: 'l2', ch: 'lulu', mood: 'feliz', nome: 'Lulu Nadadora', bg: '#c9f0ef', extra: 'gotas' },
    { id: 'm3', ch: 'milo', mood: 'falando', nome: 'Milo Contador', bg: '#fff1b8', extra: 'num' },
    { id: 'l3', ch: 'lulu', mood: 'falando', nome: 'Lulu Leitora', bg: '#ffe0ec', extra: 'abc' },
    { id: 'm4', ch: 'milo', mood: 'feliz', nome: 'Milo Florido', bg: '#d4f5d0', extra: 'flor' },
    { id: 'l4', ch: 'lulu', mood: 'animada', nome: 'Lulu Estrela', bg: '#fff3c4', extra: 'estrela' },
    { id: 'm5', ch: 'milo', mood: 'feliz', nome: 'Milo Arco-íris', bg: '#e6f6ff', extra: 'arco' },
    { id: 'l5', ch: 'lulu', mood: 'feliz', nome: 'Lulu das Bolhas', bg: '#e8f8ff', extra: 'bolha' },
    { id: 'm6', ch: 'milo', mood: 'dormindo', nome: 'Milo Sonhador', bg: '#efe2ff', extra: 'estrela' },
    { id: 'l6', ch: 'lulu', mood: 'animada', nome: 'Lulu Corajosa', bg: '#ffe6cc', extra: 'brilho' },
  ];
  const EXTRA = {
    bolha: '<circle cx="78" cy="24" r="14" fill="#fff" fill-opacity=".35" stroke="#8fd3ff" stroke-width="2.5"/><circle cx="73" cy="19" r="4" fill="#fff"/>',
    brilho: '<path d="M80 10l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd84d"/><path d="M18 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ff9ad5"/>',
    lua: '<path d="M84 12a12 12 0 1 0 6 20 10 10 0 1 1-6-20z" fill="#ffd84d"/>',
    gotas: '<path d="M16 14q6 9 0 13q-6-4 0-13zM84 18q5 8 0 11q-5-3 0-11z" fill="#5bb8f5"/>',
    num: '<text x="70" y="30" font-size="22" font-weight="800" fill="#e2702b" font-family="Baloo 2,sans-serif">123</text>',
    abc: '<text x="66" y="30" font-size="22" font-weight="800" fill="#7b5cd6" font-family="Baloo 2,sans-serif">ABC</text>',
    flor: '<g transform="translate(82 22)"><circle r="5" fill="#ffd84d"/>' + [0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="9" cy="-10" fill="#ff8fc4" transform="rotate(${a})"/>`).join('') + '<circle r="5" fill="#ffd84d"/></g>',
    estrela: '<path d="M80 6l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ffc83d"/>',
    arco: '<path d="M8 40a42 34 0 0 1 84 0" fill="none" stroke="#ff8a8a" stroke-width="5"/><path d="M14 40a36 28 0 0 1 72 0" fill="none" stroke="#ffd84d" stroke-width="5"/><path d="M20 40a30 22 0 0 1 60 0" fill="none" stroke="#7fd68a" stroke-width="5"/><path d="M26 40a24 16 0 0 1 48 0" fill="none" stroke="#7fb8ff" stroke-width="5"/>',
  };
  const adesivo = (a, ganho = true) => ganho
    ? `<figure class="adesivo" style="--bg:${a.bg}"><div class="ad-arte"><svg viewBox="0 0 100 100" class="ad-extra" aria-hidden="true">${EXTRA[a.extra] || ''}</svg>${personagem(a.ch, a.mood)}</div><figcaption>${a.nome}</figcaption></figure>`
    : `<figure class="adesivo vazio"><div class="ad-arte"><span>?</span></div><figcaption>Ainda não</figcaption></figure>`;

  // Ícones simples
  const ICO = {
    voltar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    falaOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    falaOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    notaOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="17.5" cy="15.5" r="3" fill="currentColor"/></svg>',
    notaOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" opacity=".45"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor" opacity=".45"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    estrela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="#ffc83d" stroke="#e59a00" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    ouvir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    cadeado: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  };

  window.PM = { milo, lulu, personagem, forma, FORMAS, ADESIVOS, adesivo, ICO };
}
