/* Trilhas de aprendizado: cada trilha tem 3 níveis e gera perguntas.
   Pergunta = { texto, fala, visual, opcoes:[{html, valor, fala}], certo, revela, explica:{texto, fala, desenho} } */
{
  const { forma } = window.PM;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const mistura = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const outros = (arr, certo, n) => mistura(arr.filter(x => x !== certo)).slice(0, n);
  const emo = (e, cls = '') => `<span class="emo ${cls}">${e}</span>`;
  const letra = (l, cls = '') => `<span class="letra ${cls}">${l}</span>`;

  /* ---------- VOGAIS ---------- */
  const VOGAIS = ['A', 'E', 'I', 'O', 'U'];
  const SOM = { A: 'á', E: 'é', I: 'i', O: 'ó', U: 'u' };
  const PAL_V = {
    A: [['ABELHA', '🐝'], ['AVIÃO', '✈️'], ['ABACAXI', '🍍'], ['ANEL', '💍'], ['ABACATE', '🥑']],
    E: [['ELEFANTE', '🐘'], ['ESTRELA', '⭐'], ['ESCOVA', '🪥'], ['ESQUILO', '🐿️']],
    I: [['ILHA', '🏝️'], ['IGREJA', '⛪'], ['IOIÔ', '🪀'], ['IGUANA', '🦎']],
    O: [['OVO', '🥚'], ['OVELHA', '🐑'], ['ONÇA', '🐆'], ['ORELHA', '👂']],
    U: [['UVA', '🍇'], ['URSO', '🐻'], ['UNICÓRNIO', '🦄']],
  };
  const palavraDestaque = (p, oculta = false) => `<span class="palavra"><b>${oculta ? '_' : p[0]}</b>${p.slice(1)}</span>`;
  const desenhoVogal = (v) => {
    const [p, e] = PAL_V[v][0];
    return `<div class="ex-linha">${letra(v, 'grande')}<span class="ex-seta">→</span>${emo(e, 'media')}</div><div class="ex-linha">${palavraDestaque(p)}</div>`;
  };
  const explicaVogal = (v) => {
    const [p] = PAL_V[v][0];
    return { texto: `Vamos ver juntos! Esta é a letra ${v}. Ela faz o som “${SOM[v]}”. ${v} de ${p}!`, fala: `Vamos ver juntos! Esta é a letra ${v}. Ela faz o som ${SOM[v]}. ${v}, de ${p.toLowerCase()}!`, desenho: desenhoVogal(v) };
  };
  const optLetra = (l, min = false) => ({ html: letra(min ? l.toLowerCase() : l), valor: l, fala: `${l}` });

  const vogais = {
    nome: 'Vogais', cor: 'lilas', icone: 'A E I',
    gerar(nivel) {
      const v = pick(VOGAIS);
      const ops = mistura([v, ...outros(VOGAIS, v, nivel === 1 ? 2 : 3)]);
      const [p, e] = pick(PAL_V[v]);
      if (nivel === 1) {
        if (Math.random() < .5) return { texto: `Toque na letra ${v}`, fala: `Toque na letra ${v}.`, visual: `<div class="ouvido">${letra(v, 'fantasma')}</div>`, opcoes: ops.map(l => optLetra(l)), certo: v, revela: `Esta é a letra ${v}!`, explica: explicaVogal(v) };
        return { texto: 'Encontre a letra igual!', fala: `Encontre a letra igual a esta. A letra ${v}.`, visual: letra(v, 'grande'), opcoes: ops.map(l => optLetra(l)), certo: v, revela: `Igualzinha: letra ${v}!`, explica: explicaVogal(v) };
      }
      if (nivel === 2) return { texto: `${p} começa com qual vogal?`, fala: `${p.toLowerCase()}. Começa com qual vogal?`, visual: `${emo(e, 'media')}${palavraDestaque(p)}`, opcoes: ops.map(l => optLetra(l)), certo: v, revela: `${p} começa com ${v}!`, explica: explicaVogal(v) };
      if (Math.random() < .6) return { texto: 'Qual vogal está faltando?', fala: `${p.toLowerCase()}. Qual vogal está faltando?`, visual: `${emo(e, 'media')}${palavraDestaque(p, true)}`, opcoes: ops.map(l => optLetra(l)), certo: v, revela: `É ${v} de ${p}!`, explica: explicaVogal(v) };
      return { texto: `Ache o ${v} pequenininho`, fala: `Esta é a letra ${v} grande. Ache a letra ${v} pequenininha!`, visual: letra(v, 'grande'), opcoes: ops.map(l => optLetra(l, true)), certo: v, revela: `${v} grande e ${v.toLowerCase()} pequeno: é a mesma letra!`,
        explica: { texto: `Toda letra tem um jeito grande e um pequeno. ${v} grande e ${v.toLowerCase()} pequeno são a mesma letra!`, fala: `Toda letra tem um jeito grande e um jeito pequeno. São a mesma letra ${v}!`, desenho: `<div class="ex-linha">${letra(v, 'grande')}<span class="ex-seta">=</span>${letra(v.toLowerCase(), 'grande')}</div>` } };
    },
  };

  /* ---------- PALAVRAS ---------- */
  const PAL = [['BOLA', '⚽'], ['GATO', '🐱'], ['PATO', '🦆'], ['SAPO', '🐸'], ['CASA', '🏠'], ['DADO', '🎲'], ['VACA', '🐄'], ['FOCA', '🦭'], ['LUA', '🌙'], ['PIPA', '🪁'], ['BOCA', '👄'], ['MALA', '🧳'], ['MACACO', '🐒'], ['CAVALO', '🐴'], ['TOMATE', '🍅'], ['SAPATO', '👞'], ['JANELA', '🪟'], ['BONECA', '🪆'], ['PANELA', '🍲'], ['GALINHA', '🐔']];
  const silabas = (p) => p === 'GALINHA' ? ['GA', 'LI', 'NHA'] : p.match(/[^AEIOU]*[AEIOUÃ]/g);
  const TODAS_SIL = [...new Set(PAL.flatMap(([p]) => silabas(p)))];
  const desenhoSil = (p, e) => `<div class="ex-linha">${emo(e, 'media')}</div><div class="ex-linha silabas">${silabas(p).map((s, i) => `<span class="sil s${i}">${s}</span>`).join('<span class="ex-seta">+</span>')}</div>`;
  const explicaSil = (p, e) => ({ texto: `Vamos bater palmas para cada pedacinho: ${silabas(p).join(' - ')}. Juntos fazem ${p}!`, fala: `Vamos bater palmas para cada pedacinho. ${silabas(p).join('... ').toLowerCase()}. Juntos fazem ${p.toLowerCase()}!`, desenho: desenhoSil(p, e) });
  const optSil = (s) => ({ html: `<span class="sil-op">${s}</span>`, valor: s, fala: s.toLowerCase() });

  const palavras = {
    nome: 'Palavras', cor: 'verde', icone: 'BO LA',
    gerar(nivel) {
      if (nivel === 1) {
        const [p, e] = pick(PAL.filter(([w]) => silabas(w).length === 2));
        const s = silabas(p)[0];
        return { texto: `${p} começa com qual pedacinho?`, fala: `${p.toLowerCase()}. Começa com qual pedacinho?`, visual: `${emo(e, 'media')}<span class="palavra">${p}</span>`, opcoes: mistura([s, ...outros(TODAS_SIL, s, 2)]).map(optSil), certo: s, revela: `${p} começa com ${s}!`, explica: explicaSil(p, e) };
      }
      if (nivel === 2) {
        const [p, e] = pick(PAL.filter(([w]) => silabas(w).length === 2));
        const sil = silabas(p), k = rnd(0, 1), s = sil[k];
        const mostra = sil.map((x, i) => i === k ? '<b class="vaga">__</b>' : x).join('');
        return { texto: 'Qual pedacinho está faltando?', fala: `${p.toLowerCase()}. Qual pedacinho está faltando?`, visual: `${emo(e, 'media')}<span class="palavra">${mostra}</span>`, opcoes: mistura([s, ...outros(TODAS_SIL, s, 3)]).map(optSil), certo: s, revela: `${sil.join(' + ')} = ${p}!`, explica: explicaSil(p, e) };
      }
      if (Math.random() < .5) {
        const [p, e] = pick(PAL.filter(([w]) => silabas(w).length === 3));
        const sil = silabas(p), k = rnd(0, 2), s = sil[k];
        const mostra = sil.map((x, i) => i === k ? '<b class="vaga">__</b>' : x).join('');
        return { texto: 'Complete a palavra!', fala: `${p.toLowerCase()}. Complete a palavra!`, visual: `${emo(e, 'media')}<span class="palavra">${mostra}</span>`, opcoes: mistura([s, ...outros(TODAS_SIL, s, 3)]).map(optSil), certo: s, revela: `${sil.join(' + ')} = ${p}!`, explica: explicaSil(p, e) };
      }
      const [p, e] = pick(PAL);
      const ops = mistura([p, ...outros(PAL.map(x => x[0]).filter(w => w.length === p.length), p, 2)]);
      return { texto: 'Qual é o nome deste desenho?', fala: 'Qual é o nome deste desenho? Leia as palavras.', visual: emo(e, 'grande'), opcoes: ops.map(w => ({ html: `<span class="sil-op pal-op">${w}</span>`, valor: w, fala: w.toLowerCase() })), certo: p, revela: `Este é ${p}!`, explica: explicaSil(p, e) };
    },
  };

  /* ---------- NÚMEROS 1 a 10 ---------- */
  const COISAS = [['🦆', 'patinhos'], ['🐟', 'peixinhos'], ['🌸', 'florzinhas'], ['🐞', 'joaninhas'], ['🍓', 'morangos'], ['🫧', 'bolhas'], ['🐸', 'sapinhos'], ['⭐', 'estrelas']];
  const NOMES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
  const grupo = (e, n, cls = '') => `<div class="grupo ${cls}">${Array.from({ length: n }, () => emo(e)).join('')}</div>`;
  const contado = (e, n) => `<div class="grupo contado">${Array.from({ length: n }, (_, i) => `<span class="cont">${emo(e)}<i>${i + 1}</i></span>`).join('')}</div>`;
  const optNum = (n) => ({ html: `<span class="num-op">${n}</span>`, valor: n, fala: NOMES[n] || String(n) });
  const numsPerto = (n, max, q) => mistura([n, ...mistura(Array.from({ length: max }, (_, i) => i + 1).filter(x => x !== n && Math.abs(x - n) <= 3)).slice(0, q)]);

  const numeros = {
    nome: 'Números', cor: 'azul', icone: '1 2 3',
    gerar(nivel) {
      const [e, nome] = pick(COISAS);
      if (nivel < 3 || Math.random() < .3) {
        const max = nivel === 1 ? 5 : 10, n = rnd(nivel === 1 ? 1 : 4, max);
        return { texto: `Quantos ${nome}?`, fala: `Quantos ${nome} tem aqui? Conte comigo!`, visual: grupo(e, n), opcoes: numsPerto(n, max, nivel === 1 ? 2 : 3).map(optNum), certo: n, revela: `São ${NOMES[n]} ${nome}!`,
          explica: { texto: `Vamos contar devagar, tocando em cada um: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. São ${n}!`, fala: `Vamos contar devagar. ${Array.from({ length: n }, (_, i) => NOMES[i + 1]).join(', ')}. São ${NOMES[n]}!`, desenho: contado(e, n) } };
      }
      const n = rnd(1, 9);
      const reta = (oculto) => `<div class="reta">${Array.from({ length: 10 }, (_, i) => `<span class="${i + 1 === oculto ? 'vaga' : ''}">${i + 1 === oculto ? '?' : i + 1}</span>`).join('')}</div>`;
      return { texto: `Que número vem depois do ${n}?`, fala: `Que número vem depois do ${NOMES[n]}?`, visual: `<div class="ex-linha">${letra(n, 'grande')}<span class="ex-seta">→</span>${letra('?', 'grande vaga')}</div>`, opcoes: numsPerto(n + 1, 10, 3).map(optNum), certo: n + 1, revela: `Depois do ${n} vem o ${n + 1}!`,
        explica: { texto: `Os números andam em fila, um de cada vez. Depois do ${n} vem o ${n + 1}.`, fala: `Os números andam em fila. Depois do ${NOMES[n]}, vem o ${NOMES[n + 1]}.`, desenho: reta(0) } };
    },
  };

  /* ---------- CORES E FORMAS ---------- */
  const CORES = [['vermelho', 'vermelha', '#ef4b4b'], ['azul', 'azul', '#3d8bf2'], ['amarelo', 'amarela', '#ffcf2e'], ['verde', 'verde', '#34c26b'], ['roxo', 'roxa', '#9b5cf0'], ['laranja', 'laranja', '#ff8a2a'], ['rosa', 'rosa', '#ff7cc0'], ['marrom', 'marrom', '#9a5b2e']];
  const COISA_COR = { vermelho: '🍓 🍎', azul: '🫐 💧', amarelo: '🌻 🍌', verde: '🐸 🍀', roxo: '🍇 🍆', laranja: '🍊 🥕', rosa: '🌸 🐷', marrom: '🐻 🍫' };
  const FEM = { estrela: true };
  const NOMES_F = ['círculo', 'quadrado', 'triângulo', 'estrela', 'coração', 'retângulo'];
  const LADOS = { 'círculo': 'é redondinho, como uma bola, e não tem pontas', 'quadrado': 'tem 4 lados do mesmo tamanho', 'triângulo': 'tem 3 lados e 3 pontas, como um pedaço de pizza', 'estrela': 'tem 5 pontas, igual às estrelas do céu', 'coração': 'é o desenho do carinho', 'retângulo': 'tem 4 lados: 2 compridos e 2 curtinhos, como uma porta' };
  const art = (f) => FEM[f] ? 'na' : 'no';
  const optForma = (f, cor) => ({ html: forma(f, cor[2]), valor: `${f}|${cor[0]}`, fala: `${f} ${FEM[f] ? cor[1] : cor[0]}` });

  const cores = {
    nome: 'Cores e formas', cor: 'amarelo', icone: '● ■ ▲',
    gerar(nivel) {
      if (nivel === 1) {
        const c = pick(CORES), ops = mistura([c, ...outros(CORES, c, 2)]);
        return { texto: `Toque no ${c[0]}`, fala: `Toque na cor ${c[0]}!`, visual: `<span class="ouvido">${emo(COISA_COR[c[0]].split(' ')[0], 'media')}</span>`, opcoes: ops.map(x => ({ html: `<span class="mancha" style="--c:${x[2]}"></span>`, valor: x[0], fala: x[0] })), certo: c[0], revela: `Esta é a cor ${c[0]}!`,
          explica: { texto: `Olha só: estas coisas são da cor ${c[0]}!`, fala: `Olha que lindo! Esta é a cor ${c[0]}.`, desenho: `<div class="ex-linha"><span class="mancha grande" style="--c:${c[2]}"></span>${COISA_COR[c[0]].split(' ').map(x => emo(x, 'media')).join('')}</div>` } };
      }
      if (nivel === 2) {
        const f = pick(NOMES_F), ops = mistura([f, ...outros(NOMES_F, f, 2)]);
        const cs = mistura(CORES);
        return { texto: `Toque ${art(f)} ${f}`, fala: `Toque ${art(f)} ${f}!`, visual: '', opcoes: ops.map((x, i) => ({ ...optForma(x, cs[i]), valor: x, fala: x })), certo: f, revela: `Este é o desenho ${FEM[f] ? 'da' : 'do'} ${f}!`,
          explica: { texto: `${FEM[f] ? 'A' : 'O'} ${f} ${LADOS[f]}.`, fala: `${FEM[f] ? 'A' : 'O'} ${f} ${LADOS[f]}.`, desenho: `<div class="ex-linha">${forma(f, '#9b5cf0')}</div>` } };
      }
      const f = pick(NOMES_F), c = pick(CORES);
      const f2 = pick(NOMES_F.filter(x => x !== f)), c2 = pick(CORES.filter(x => x !== c));
      const lista = mistura([[f, c], [f, c2], [f2, c], [f2, c2]]);
      const adj = FEM[f] ? c[1] : c[0];
      return { texto: `Toque ${art(f)} ${f} ${adj}`, fala: `Toque ${art(f)} ${f} ${adj}!`, visual: '', opcoes: lista.map(([a, b]) => optForma(a, b)), certo: `${f}|${c[0]}`, revela: `Est${FEM[f] ? 'a' : 'e'} é ${FEM[f] ? 'a' : 'o'} ${f} ${adj}!`,
        explica: { texto: `Primeiro procure a forma: ${f}. Depois veja a cor: ${adj}. Precisa ter as duas!`, fala: `Primeiro procure a forma, ${f}. Depois veja a cor, ${adj}. Precisa ter as duas coisas!`, desenho: `<div class="ex-linha">${forma(f, '#cfd6e6')}<span class="ex-seta">+</span><span class="mancha grande" style="--c:${c[2]}"></span><span class="ex-seta">=</span>${forma(f, c[2])}</div>` } };
    },
  };

  /* ---------- SOMA E SUBTRAÇÃO ---------- */
  const FRUTAS = ['🍎', '🍊', '🍓', '🍐', '🧁', '🐠'];
  const soma = {
    nome: 'Soma e subtração', cor: 'rosa', icone: '+ −',
    gerar(nivel) {
      const e = pick(FRUTAS);
      const tira = nivel > 1 && Math.random() < .5;
      const max = nivel === 1 ? 5 : 10;
      let a, b, r;
      if (tira) { a = rnd(2, max); b = rnd(1, a - 1); r = a - b; } else { a = rnd(1, max - 1); b = rnd(1, max - a); r = a + b; }
      const op = tira ? '−' : '+';
      const conta = `<div class="conta">${a} ${op} ${b} = <b class="vaga">?</b></div>`;
      const fig = tira
        ? `<div class="grupo">${Array.from({ length: a }, (_, i) => emo(e, i >= r ? 'riscado' : '')).join('')}</div>`
        : `<div class="ex-linha">${grupo(e, a, 'compacto')}<span class="ex-seta">+</span>${grupo(e, b, 'compacto')}</div>`;
      const visual = nivel === 3 ? conta : fig + conta;
      const fala = tira ? `Tinha ${NOMES[a]}. Saíram ${NOMES[b]}. Quantos ficaram?` : `${NOMES[a]} mais ${NOMES[b]}. Quanto dá?`;
      const explica = tira
        ? { texto: `Tinha ${a}. Vamos tirar ${b} e contar os que ficaram: ${r}!`, fala: `Tinha ${NOMES[a]}. Vamos tirar ${NOMES[b]} e contar os que ficaram. Ficaram ${NOMES[r]}!`, desenho: `<div class="grupo contado">${Array.from({ length: a }, (_, i) => i < r ? `<span class="cont">${emo(e)}<i>${i + 1}</i></span>` : emo(e, 'riscado')).join('')}</div><div class="conta">${a} − ${b} = ${r}</div>` }
        : { texto: `Junte tudo e conte! ${a} mais ${b} fica ${r}.`, fala: `Vamos juntar tudo e contar. ${NOMES[a]} mais ${NOMES[b]}, fica ${NOMES[r]}!`, desenho: `${contado(e, r)}<div class="conta">${a} + ${b} = ${r}</div>` };
      return { texto: tira ? 'Quantos ficaram?' : 'Quanto dá?', fala, visual, opcoes: numsPerto(r, 10, nivel === 1 ? 2 : 3).map(optNum), certo: r, revela: `${a} ${op} ${b} = ${r}!`, explica };
    },
  };

  window.TRILHAS = { vogais, palavras, numeros, cores, soma };
  window.ORDEM_TRILHAS = ['vogais', 'palavras', 'numeros', 'cores', 'soma'];
  window.PM_UTIL = { pick, mistura, NOMES };
}
