/* Poça Mágica: telas, cadastro, teste inicial, jogo adaptativo, recompensas e painel dos pais.
   Tudo fica salvo só neste aparelho (localStorage). */
{
  const { personagem, adesivo, ADESIVOS, ICO } = window.PM;
  const { pick, NOMES } = window.PM_UTIL;
  const TR = window.TRILHAS, ORDEM = window.ORDEM_TRILHAS;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Dados ---------- */
  const CHAVE = 'pocaMagica.v1';
  let memoria = null;
  const carregar = () => { try { const v = localStorage.getItem(CHAVE); if (v) return JSON.parse(v); } catch (e) {} return memoria || { perfis: [], atual: null, som: { fala: true, efeitos: true }, senha: null }; };
  const D = carregar();
  const salvar = () => { memoria = D; try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) {} };
  const perfil = () => D.perfis.find(p => p.id === D.atual);
  const novoStats = () => Object.fromEntries(ORDEM.map(t => [t, { licoes: 0, respostas: 0, acertos: 0, tempo: 0 }]));

  /* ---------- Voz (narração) ----------
     A voz vem do aparelho. Escolhemos a voz em português mais natural e feminina,
     falamos frase por frase, devagar e com tom só um pouco mais agudo (tom alto demais soa robótico). */
  let vozes = [], vozPt = null;
  const notaVoz = (v) => {
    const n = (v.name || '').toLowerCase(); let s = 0;
    if (v.lang === 'pt-BR' || v.lang === 'pt_BR') s += 50; else if ((v.lang || '').startsWith('pt')) s += 10; else return -1;
    if (/natural|neural|online|premium|enhanced|melhorad|aprimorad/.test(n)) s += 30;
    if (/francisca|thalita|leticia|letícia|luciana|fernanda|vitoria|vitória|maria|camila|yara|giovanna|brenda|elza|manuela|leila|raquel|female|feminin/.test(n)) s += 20;
    if (/google/.test(n)) s += 12;
    if (/antonio|daniel|felipe|ricardo|valerio|donato|fabio|julio|humberto|male/.test(n)) s -= 15;
    if (/eloquence|grandma|grandpa|rocko|shelley|flo|reed|sandy|espeak/.test(n)) s -= 40;
    return s;
  };
  const acharVoz = () => {
    try {
      vozes = speechSynthesis.getVoices().filter(v => notaVoz(v) >= 0).sort((a, b) => notaVoz(b) - notaVoz(a));
      vozPt = vozes.find(v => v.voiceURI === D.som.voz) || vozes[0] || null;
      if (telaAtual === 'pais' && paisOk) renderPainel();
    } catch (e) {}
  };
  const TOM = { lulu: { pitch: 1.18, rate: .92 }, milo: { pitch: 1.0, rate: .84 } };
  const paraFala = (t) => t.replace(/Uhuu+!?/gi, 'Uhúúu!').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
  const calar = () => { try { speechSynthesis.cancel(); } catch (e) {} };
  const falar = (texto, ch = 'milo', fim) => {
    calar();
    if (!D.som.fala || !('speechSynthesis' in window)) { if (fim) setTimeout(fim, 300); return; }
    try {
      const frases = paraFala(texto).match(/[^.!?]+[.!?]*/g) || [texto];
      const t = TOM[ch] || TOM.milo;
      frases.forEach((f, i) => {
        const u = new SpeechSynthesisUtterance(f.trim());
        u.lang = 'pt-BR'; if (vozPt) u.voice = vozPt;
        u.pitch = t.pitch; u.rate = t.rate; u.volume = 1;
        if (fim && i === frases.length - 1) u.onend = fim;
        speechSynthesis.speak(u);
      });
    } catch (e) { if (fim) fim(); }
  };

  /* ---------- Efeitos sonoros (sintetizados, sem arquivos) ---------- */
  let ac = null;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  const tom = (f, t, dur, tipo = 'sine', vol = .18, f2) => {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
  };
  const som = {
    acerto() { tom(660, 0, .18); tom(990, .12, .3); },
    quase() { tom(392, 0, .25, 'triangle', .1, 330); },
    nivel() { [523, 659, 784, 1046].forEach((f, i) => tom(f, i * .1, .25, 'triangle', .15)); },
    festa() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tom(f, i * .11, .3, 'triangle', .16)); [2093, 2637, 3136].forEach((f, i) => tom(f, .8 + i * .07, .2, 'sine', .06)); },
    pop() { tom(700, 0, .12, 'sine', .12, 1400); },
    toque() { tom(520, 0, .08, 'sine', .08); },
  };
  const tocar = (n) => { if (D.som.efeitos) som[n](); };

  /* ---------- Bolhas douradas ---------- */
  const bolhas = (n) => {
    const box = $('#bolhas');
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span');
      const tam = 26 + Math.random() * 46;
      b.className = 'bolha';
      b.style.cssText = `left:${Math.random() * 92}%;width:${tam}px;height:${tam}px;animation-duration:${2.6 + Math.random() * 2.4}s;animation-delay:${Math.random() * .6}s`;
      b.addEventListener('pointerdown', () => { tocar('pop'); b.classList.add('estoura'); setTimeout(() => b.remove(), 200); });
      b.addEventListener('animationend', () => b.remove());
      box.appendChild(b);
    }
  };

  /* ---------- Navegação ---------- */
  const telas = { inicio: renderInicio, quem: renderQuem, cadastro: renderCadastro, mapa: renderMapa, album: renderAlbum, pais: renderPais, historia: () => {}, jogo: () => {}, fim: () => {} };
  let telaAtual = 'inicio';
  function ir(nome) {
    calar();
    const v = $('#video'); if (v && nome !== 'historia') v.pause();
    $$('.tela').forEach(t => { t.hidden = t.id !== 't-' + nome; });
    document.body.classList.toggle('festa', nome === 'fim');
    if (telaAtual === 'fim' && nome !== 'fim') $('#bolhas').innerHTML = '';
    telaAtual = nome;
    telas[nome]();
    window.scrollTo(0, 0);
  }
  const avatares = (raiz = document) => raiz.querySelectorAll('.avatar[data-ch]').forEach(el => { el.innerHTML = personagem(el.dataset.ch, el.dataset.mood); });
  const setAvatar = (el, ch, mood) => { el.dataset.ch = ch; el.dataset.mood = mood; el.innerHTML = personagem(ch, mood); };

  /* ---------- Tela inicial ---------- */
  function renderInicio() {}
  $('#btnBrincar').addEventListener('click', () => { audio(); tocar('toque'); ir(D.perfis.length ? 'quem' : 'cadastro'); });
  $('#btnHistoria').addEventListener('click', () => { audio(); ir('historia'); });
  $('#btnPais').addEventListener('click', () => ir('pais'));
  $$('[data-ir]').forEach(b => b.addEventListener('click', () => ir(b.dataset.ir)));
  $$('.voltar').forEach(b => { b.innerHTML = ICO.voltar; });

  /* ---------- Quem vai brincar ---------- */
  function renderQuem() {
    $('#listaPerfis').innerHTML = D.perfis.map(p => `<button class="perfil" data-id="${esc(p.id)}"><span class="avatar">${personagem(p.amigo, 'feliz')}</span><b>${esc(p.nome)}</b><small>${p.idade} anos · ${p.estrelas} ${p.estrelas === 1 ? 'estrela' : 'estrelas'}</small></button>`).join('')
      + `<button class="perfil novo" id="novoPerfil"><span class="mais">+</span><b>Nova criança</b></button>`;
    $$('#listaPerfis .perfil[data-id]').forEach(b => b.addEventListener('click', () => {
      D.atual = b.dataset.id; salvar(); tocar('toque');
      const p = perfil(); p.testeFeito ? ir('mapa') : comecarTeste();
    }));
    $('#novoPerfil').addEventListener('click', () => ir('cadastro'));
  }

  /* ---------- Cadastro ---------- */
  let cad = { idade: null, amigo: 'milo' };
  function renderCadastro() {
    cad = { idade: null, amigo: 'milo' };
    $('#nomeCrianca').value = '';
    $('#avisoCadastro').hidden = true;
    $$('#idades button').forEach(b => b.classList.remove('sel'));
    $$('.amigo').forEach(b => b.classList.toggle('sel', b.dataset.amigo === 'milo'));
    avatares($('#t-cadastro'));
    falar('Oi! Qual é o seu nome? E quantos anos você tem?', 'lulu');
  }
  $$('#idades button').forEach(b => b.addEventListener('click', () => {
    cad.idade = +b.dataset.idade; tocar('toque');
    $$('#idades button').forEach(x => x.classList.toggle('sel', x === b));
    falar(`${NOMES[cad.idade]} anos!`, 'lulu');
  }));
  $$('.amigo').forEach(b => b.addEventListener('click', () => {
    cad.amigo = b.dataset.amigo; tocar('toque');
    $$('.amigo').forEach(x => x.classList.toggle('sel', x === b));
    falar(cad.amigo === 'milo' ? 'Calma, calma, deixa comigo!' : 'Uhuu!', cad.amigo);
  }));
  $('#formCadastro').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const nome = $('#nomeCrianca').value.trim();
    const aviso = $('#avisoCadastro');
    if (!nome) { aviso.textContent = 'Escreva o seu nome.'; aviso.hidden = false; return; }
    if (!cad.idade) { aviso.textContent = 'Toque na sua idade.'; aviso.hidden = false; return; }
    const p = { id: 'c' + Date.now().toString(36), nome, idade: cad.idade, amigo: cad.amigo, criado: Date.now(), testeFeito: false, niveis: Object.fromEntries(ORDEM.map(t => [t, 1])), estrelas: 0, adesivos: [], stats: novoStats(), tempoTotal: 0 };
    D.perfis.push(p); D.atual = p.id; salvar();
    comecarTeste();
  });

  /* ---------- Jogo ---------- */
  const LIMITE_MS = 2 * 60 * 1000, PERGUNTAS = 8;
  let J = null, timers = [];
  const depois = (ms, fn) => timers.push(setTimeout(fn, ms));
  const limparTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function comecarTeste() {
    const p = perfil();
    const lista = [['vogais', 1], ['numeros', 1], ['vogais', 2], ['soma', 1], p.idade >= 6 ? ['palavras', 1] : ['numeros', 2]];
    J = { modo: 'teste', lista, i: 0, total: 5, acertos: 0, resultados: [], inicio: Date.now() };
    abrirJogo();
    const ch = p.amigo;
    falar(`Oi, ${p.nome}! Vamos brincar de 5 perguntinhas para a gente se conhecer. ${ch === 'milo' ? 'Calma, calma, deixa comigo!' : 'Uhuu!'}`, ch, () => J && J.i === 0 && falarPergunta());
    proxima(true);
  }
  function comecarLicao(trilha) {
    const p = perfil();
    J = { modo: 'licao', trilha, i: 0, total: PERGUNTAS, acertos: 0, seqCerto: 0, seqErro: 0, nivel: p.niveis[trilha] || 1, inicio: Date.now() };
    abrirJogo();
    proxima();
  }
  function abrirJogo() {
    ir('jogo');
    $('#progresso').innerHTML = Array.from({ length: J.total }, () => '<span></span>').join('');
    setAvatar($('#narradorAvatar'), perfil().amigo, 'feliz');
  }
  const narrador = () => perfil().amigo;
  function falarPergunta() {
    if (!J || !J.q) return;
    const av = $('#narradorAvatar'), ch = narrador();
    setAvatar(av, ch, 'falando');
    falar(J.q.fala, ch, () => { if (telaAtual === 'jogo') setAvatar(av, ch, 'feliz'); });
  }
  function tagNivel() {
    if (J.modo === 'teste') return 'Vamos nos conhecer';
    return `${TR[J.trilha].nome} · ${'★'.repeat(J.nivel)}${'☆'.repeat(3 - J.nivel)}`;
  }
  function proxima(silencio = false) {
    limparTimers();
    if (J.modo === 'licao' && (J.i >= J.total || Date.now() - J.inicio > LIMITE_MS)) return terminarLicao();
    if (J.modo === 'teste' && J.i >= J.total) return terminarTeste();
    const [trilha, nivel] = J.modo === 'teste' ? J.lista[J.i] : [J.trilha, J.nivel];
    J.q = TR[trilha].gerar(nivel); J.qTrilha = trilha; J.bloq = false;
    const q = J.q;
    $('#nivelTag').textContent = tagNivel();
    $('#pergunta').textContent = q.texto;
    $('#visual').innerHTML = q.visual;
    $('#visual').hidden = !q.visual;
    const box = $('#opcoes');
    box.className = 'opcoes n' + q.opcoes.length;
    box.innerHTML = q.opcoes.map((o, k) => `<button class="op" data-k="${k}" aria-label="${esc(o.fala)}">${o.html}</button>`).join('');
    $$('#opcoes .op').forEach(b => b.addEventListener('click', () => responder(+b.dataset.k, b)));
    $$('#progresso span').forEach((s, k) => { s.className = k < J.i ? 'feito' : k === J.i ? 'agora' : ''; });
    if (!silencio) falarPergunta();
  }
  const ELOGIOS = ['Muito bem!', 'Isso mesmo!', 'Você é demais!', 'Acertou!', 'Que esperto!', 'Mandou bem!'];
  function responder(k, btn) {
    if (!J || J.bloq) return;
    J.bloq = true;
    const q = J.q, o = q.opcoes[k], certo = o.valor === q.certo;
    const p = perfil(), st = p.stats[J.qTrilha];
    st.respostas++; if (certo) st.acertos++;
    const ch = narrador(), av = $('#narradorAvatar');
    $$('#progresso span')[J.i].className = certo ? 'feito ok' : 'feito';
    J.i++;
    if (certo) {
      J.acertos++;
      btn.classList.add('certo'); tocar('acerto'); bolhas(5);
      setAvatar(av, ch, ch === 'lulu' ? 'animada' : 'feliz');
      const frase = (ch === 'lulu' ? 'Uhuu! ' : '') + pick(ELOGIOS);
      $('#pergunta').textContent = frase; falar(frase, ch);
      if (J.modo === 'licao') {
        J.seqCerto++; J.seqErro = 0;
        if (J.seqCerto >= 3) {
          J.seqCerto = 0;
          if (J.nivel < 3) { J.nivel++; p.niveis[J.trilha] = J.nivel; depois(700, subiuNivel); salvar(); depois(2600, () => proxima()); return; }
        }
      } else J.resultados.push(true);
      salvar(); depois(1500, () => proxima());
      return;
    }
    // Errou: sem bronca. Mostra a resposta com carinho.
    btn.classList.add('quase'); tocar('quase');
    $$('#opcoes .op').forEach(b => { if (q.opcoes[+b.dataset.k].valor === q.certo) b.classList.add('mostra'); });
    const frase = `Quase! ${q.revela}`;
    $('#pergunta').textContent = frase;
    setAvatar(av, ch, 'falando');
    falar(frase.replace(/−/g, ' menos ').replace(/\+/g, ' mais ').replace(/=/g, ' é igual a '), ch);
    if (J.modo === 'teste') { J.resultados.push(false); salvar(); depois(2300, () => proxima()); return; }
    J.seqErro++; J.seqCerto = 0;
    if (J.seqErro >= 2) {
      J.seqErro = 0;
      if (J.nivel > 1) { J.nivel--; p.niveis[J.trilha] = J.nivel; }
      salvar(); depois(1800, () => explicar(q));
      return;
    }
    salvar(); depois(2400, () => proxima());
  }
  function subiuNivel() {
    tocar('nivel'); bolhas(8);
    const ch = narrador();
    const t = $('#pergunta'); t.textContent = 'Uhuu! Você subiu de nível!';
    $('#nivelTag').textContent = tagNivel();
    $('#nivelTag').classList.add('pula'); setTimeout(() => $('#nivelTag').classList.remove('pula'), 900);
    setAvatar($('#narradorAvatar'), ch, ch === 'lulu' ? 'animada' : 'feliz');
    falar(ch === 'lulu' ? 'Uhuu! Você subiu de nível!' : 'Você subiu de nível! Que orgulho!', ch);
  }
  function explicar(q) {
    const ch = narrador();
    setAvatar($('#explicaAvatar'), ch, 'falando');
    $('#explicaTxt').textContent = q.explica.texto;
    $('#explicaDesenho').innerHTML = q.explica.desenho;
    $('#explica').hidden = false;
    $('#btnEntendi').focus();
    falar((ch === 'milo' ? 'Calma, calma, deixa comigo! ' : '') + q.explica.fala, ch, () => setAvatar($('#explicaAvatar'), ch, 'feliz'));
  }
  $('#btnEntendi').addEventListener('click', () => { $('#explica').hidden = true; tocar('toque'); proxima(); });
  $('#btnOuvir').innerHTML = ICO.ouvir;
  $('#btnOuvir').addEventListener('click', () => { audio(); if (J && !J.bloq) falarPergunta(); });

  function registrarTempo() {
    if (!J) return 0;
    const ms = Date.now() - J.inicio, p = perfil();
    if (p) { p.tempoTotal = (p.tempoTotal || 0) + ms; if (J.trilha) p.stats[J.trilha].tempo += ms; salvar(); }
    return ms;
  }
  $('#sairJogo').addEventListener('click', () => {
    limparTimers(); registrarTempo();
    $('#explica').hidden = true;
    const era = J && J.modo; J = null;
    ir(era === 'teste' && !perfil().testeFeito ? 'quem' : 'mapa');
  });

  /* ---------- Recompensas ---------- */
  function ganharAdesivo(p) {
    const meus = new Set(p.adesivos);
    const livres = ADESIVOS.filter(a => !meus.has(a.id));
    if (!livres.length) return null;
    // alterna Milo e Lulu, começando pelo amigo escolhido
    const quer = p.adesivos.length % 2 === 0 ? p.amigo : (p.amigo === 'milo' ? 'lulu' : 'milo');
    const a = livres.find(x => x.ch === quer) || livres[0];
    p.adesivos.push(a.id);
    return a;
  }
  function mostrarFim(titulo, texto, a, botaoDeNovo) {
    ir('fim');
    $('#fimTitulo').textContent = titulo;
    $('#fimTexto').textContent = texto;
    $('.ganhou').hidden = !a;
    $('#fimAdesivo').innerHTML = a ? adesivo(a) : '';
    $('#btnDeNovo').hidden = !botaoDeNovo;
    $('#btnVoltarMapa').textContent = botaoDeNovo ? 'Escolher outra trilha' : 'Ver as trilhas';
    tocar('festa'); bolhas(16);
  }
  function terminarLicao() {
    registrarTempo();
    const p = perfil(), trilha = J.trilha, feitas = J.i;
    p.stats[trilha].licoes++; p.estrelas++;
    const a = ganharAdesivo(p); salvar();
    const ch = p.amigo;
    const titulo = J.acertos >= feitas * .7 ? 'Uhuu! Que demais!' : 'Muito bem!';
    mostrarFim(titulo, `Você ganhou 1 estrela! Acertou ${J.acertos} de ${feitas}.`, a, true);
    falar(`${titulo} Você ganhou uma estrela${a ? ' e um adesivo novo para o seu álbum' : ''}!`, ch);
    J.fimTrilha = trilha;
  }
  function terminarTeste() {
    registrarTempo();
    const p = perfil(), r = J.resultados, ok = (i) => !!r[i], id = p.idade;
    const cl = (n) => Math.max(1, Math.min(3, n));
    p.niveis.vogais = cl(1 + (ok(0) && ok(2) ? 1 : 0) + (id >= 6 && ok(0) && ok(2) && ok(4) ? 1 : 0));
    p.niveis.palavras = cl(id >= 6 && ok(4) ? (id >= 7 ? 3 : 2) : 1);
    p.niveis.numeros = cl(1 + (ok(1) ? 1 : 0) + (id >= 6 && ok(3) ? 1 : 0) - (id < 6 && !ok(4) ? 1 : 0));
    p.niveis.cores = cl(id <= 4 ? 1 : id <= 6 ? 2 : 3);
    p.niveis.soma = cl(1 + (ok(3) && id >= 6 ? 1 : 0) + (ok(3) && id >= 8 ? 1 : 0));
    p.testeFeito = true;
    const a = ganharAdesivo(p); salvar();
    J = null;
    mostrarFim('Prontinho!', `Agora o Milo e a Lulu sabem como brincar com você, ${p.nome}!`, a, false);
    falar(`Prontinho! Agora a gente já sabe como brincar com você. Ganhou o seu primeiro adesivo!`, p.amigo);
  }
  $('#btnDeNovo').addEventListener('click', () => { const t = J && J.fimTrilha; t ? comecarLicao(t) : ir('mapa'); });
  $('#btnVoltarMapa').addEventListener('click', () => ir('mapa'));
  $('.estrelao').innerHTML = ICO.estrela;

  /* ---------- Mapa de trilhas ---------- */
  const SUGESTAO_IDADE = { 4: ['vogais', 'numeros', 'cores'], 5: ['vogais', 'numeros', 'cores', 'soma'], 6: ORDEM, 7: ORDEM, 8: ORDEM };
  function sugerida(p) {
    const ok = SUGESTAO_IDADE[p.idade] || ORDEM;
    return ok.slice().sort((a, b) => p.stats[a].licoes - p.stats[b].licoes)[0];
  }
  function renderMapa() {
    const p = perfil(); if (!p) return ir('inicio');
    $('#olaNome').textContent = `Oi, ${p.nome}!`;
    $('#totalEstrelas').textContent = p.estrelas;
    $('.placar .estrela-ico').innerHTML = ICO.estrela;
    const sug = sugerida(p);
    $('#guiaMapa').innerHTML = `<span class="avatar">${personagem(p.amigo, 'falando')}</span><p class="balao">Qual trilha vamos brincar hoje? Que tal <b>${TR[sug].nome}</b>?</p>`;
    $('#listaTrilhas').innerHTML = ORDEM.map(t => {
      const tr = TR[t], n = p.niveis[t] || 1, st = p.stats[t];
      return `<button class="trilha ${tr.cor}${t === sug ? ' sug' : ''}" data-t="${t}">
        <span class="t-ico" aria-hidden="true">${tr.icone}</span>
        <span class="t-txt"><b>${tr.nome}</b><small>${st.licoes} ${st.licoes === 1 ? 'lição' : 'lições'}</small></span>
        <span class="t-nivel" aria-label="Nível ${n}">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>
        ${t === sug ? '<em>Sugestão</em>' : ''}</button>`;
    }).join('');
    $$('#listaTrilhas .trilha').forEach(b => b.addEventListener('click', () => { audio(); tocar('toque'); comecarLicao(b.dataset.t); }));
    falar(`Oi, ${p.nome}! Qual trilha vamos brincar hoje? Que tal ${TR[sug].nome}?`, p.amigo);
  }
  $('#btnAlbum').addEventListener('click', () => ir('album'));

  /* ---------- Álbum ---------- */
  function renderAlbum() {
    const p = perfil(); if (!p) return ir('inicio');
    const meus = new Set(p.adesivos);
    $('#albumInfo').textContent = `Você tem ${p.estrelas} ${p.estrelas === 1 ? 'estrela' : 'estrelas'} e ${meus.size} de ${ADESIVOS.length} adesivos. Cada lição completa vale um adesivo novo!`;
    $('#album').innerHTML = ADESIVOS.map(a => adesivo(a, meus.has(a.id))).join('');
    falar(meus.size ? `Olha o seu álbum! Você já tem ${meus.size} adesivos.` : 'Seu álbum está esperando os adesivos!', p.amigo);
  }

  /* ---------- Som: botões ---------- */
  function renderSom() {
    const f = $('#btnNarracao'), e = $('#btnEfeitos');
    f.innerHTML = (D.som.fala ? ICO.falaOn : ICO.falaOff) + `<span>${D.som.fala ? 'Voz ligada' : 'Voz desligada'}</span>`;
    e.innerHTML = (D.som.efeitos ? ICO.notaOn : ICO.notaOff) + `<span>${D.som.efeitos ? 'Sons ligados' : 'Sons desligados'}</span>`;
    f.setAttribute('aria-pressed', D.som.fala); e.setAttribute('aria-pressed', D.som.efeitos);
  }
  $('#btnNarracao').addEventListener('click', () => { D.som.fala = !D.som.fala; salvar(); renderSom(); if (!D.som.fala) calar(); else falar('Voz ligada!', 'lulu'); });
  $('#btnEfeitos').addEventListener('click', () => { D.som.efeitos = !D.som.efeitos; salvar(); renderSom(); tocar('toque'); });

  /* ---------- Área dos pais ---------- */
  let paisOk = false;
  const hash = async (txt) => {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
    catch (e) { let h = 5381; for (const c of txt) h = (h * 33 + c.charCodeAt(0)) >>> 0; return 'f' + h.toString(16); }
  };
  function renderPais() {
    const criar = !D.senha;
    $('#formSenha').hidden = paisOk; $('#painel').hidden = !paisOk;
    $('#senhaMsg').textContent = criar ? 'Crie uma senha para proteger esta área. Só os adultos devem saber.' : 'Digite a senha dos pais.';
    $('#senha2Box').hidden = !criar;
    $('#senha').value = ''; $('#senha2').value = ''; $('#avisoSenha').hidden = true;
    $('#senha').setAttribute('autocomplete', criar ? 'new-password' : 'current-password');
    if (paisOk) renderPainel();
  }
  $('#formSenha').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const s = $('#senha').value, aviso = $('#avisoSenha');
    const erro = (m) => { aviso.textContent = m; aviso.hidden = false; };
    if (s.length < 4) return erro('A senha precisa ter pelo menos 4 caracteres.');
    if (!D.senha) {
      if (s !== $('#senha2').value) return erro('As duas senhas estão diferentes.');
      const sal = Math.random().toString(36).slice(2);
      D.senha = { sal, h: await hash(sal + s) }; salvar();
    } else if (await hash(D.senha.sal + s) !== D.senha.h) return erro('Senha incorreta. Tente de novo.');
    paisOk = true; renderPais();
  });

  const minutos = (ms) => { const m = Math.round(ms / 60000); return m < 1 && ms > 0 ? 'menos de 1 min' : `${m} min`; };
  const pct = (a, r) => r ? Math.round(a / r * 100) : null;
  function maisPratica(p) {
    const cand = ORDEM.filter(t => p.stats[t].respostas >= 4).map(t => ({ t, v: p.stats[t].acertos / p.stats[t].respostas }));
    if (!cand.length) return null;
    cand.sort((a, b) => a.v - b.v);
    return cand[0].v < .85 ? cand[0].t : null;
  }
  function renderPainel() {
    const box = $('#painel');
    if (!D.perfis.length) { box.innerHTML = '<div class="cartao"><p>Nenhuma criança cadastrada ainda. Toque em “Vamos brincar!” na tela inicial para começar.</p></div>' + barraPais(); ligarPais(); return; }
    box.innerHTML = D.perfis.map(p => {
      const tot = ORDEM.reduce((s, t) => ({ l: s.l + p.stats[t].licoes, r: s.r + p.stats[t].respostas, a: s.a + p.stats[t].acertos }), { l: 0, r: 0, a: 0 });
      const mp = maisPratica(p);
      const linhas = ORDEM.map(t => {
        const st = p.stats[t], v = pct(st.acertos, st.respostas);
        return `<tr${t === mp ? ' class="alerta"' : ''}><th scope="row">${TR[t].nome}</th><td>${'★'.repeat(p.niveis[t])}<i>${'★'.repeat(3 - p.niveis[t])}</i></td><td>${st.licoes}</td><td class="barra-c"><span class="barra"><span style="width:${v ?? 0}%"></span></span><b>${v === null ? '—' : v + '%'}</b></td><td>${minutos(st.tempo)}</td></tr>`;
      }).join('');
      return `<article class="cartao filho">
        <header class="filho-topo"><span class="avatar">${personagem(p.amigo, 'feliz')}</span><div><h3>${esc(p.nome)}</h3><p>${p.idade} anos · brinca com ${p.amigo === 'milo' ? 'o Milo' : 'a Lulu'}</p></div></header>
        <div class="numeros">
          <div><b>${tot.l}</b><span>lições feitas</span></div>
          <div><b>${pct(tot.a, tot.r) ?? '—'}${tot.r ? '%' : ''}</b><span>de acertos (${tot.a} de ${tot.r})</span></div>
          <div><b>${minutos(p.tempoTotal || 0)}</b><span>tempo de uso</span></div>
          <div><b>${p.estrelas}</b><span>estrelas · ${p.adesivos.length} adesivos</span></div>
        </div>
        <p class="pratica">${mp ? `Precisa de mais prática: <b>${TR[mp].nome}</b>. Sugestão: uma lição curta por dia nessa trilha.` : tot.r < 4 ? 'Ainda há poucas respostas para indicar uma trilha. Volte depois de algumas lições.' : 'Tudo indo bem em todas as trilhas.'}</p>
        <div class="scroll"><table><thead><tr><th>Trilha</th><th>Nível</th><th>Lições</th><th>Acertos</th><th>Tempo</th></tr></thead><tbody>${linhas}</tbody></table></div>
        <div class="filho-acoes"><button class="btn mini" data-refazer="${esc(p.id)}">Refazer teste inicial</button><button class="btn mini perigo" data-apagar="${esc(p.id)}">Apagar dados</button></div>
      </article>`;
    }).join('') + barraPais();
    ligarPais();
  }
  const opcaoVoz = () => vozes.length
    ? `<div class="cartao voz-c"><h3>Voz da narração</h3><p>A voz vem do próprio aparelho. Escolha a que soar mais gostosa para a criança.</p><div class="voz-linha"><label for="escolheVoz" class="rot">Voz</label><select id="escolheVoz">${vozes.map(v => `<option value="${esc(v.voiceURI)}"${vozPt && v.voiceURI === vozPt.voiceURI ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div><div class="filho-acoes"><button class="btn mini" data-teste="lulu">Ouvir a Lulu</button><button class="btn mini" data-teste="milo">Ouvir o Milo</button></div></div>`
    : `<div class="cartao voz-c"><h3>Voz da narração</h3><p>Este aparelho não tem voz em português instalada. Dá para instalar nas configurações do celular, em Acessibilidade, Texto para fala.</p></div>`;
  const barraPais = () => opcaoVoz() + `<div class="cartao pais-rodape"><p>Os dados ficam guardados só neste aparelho. Não há anúncios, chat nem compras.</p><div class="filho-acoes"><button class="btn mini" id="trocarSenha">Trocar senha</button><button class="btn mini" id="sairPais">Sair da área dos pais</button></div></div>`;
  function ligarPais() {
    const sv = $('#escolheVoz');
    if (sv) sv.addEventListener('change', () => { D.som.voz = sv.value; vozPt = vozes.find(v => v.voiceURI === sv.value) || vozPt; salvar(); falar('Oi! Eu sou a Lulu. Uhuu!', 'lulu'); });
    $$('[data-teste]').forEach(b => b.addEventListener('click', () => b.dataset.teste === 'lulu' ? falar('Oi! Eu sou a Lulu. Vamos brincar? Uhuu!', 'lulu') : falar('Oi, eu sou o Milo. Calma, calma, deixa comigo!', 'milo')));
    $$('[data-refazer]').forEach(b => b.addEventListener('click', () => { const p = D.perfis.find(x => x.id === b.dataset.refazer); p.testeFeito = false; salvar(); b.textContent = 'Feito: o teste aparece na próxima vez'; b.disabled = true; }));
    $$('[data-apagar]').forEach(b => b.addEventListener('click', () => {
      if (!b.classList.contains('confirma')) { b.classList.add('confirma'); b.textContent = 'Toque de novo para apagar'; return; }
      D.perfis = D.perfis.filter(x => x.id !== b.dataset.apagar); if (D.atual === b.dataset.apagar) D.atual = null; salvar(); renderPainel();
    }));
    $('#trocarSenha').addEventListener('click', () => { D.senha = null; paisOk = false; salvar(); renderPais(); });
    $('#sairPais').addEventListener('click', () => { paisOk = false; ir('inicio'); });
  }

  /* ---------- Início ---------- */
  try { acharVoz(); speechSynthesis.onvoiceschanged = acharVoz; } catch (e) {}
  renderSom();
  avatares();
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#explica').hidden) $('#btnEntendi').click(); });
  ir('inicio');
}
