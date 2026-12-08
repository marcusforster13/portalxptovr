(() => {
  const F = window.FASES;
  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const VERSAO = '20261208a';   // troque ao substituir fotos ou vídeos (o cache guarda por 7 dias)
  const img = (id, i, t) => `img/${id}-${i}${t === 'hd' ? '-hd' : t ? '-sm' : ''}.webp?v=${VERSAO}`;
  // 800, 1600 e 1920 px: o navegador escolhe pela tela. A foto do cartao preenche um quadro mais alto que 16:9, entao ocupa ~1180 px de largura
  const fontes = (id, i) => `${img(id, i, true)} 800w, ${img(id, i)} 1600w, ${img(id, i, 'hd')} 1920w`;
  const TAM_CARTAO = '(max-width:900px) 112vw, 1180px';
  const icone = p => p === 'Noite'
    ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="#9fb3ff"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>'
    : '<svg width="12" height="12" viewBox="0 0 24 24" fill="#ffc861"><circle cx="12" cy="12" r="5"/></svg>';

  /* topo */
  const topo = $('#topo');
  const rolar = () => topo.classList.toggle('rolou', scrollY > 40);
  addEventListener('scroll', rolar, { passive: true }); rolar();

  /* herói: cenários alternando */
  const fundo = $('#heroiFundo'), trilha = $('#heroiTrilha');
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 8000;               // os clipes têm 8 s
  const celular = innerWidth < 820;
  const vid = (id, sm) => `video/${id}${sm ? '-sm' : ''}.mp4?v=${VERSAO}`;
  let atual = -1, timer;
  F.forEach((f, i) => {
    const v = el('video'); v.muted = true; v.playsInline = true; v.loop = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.poster = `video/${f.id}-capa.webp?v=${VERSAO}`;
    v.dataset.src = vid(f.id, celular);
    fundo.append(v);
    const b = el('button', 'trilha-it', `<b>${esc(f.titulo)}</b>${esc(f.tema)}`);
    b.setAttribute('role', 'tab'); b.style.setProperty('--dur', DUR + 'ms');
    b.onclick = () => mostrar(i, true);
    trilha.append(b);
  });
  const tocar = v => { if (reduzido) return; if (!v.src) v.src = v.dataset.src; v.currentTime = 0; v.play().catch(() => { }); };
  function mostrar(i, manual) {
    if (i === atual) return;
    atual = i;
    const hf = $('#hudFase'), hl = $('#hudLocal');
    if (hf) { hf.textContent = `FASE ${F[i].n} · ${F[i].titulo.toUpperCase()}`; hl.textContent = F[i].local.toUpperCase(); }
    const vs = fundo.querySelectorAll('video');
    vs.forEach((v, k) => { v.classList.toggle('ativa', k === i); if (k !== i) setTimeout(() => { if (!v.classList.contains('ativa')) v.pause(); }, 1500); });
    tocar(vs[i]);
    const prox = vs[(i + 1) % F.length]; if (!prox.src && !reduzido) { prox.preload = 'auto'; prox.src = prox.dataset.src; }   // já baixa o próximo
    trilha.querySelectorAll('.trilha-it').forEach((b, k) => { b.classList.remove('ativa'); b.setAttribute('aria-selected', k === i); if (k === i) { void b.offsetWidth; b.classList.add('ativa'); } });
    clearTimeout(timer);
    if (!reduzido) timer = setTimeout(() => mostrar((atual + 1) % F.length), DUR);
  }
  document.addEventListener('visibilitychange', () => { const v = fundo.querySelectorAll('video')[atual]; if (!v) return; document.hidden ? v.pause() : v.play().catch(() => { }); });
  mostrar(Math.max(0, F.findIndex(f => f.id === 'ciep'))); // começa pela escola

  /* cartões: seleção de missão */
  const lista = $('#listaFases');
  const SETA = '<svg class="seta" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  F.forEach(f => {
    const c = el('article', f.destaque ? 'fase fase-comece' : 'fase');
    c.dataset.periodo = f.periodo;
    c.innerHTML = `
      <div class="fase-img" data-abrir="${f.id}" role="button" tabindex="0" aria-label="Detalhes de ${esc(f.titulo)}">
        <span class="fase-n">FASE ${f.n}</span>
        <span class="fase-periodo">${icone(f.periodo)}${f.periodo.toUpperCase()}</span>
        <img class="principal" src="${img(f.id, 0, true)}" srcset="${fontes(f.id, 0)}" sizes="${TAM_CARTAO}" alt="${esc(f.titulo)}: ${esc(f.local)}" loading="lazy" decoding="async">
        <video class="previa" muted playsinline loop preload="none" aria-hidden="true" data-src="${vid(f.id, celular)}"></video>
        <span class="brilho"></span>
        <span class="cantos"><i></i><i></i><i></i><i></i></span>
        <div class="minis">${[0, 1, 2, 3].map(k => `<button data-foto="${k}" aria-label="Ver foto ${k + 1}"${k ? '' : ' class="ativa"'}><img src="${img(f.id, k, true)}" alt="" loading="lazy"></button>`).join('')}</div>
      </div>
      <div class="fase-corpo">
        <span class="fase-numero" aria-hidden="true">${f.n}</span>
        ${f.destaque ? `<span class="fase-destaque">★ ${esc(f.destaque.toUpperCase())}</span>` : ''}
        <span class="fase-tema">// ${esc(f.tema.toUpperCase())}</span>
        <h3>${esc(f.titulo)}</h3>
        <p class="fase-resumo">${esc(f.resumo)}</p>
        <dl class="ficha-hud"><dt>Local</dt><dd>${esc(f.local)}</dd><dt>Duração</dt><dd>${esc(f.duracao)}</dd><dt>Acesso</dt><dd>Meta Quest · navegador</dd></dl>
        <ul class="cobre">${f.cobre.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="fase-acoes">
          <a class="btn btn-prim" href="${f.url}" target="_blank" rel="noopener">Entrar na fase ${SETA}</a>
          <button class="btn btn-sec" data-abrir="${f.id}">Briefing completo</button>
          ${f.monitor ? `<a class="btn btn-mon" href="${f.url}/?monitor=1" target="_blank" rel="noopener" title="Abre com transmissão para a estação do instrutor">◉ Com monitoramento</a>` : ''}
        </div>
      </div>`;
    lista.append(c);
  });
  // miniaturas trocam a foto do cartão
  const trocaFoto = b => {
    const card = b.closest('.fase'), f = F.find(x => x.id === card.querySelector('[data-abrir]').dataset.abrir), k = +b.dataset.foto;
    const pr = card.querySelector('.principal');
    pr.srcset = fontes(f.id, k); pr.src = img(f.id, k);
    card.querySelectorAll('.minis button').forEach(x => x.classList.toggle('ativa', x === b));
  };
  lista.addEventListener('mouseover', e => { const b = e.target.closest('.minis button'); if (b) trocaFoto(b); });
  lista.addEventListener('click', e => {
    const b = e.target.closest('.minis button'); if (b) { e.stopPropagation(); trocaFoto(b); return; }
    const a = e.target.closest('[data-abrir]'); if (a) abrir(a.dataset.abrir);
  });
  // vídeo do cartão: no mouse (computador) ou quando aparece na tela (celular)
  const ligar = (fi, sim) => { const v = fi.querySelector('.previa'); if (reduzido) return; if (sim) { if (!v.src) v.src = v.dataset.src; v.play().then(() => fi.classList.add('tocando')).catch(() => { }); } else { fi.classList.remove('tocando'); v.pause(); } };
  if (matchMedia('(hover:hover)').matches) {
    lista.querySelectorAll('.fase-img').forEach(fi => {
      fi.addEventListener('mouseenter', () => ligar(fi, true));
      fi.addEventListener('mouseleave', () => ligar(fi, false));
      fi.querySelector('.minis').addEventListener('mouseenter', () => ligar(fi, false));
      fi.querySelector('.minis').addEventListener('mouseleave', () => ligar(fi, true));
    });
  } else if ('IntersectionObserver' in window) {
    const ov = new IntersectionObserver(es => es.forEach(x => ligar(x.target, x.intersectionRatio > .6)), { threshold: [0, .6, 1] });
    lista.querySelectorAll('.fase-img').forEach(fi => ov.observe(fi));
  }
  // inclinação 3D e brilho que seguem o mouse
  if (matchMedia('(hover:hover)').matches && !reduzido) {
    lista.querySelectorAll('.fase-img').forEach(fi => {
      fi.addEventListener('mousemove', e => {
        const r = fi.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        fi.style.transform = `perspective(1200px) rotateY(${(x - .5) * 5}deg) rotateX(${(.5 - y) * 5}deg) scale(1.01)`;
        fi.style.setProperty('--mx', x * 100 + '%'); fi.style.setProperty('--my', y * 100 + '%');
      });
      fi.addEventListener('mouseleave', () => fi.style.transform = '');
    });
  }
  lista.addEventListener('keydown', e => { const a = e.target.closest('.fase-img'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrir(a.dataset.abrir); } });

  // entrada suave dos cartões
  const obs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visivel'); obs.unobserve(x.target); } }), { threshold: .12 }) : null;
  lista.querySelectorAll('.fase').forEach((c, i) => { c.style.transitionDelay = (i % 2) * 90 + 'ms'; obs ? obs.observe(c) : c.classList.add('visivel'); });

  /* filtros */
  $('#filtros').addEventListener('click', e => {
    const b = e.target.closest('.filtro'); if (!b) return;
    document.querySelectorAll('.filtro').forEach(x => x.classList.toggle('ativo', x === b));
    lista.querySelectorAll('.fase').forEach(c => c.classList.toggle('oculta', b.dataset.f !== 'todas' && c.dataset.periodo !== b.dataset.f));
  });

  /* painel de detalhe */
  const painel = $('#painel');
  let fAtual = null, foto = 0, voltarFoco = null;
  const N_FOTOS = 5;
  function setFoto(i) {
    foto = (i + N_FOTOS) % N_FOTOS;
    const pf = $('#pFoto'); pf.sizes = '(max-width:820px) 100vw, 1080px'; pf.srcset = fontes(fAtual.id, foto); pf.src = img(fAtual.id, foto);
    $('#pMinis').querySelectorAll('button').forEach((b, k) => b.classList.toggle('ativa', k === foto));
  }
  const lis = arr => arr.map(x => `<li>${esc(x)}</li>`).join('');
  function abrir(id, semHistorico) {
    const f = F.find(x => x.id === id); if (!f) return;
    fAtual = f; voltarFoco = document.activeElement;
    $('#pFase').textContent = `Fase ${f.n} · ${f.tema}`;
    $('#pTitulo').textContent = f.titulo;
    $('#pFoto').alt = `${f.titulo}: cenário do treinamento`;
    $('#pFicha').innerHTML = `<li>${icone(f.periodo)} <b>${f.periodo}</b></li><li><b>Local</b> · ${esc(f.local)}</li><li><b>Duração</b> · ${esc(f.duracao)}</li><li><b>Quest</b> e computador</li>`;
    $('#pOcorrencia').textContent = f.ocorrencia;
    $('#pEntrar').href = f.url;
    $('#pMonitor').hidden = !f.monitor; if (f.monitor) $('#pMonitor').href = f.url + '/?monitor=1';
    $('#pTreina').innerHTML = lis(f.treina);
    $('#pVarBloco').hidden = !f.variacoes.length;
    $('#pVar').innerHTML = lis(f.variacoes);
    $('#pModos').innerHTML = lis(f.modos);
    $('#pBase').innerHTML = lis(f.base);
    $('#pSensivel').textContent = f.sensivel;
    $('#pMinis').innerHTML = Array.from({ length: N_FOTOS }, (_, k) => `<button aria-label="Foto ${k + 1}"><img src="${img(f.id, k, true)}" alt=""></button>`).join('');
    $('#pMinis').querySelectorAll('button').forEach((b, k) => b.onclick = () => setFoto(k));
    setFoto(0);
    painel.hidden = false; document.body.classList.add('travado');
    painel.querySelector('.painel-caixa').scrollTop = 0;
    painel.querySelector('.fechar').focus();
    if (!semHistorico) history.pushState({ fase: id }, '', '#' + id);
  }
  function fechar(semHistorico) {
    if (painel.hidden) return;
    painel.hidden = true; document.body.classList.remove('travado');
    if (!semHistorico) history.pushState({}, '', '#fases');
    voltarFoco?.focus?.();
  }
  painel.addEventListener('click', e => { if (e.target.closest('[data-fechar]')) fechar(); });
  $('#galEsq').onclick = () => setFoto(foto - 1);
  $('#galDir').onclick = () => setFoto(foto + 1);
  addEventListener('keydown', e => {
    if (painel.hidden) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'ArrowLeft') setFoto(foto - 1);
    if (e.key === 'ArrowRight') setFoto(foto + 1);
    if (e.key === 'Tab') { // foco preso no painel
      const fs = [...painel.querySelectorAll('button,a[href]')].filter(x => x.offsetParent);
      if (e.shiftKey && document.activeElement === fs[0]) { e.preventDefault(); fs.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === fs.at(-1)) { e.preventDefault(); fs[0].focus(); }
    }
  });
  // arrastar a foto no celular
  let x0 = null;
  $('#pFoto').addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  $('#pFoto').addEventListener('touchend', e => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) setFoto(foto + (d < 0 ? 1 : -1)); x0 = null; });

  $('#pCopiar').onclick = async () => {
    const b = $('#pCopiar');
    try { await navigator.clipboard.writeText(fAtual.url); b.textContent = 'Link copiado'; }
    catch { b.textContent = fAtual.url.replace('https://', ''); }
    setTimeout(() => b.textContent = 'Copiar link', 2200);
  };

  /* abertura: some quando a capa carregou (no máximo 2,2 s) */
  const capa = new Image(); capa.src = `video/${F[atual].id}-capa.webp`;
  const liberar = () => { if (!document.body.classList.contains('carregando')) return; document.body.classList.remove('carregando'); setTimeout(() => document.body.classList.add('pronto'), 250); };
  Promise.all([new Promise(r => setTimeout(r, 1150)), capa.decode ? capa.decode().catch(() => { }) : Promise.resolve()]).then(liberar);
  setTimeout(liberar, 2200);

  /* relógio do HUD */
  const hora = $('#hudHora');
  const tique = () => { const d = new Date(); hora.textContent = d.toLocaleTimeString('pt-BR') + ' · ' + d.toLocaleDateString('pt-BR'); };
  tique(); setInterval(tique, 1000);

  /* barra de progresso da rolagem */
  const prog = $('#progresso');
  const rolagem = () => { const m = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; };
  addEventListener('scroll', rolagem, { passive: true }); rolagem();

  /* faixa com os temas */
  const termos = ['Violência doméstica', 'Lei Seca', 'Uso da força', 'Mandado de busca', 'Ameaça em escola', 'ADPF 635', 'Cadeia de custódia', 'Entrada em domicílio', 'Etilômetro', 'Crise com reféns', 'Abordagem', 'Meta Quest'];
  $('#faixa').innerHTML = [...termos, ...termos].map(t => `<span>${esc(t)}</span>`).join('');

  /* revelação ao rolar e contadores */
  document.querySelectorAll('.secao-cab,.recurso,.passos li,.controles,.filtros').forEach(x => x.classList.add('surge'));
  const obs2 = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    x.target.classList.add('visivel'); obs2.unobserve(x.target);
    const n = x.target.querySelector('[data-conta]');
    if (n && !reduzido) { const fim = +n.dataset.conta, suf = n.dataset.suf || '', t0 = performance.now(); const passo = t => { const p = Math.min(1, (t - t0) / 1200), v = Math.round(fim * (1 - Math.pow(1 - p, 3))); n.textContent = v + suf; if (p < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); }
  }), { threshold: .15 }) : null;
  document.querySelectorAll('.surge').forEach((x, i) => { x.style.transitionDelay = (i % 4) * 80 + 'ms'; obs2 ? obs2.observe(x) : x.classList.add('visivel'); });

  // link direto para uma fase: portal/#ciep
  const peloEndereco = () => { const id = location.hash.slice(1); F.some(f => f.id === id) ? abrir(id, true) : fechar(true); };
  addEventListener('popstate', peloEndereco);
  if (F.some(f => '#' + f.id === location.hash)) peloEndereco();
})();
