(() => {
  const tela = document.getElementById("tela");
  const aviso = document.getElementById("aviso");

  const sair = document.getElementById("sair");

  let token = guardado("token");
  let senha = guardado("senha");
  let dados = null;          // última resposta do servidor
  let desvio = 0;            // diferença entre o relógio do servidor e o do celular
  let telaAtual = "";
  let timer = null;
  let buscando = false;
  let pedidos = 0;           // numera os pedidos para ignorar resposta atrasada
  let aplicado = 0;
  let pegando = false;
  let modoEntrar = false;
  let festejou = false;
  let precarregou = false;
  let animacao = 0;
  let confirmando = null;    // livro que está na janela de confirmação
  let marcado = null;        // token que já teve o navegador anotado

  function guardado(k) { try { return localStorage.getItem("sorteio:" + k); } catch { return null; } }
  function guardar(k, v) {
    try { v == null ? localStorage.removeItem("sorteio:" + k) : localStorage.setItem("sorteio:" + k, v); } catch {}
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const agora = () => Date.now() + desvio;
  // código aleatório deste navegador: serve para avisar o organizador se ele for usado por dois nomes
  const navegador = guardado("aparelho") ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  guardar("aparelho", navegador);

  function marcarNavegador() {
    if (!token || marcado === token) return;
    marcado = token;
    const tracos = [Math.min(screen.width, screen.height), Math.max(screen.width, screen.height), devicePixelRatio,
      navigator.language, Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.hardwareConcurrency, navigator.deviceMemory, navigator.maxTouchPoints].join("|");
    rpc("marcar_aparelho", { p_token: token, p_aparelho: navegador, p_tracos: tracos })
      .catch(() => (marcado = null));   // tenta de novo na próxima atualização
  }

  // nome curto de quem pegou o livro, quando o banco já informou
  const donoDe = (id) => dados?.donos?.[id] || "Alguém";

  const livroPorId = (id) => window.LIVROS.find((l) => l.id === id) || { id, titulo: "Livro " + id };

  const dataHora = (ms) => new Date(ms).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const horaExata = (ms) => {
    const d = new Date(ms);
    return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR") + "," + String(d.getMilliseconds()).padStart(3, "0");
  };

  function avisar(texto) {
    aviso.textContent = texto;
    aviso.hidden = false;
    clearTimeout(aviso.t);
    aviso.t = setTimeout(() => (aviso.hidden = true), 4500);
  }

  // ---------------------------------------------------------- servidor
  function mostrarPorta(mensagem) {
    senha = null;
    guardar("senha", null);
    dados = null;
    modoEntrar = false;
    clearTimeout(timer);
    sair.hidden = true;
    telaAtual = "porta";
    cancelAnimationFrame(animacao);
    tela.className = "";
    tela.innerHTML = montar.porta();
    if (mensagem) {
      const erro = tela.querySelector("#erro");
      erro.textContent = mensagem;
      erro.hidden = false;
    }
    tela.querySelector("#form-porta").addEventListener("submit", abrirPorta);
  }

  async function abrirPorta(e) {
    e.preventDefault();
    const botao = e.target.querySelector(".botao");
    const erro = e.target.querySelector("#erro");
    const digitada = e.target.senha.value;
    botao.disabled = true;
    erro.hidden = true;
    try {
      const r = await rpc("porta", { p_senha: digitada });
      if (!r.ok) {
        erro.textContent = r.erro;
        erro.hidden = false;
      } else if (r.papel === "admin") {
        try { sessionStorage.setItem("sorteio:admin", digitada); } catch {}
        location.href = "admin.html";
      } else {
        senha = digitada;
        guardar("senha", senha);
        telaAtual = "";
        tela.innerHTML = '<p class="sobre-rosa">Carregando…</p>';
        buscando = false;
        await atualizar();
      }
    } catch {
      erro.textContent = "Sem conexão. Tente de novo.";
      erro.hidden = false;
    } finally {
      botao.disabled = false;
    }
  }

  async function atualizar() {
    if (!senha || buscando) return;
    buscando = true;
    clearTimeout(timer);
    try {
      const pedido = token;
      const comSenha = senha;
      const antes = Date.now();
      const numero = ++pedidos;
      const r = await rpc("estado", { p_senha: comSenha, p_token: pedido });
      if (comSenha !== senha) return;
      if (!r.ok) { mostrarPorta("A senha mudou. Digite de novo."); return; }
      if (pedido === token && numero > aplicado) {
        aplicado = numero;
        desvio = r.agora - (antes + Date.now()) / 2;
        dados = r;
        if (token && !r.eu) { token = null; guardar("token", null); }
        if (r.eu) marcarNavegador();
        sair.hidden = false;
        desenhar();
      }
    } catch {
      if (!dados) tela.innerHTML = '<p class="sobre-rosa">Sem conexão. Tentando de novo…</p>';
    } finally {
      buscando = false;
      agendar();
    }
  }

  function agendar() {
    clearTimeout(timer);
    if (!senha) return;
    let espera = 4000;
    if (dados) {
      if (telaAtual === "aguarde") espera = 2000;
      const alvo = !dados.sorteado ? dados.sorteio_em : !dados.aberto ? dados.abre_em : null;
      if (alvo) {
        const falta = alvo - agora();
        if (falta < 4000) espera = Math.max(250, falta + 30);
      }
      if (telaAtual === "livros") espera = 700;   // bloqueio ao vivo
    }
    timer = setTimeout(atualizar, espera);
  }

  // ---------------------------------------------------------- telas
  function qualTela() {
    const eu = dados.eu;
    if (dados.sorteado && agora() < dados.roleta_fim) return "roleta";
    if (!dados.sorteado) {
      if (eu) return "esperando";
      if (modoEntrar) return "entrar";
      if (dados.sorteio_em && agora() >= dados.sorteio_em) return "encerrado";
      if (!dados.insc_abre_em) return "aguarde";
      return agora() >= dados.insc_fecha_em ? "encerrado" : "inscricao";
    }
    if (!eu) return modoEntrar ? "entrar" : "encerrado";
    if (eu.escolha) return "ticket";
    if (!eu.sorteado) return "fora";
    return dados.aberto ? "livros" : "sorteado";
  }

  // mantém o celular aceso enquanto a pessoa espera ou escolhe (quando o navegador permite)
  let trava = null;
  async function manterAcesa() {
    const precisa = ["esperando", "roleta", "sorteado", "livros"].includes(telaAtual);
    try {
      if (precisa && !document.hidden && (!trava || trava.released)) trava = await navigator.wakeLock.request("screen");
      if (!precisa && trava) { await trava.release(); trava = null; }
    } catch {}
  }

  function desenhar() {
    const nova = qualTela();
    if (nova !== telaAtual) {
      telaAtual = nova;
      confirmando = null;
      tela.className = nova === "livros" ? "largo" : "";
      tela.innerHTML = montar[nova]();
      ligar();
      window.scrollTo(0, 0);
      cancelAnimationFrame(animacao);
      if (nova === "roleta") girarRoleta();
      manterAcesa();
    }
    atualizarPartes();
  }

  const relogio = (legenda) =>
    `<div class="relogio"><strong id="contagem">--:--</strong><span>${legenda}</span></div>`;
  const listaNomes = () => `<section class="lista"><h2 id="total"></h2><ul id="nomes"></ul></section>`;
  const capa = (l, comVerso) => l.foto
    ? `<img src="${esc(l.foto)}" alt="Capa do livro ${esc(l.titulo)}" referrerpolicy="no-referrer" data-livro="${l.id}">` +
      (comVerso && l.verso ? '<button type="button" class="virar" aria-pressed="false">Ver verso</button>' : "")
    : `<span class="provisoria" aria-hidden="true">${l.id}</span>`;

  function mostrarLado(img, verso) {
    const l = livroPorId(Number(img.dataset.livro));
    img.src = verso ? l.verso : l.foto;
    img.alt = (verso ? "Verso" : "Capa") + " do livro " + l.titulo;
  }

  function virar(botao) {
    const verso = botao.getAttribute("aria-pressed") !== "true";
    botao.setAttribute("aria-pressed", String(verso));
    botao.textContent = verso ? "Ver capa" : "Ver verso";
    mostrarLado(botao.parentElement.querySelector("img"), verso);
  }

  // as imagens vêm de lojas na internet: se uma falhar, entra a foto guardada aqui
  function imagemFalhou(e) {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.dataset.livro) return;
    const botao = img.parentElement.querySelector(".virar");
    if (botao && botao.getAttribute("aria-pressed") === "true") {
      botao.remove();
      mostrarLado(img, false);
      return;
    }
    const { reserva } = livroPorId(Number(img.dataset.livro));
    if (reserva && img.getAttribute("src") !== reserva) img.src = reserva;
  }

  const montar = {
    porta: () => `
      <h1>Sorteio de livros</h1>
      <form class="caixa" id="form-porta">
        <label for="senha">Digite a senha</label>
        <input id="senha" name="senha" type="password" autocomplete="off" autocapitalize="off" required>
        <p class="erro" id="erro" hidden></p>
        <button class="botao">Entrar</button>
      </form>`,

    aguarde: () => `
      <h1>${window.LIVROS.length} livros procurando dono</h1>
      <div class="caixa">
        <p><b>As inscrições ainda não abriram.</b></p>
        <p>Deixe esta tela aberta: o campo para colocar seu nome aparece sozinho quando liberar. Depois de liberado, você tem 10 horas.</p>
        <button type="button" class="link" id="ir-entrar">Já me inscrevi e tenho um código</button>
      </div>`,

    roleta: () => `
      <h1>Sorteio ao vivo</h1>
      <p class="sobre-rosa" id="giro"></p>
      <div class="roda"><canvas id="roda" role="img" aria-label="Roleta com os nomes"></canvas></div>
      <p class="destaque" id="no-ponteiro" aria-live="polite"></p>
      <section class="lista"><h2>Já saíram</h2><ul id="sairam"></ul></section>`,

    inscricao: () => `
      <h1>${window.LIVROS.length} livros procurando dono</h1>
      <ol class="regras">
        <li>Coloque seu nome na lista.</li>
        <li><span>No horário do sorteio, a roleta escolhe ${dados.vagas} pessoas ao vivo.</span></li>
        <li><span>Quem for sorteado escolhe um livro. Quem confirmar primeiro fica com ele.</span></li>
      </ol>
      <p class="sobre-rosa" id="quando"></p>
      <form class="caixa" id="form-nome">
        ${relogio("para as inscrições fecharem")}
        <label for="nome">Seu nome e sobrenome</label>
        <input id="nome" autocomplete="name" maxlength="60" required>
        <p class="erro" id="erro" hidden></p>
        <button class="botao">Colocar meu nome</button>
        <button type="button" class="link" id="ir-entrar">Já me inscrevi e tenho um código</button>
      </form>
      ${listaNomes()}`,

    entrar: () => `
      <h1>Voltar pra lista</h1>
      <form class="caixa" id="form-entrar">
        <label for="nome">Nome e sobrenome, como você colocou</label>
        <input id="nome" autocomplete="name" maxlength="60" required>
        <label for="cod">Seu código de 6 números</label>
        <input id="cod" inputmode="numeric" maxlength="6" required>
        <p class="erro" id="erro" hidden></p>
        <button class="botao">Entrar</button>
        <button type="button" class="link" id="voltar">Voltar</button>
      </form>`,

    esperando: () => `
      <h1>Seu nome está na lista</h1>
      <div class="caixa">
        <p><b>${esc(dados.eu.nome)}</b>, agora é esperar o sorteio.</p>
        <p id="quando"></p>
        <div id="bloco-relogio">${relogio("para o sorteio")}</div>
        <p>Deixe a tela aberta na hora do sorteio para ver a roleta girar.</p>
        <p>Guarde este código (tire um print). Ele serve para entrar se você abrir o link em outro navegador ou celular:</p>
        <p><span class="codigo">${esc(dados.eu.codigo)}</span></p>
      </div>
      ${listaNomes()}`,

    sorteado: () => `
      <h1>Você foi sorteado!</h1>
      <div class="caixa">
        <p>Fique nesta tela. Os livros aparecem sozinhos, para todos os sorteados no mesmo instante.</p>
        ${relogio("para liberar os livros")}
        <p>Quando aparecer, toque em <b>Eu quero este livro</b> e confirme. Quem confirmar primeiro fica com ele. É um livro só, e a escolha não muda no site.</p>
      </div>
      ${listaNomes()}`,

    fora: () => `
      <h1>Dessa vez não deu</h1>
      <div class="caixa">
        <p><b>${esc(dados.eu.nome)}</b>, seu nome não saiu no sorteio, então a escolha dos livros fica fechada para você.</p>
        <p>Obrigado por participar.</p>
      </div>
      ${listaNomes()}`,

    encerrado: () => `
      <h1>Inscrições encerradas</h1>
      <div class="caixa">
        <p>O prazo acabou, não dá mais para colocar nomes.</p>
        <p>Seu nome está na lista? Entre com o seu código.</p>
        <button type="button" class="botao" id="ir-entrar">Já me inscrevi e tenho um código</button>
      </div>
      ${listaNomes()}`,

    livros: () => {
      const ordem = embaralhar(window.LIVROS);
      return `
        <div class="topo" id="restam"></div>
        <h2>Escolha um só. Toque e confirme.</h2>
        <div class="livros">${ordem.map((l) => `
          <article class="livro" data-id="${l.id}">
            <div class="capa">${capa(l, true)}</div>
            <div class="selo" hidden>Já foi</div>
            <div class="texto">
              <h3>${esc(l.titulo)}</h3>
              ${l.autor ? `<p class="autor">${esc(l.autor)}</p>` : ""}
              <p>${esc(l.resumo)}</p>
              <p class="ajuda"><b>Como pode te ajudar</b>${esc(l.ajuda)}</p>
              <button type="button" class="botao quero">Eu quero este livro</button>
            </div>
          </article>`).join("")}
        </div>`;
    },

    ticket: () => {
      const { escolha, nome } = dados.eu;
      const l = livroPorId(escolha.livro);
      const codigo = `L${String(l.id).padStart(2, "0")}-${escolha.ticket}`;
      const msg = `Oi! Sou ${nome} e peguei o livro "${l.titulo}" no sorteio. Confirmei primeiro, em ${horaExata(escolha.em)}. Ticket ${codigo}.`;
      return `
        <h1>Esse livro é seu</h1>
        <div class="ticket">
          <div class="faixa">Livro garantido</div>
          <div class="parte">
            <div class="capa mini">${capa(l)}</div>
            <h2>${esc(l.titulo)}</h2>
            <p>Você confirmou primeiro.</p>
          </div>
          <div class="picote"></div>
          <div class="parte">
            <dl>
              <dt>Nome</dt><dd>${esc(nome)}</dd>
              <dt>Pego em</dt><dd>${horaExata(escolha.em)}</dd>
              <dt>Ticket</dt><dd>${codigo}</dd>
            </dl>
          </div>
        </div>
        ${dados.whatsapp ? `<a class="botao" href="https://wa.me/${esc(dados.whatsapp)}?text=${encodeURIComponent(msg)}">Enviar no WhatsApp</a>` : ""}
        <p class="sobre-rosa" style="margin-top:18px;text-align:center">Tire um print também. A entrega é no dia seguinte.</p>`;
    }
  };

  // Ordem sorteada para cada pessoa, para nenhum livro ter lugar privilegiado
  function embaralhar(lista) {
    const a = [...lista];
    const n = new Uint32Array(1);
    for (let i = a.length - 1; i > 0; i--) {
      crypto.getRandomValues(n);
      const j = n[0] % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Partes que mudam sem redesenhar a tela (não atrapalha quem está digitando ou rolando)
  function atualizarPartes() {
    const total = document.getElementById("total");
    if (total) {
      const n = dados.inscritos.length;
      total.textContent = n === 0 ? "Ninguém na lista ainda" : n === 1 ? "1 pessoa na lista" : `${n} pessoas na lista`;
      document.getElementById("nomes").innerHTML = dados.inscritos.map((p) =>
        `<li class="${p.sorteado ? "ganhou" : ""} ${dados.eu && p.nome === dados.eu.nome ? "eu" : ""}">${esc(p.nome)}${p.sorteado ? " ★" : ""}</li>`).join("");
    }
    const quando = document.getElementById("quando");
    if (quando) {
      quando.textContent = dados.sorteio_em ? `Sorteio: ${dataHora(dados.sorteio_em)}.` : "O horário do sorteio ainda vai ser marcado.";
    }
    const bloco = document.getElementById("bloco-relogio");
    if (bloco) bloco.hidden = !dados.sorteio_em;

    if (telaAtual === "livros") {
      const pegos = new Set(dados.pegos || []);
      document.querySelectorAll(".livro").forEach((el) => {
        const foi = pegos.has(Number(el.dataset.id));
        el.classList.toggle("pego", foi);
        el.querySelector(".selo").hidden = !foi;
        const b = el.querySelector(".quero");
        b.disabled = foi || pegando;
        if (!pegando) b.textContent = foi ? `${donoDe(Number(el.dataset.id))} pegou primeiro` : "Eu quero este livro";
      });
      if (confirmando && pegos.has(confirmando)) {
        avisar(`${donoDe(confirmando)} confirmou esse livro primeiro. Escolha outro.`);
        fecharConfirmacao();
      }
      const livres = window.LIVROS.length - pegos.size;
      document.getElementById("restam").textContent = `${livres} de ${window.LIVROS.length} livros ainda disponíveis`;
      if (!festejou) { festejou = true; confete(); }
    }
    if (telaAtual === "sorteado") {
      if (!festejou) { festejou = true; confete(); }
      if (!precarregou) {       // baixa as capas antes, para aparecerem na hora
        precarregou = true;
        window.LIVROS.forEach((l) => {
          if (!l.foto) return;
          const i = new Image();
          i.referrerPolicy = "no-referrer";
          i.src = l.foto;
        });
      }
    }
    contar();
  }

  // roda a animação quadro a quadro até a roleta terminar
  function girarRoleta() {
    const quadro = window.Roleta(document.getElementById("roda"), dados.inscritos);
    let saiu = -1;
    const passo = () => {
      if (telaAtual !== "roleta") return;
      const decorrido = agora() - dados.roleta_inicio;
      if (agora() >= dados.roleta_fim) { desenhar(); return; }
      const q = quadro(decorrido, dados.giro_ms);
      const meu = dados.eu && dados.eu.nome;
      document.getElementById("giro").textContent = decorrido < 0
        ? `A roleta começa em ${Math.ceil(-decorrido / 1000)}…`
        : `Giro ${q.numero} de ${q.total}`;
      const destaque = document.getElementById("no-ponteiro");
      destaque.textContent = decorrido < 0 ? "" : q.noPonteiro;
      destaque.classList.toggle("saiu", decorrido >= 0 && q.parado);
      if (decorrido >= 0 && q.revelados.length !== saiu) {
        saiu = q.revelados.length;
        document.getElementById("sairam").innerHTML = q.revelados.map((n, i) =>
          `<li value="${i + 1}" class="ganhou ${n === meu ? "eu" : ""}">${esc(n)}</li>`).reverse().join("");
        if (meu && q.revelados[q.revelados.length - 1] === meu) { avisar("Saiu o seu nome!"); confete(); }
      }
      animacao = requestAnimationFrame(passo);
    };
    passo();
  }

  function contar() {
    if (telaAtual === "inscricao" && dados && agora() >= dados.insc_fecha_em) { desenhar(); return; }
    const el = document.getElementById("contagem");
    if (!el || !dados) return;
    const alvo = telaAtual === "inscricao" ? dados.insc_fecha_em
      : dados.sorteado ? dados.abre_em : dados.sorteio_em;
    if (!alvo) return;
    const s = Math.max(0, Math.ceil((alvo - agora()) / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    const dois = (v) => String(v).padStart(2, "0");
    el.textContent = (h ? dois(h) + ":" : "") + dois(m) + ":" + dois(s % 60);
  }

  function confete() {
    const cores = ["#00e5ff", "#ffffff", "#ff0a8a"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i");
      c.className = "confete";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cores[i % cores.length];
      c.style.animationDelay = Math.random() * 0.8 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3600);
    }
  }

  // ---------------------------------------------------------- ações
  async function enviar(form, funcao, args) {
    const botao = form.querySelector(".botao");
    const erro = form.querySelector("#erro");
    botao.disabled = true;
    erro.hidden = true;
    try {
      const r = await rpc(funcao, { p_senha: senha, ...args });
      if (!r.ok) { erro.textContent = r.erro; erro.hidden = false; return; }
      token = r.token;
      guardar("token", token);
      modoEntrar = false;
      buscando = false;
      await atualizar();
    } catch {
      erro.textContent = "Sem conexão. Tente de novo.";
      erro.hidden = false;
    } finally {
      botao.disabled = false;
    }
  }

  // janela "tem certeza?": nada é registrado antes do "Sim"
  function pedirConfirmacao(id, botaoDoCartao) {
    if (pegando || confirmando) return;
    const l = livroPorId(id);
    confirmando = id;
    tela.insertAdjacentHTML("beforeend", `
      <div class="janela" id="janela">
        <div class="caixa" role="dialog" aria-modal="true" aria-labelledby="pergunta">
          <div class="capa mini">${capa(l)}</div>
          <h2 id="pergunta">Quer mesmo este livro?</h2>
          <p><b>${esc(l.titulo)}</b></p>
          <p>Você só pode escolher um, e a escolha não muda no site. Ele só é seu depois do "Sim".</p>
          <button type="button" class="botao" id="sim" disabled>Sim, quero este</button>
          <button type="button" class="botao contorno" id="nao">Não, voltar</button>
        </div>
      </div>`);
    const janela = document.getElementById("janela");
    const sim = janela.querySelector("#sim");
    janela.addEventListener("click", (e) => { if (e.target === janela || e.target.id === "nao") fecharConfirmacao(); });
    sim.addEventListener("click", () => { fecharConfirmacao(); pegar(id, botaoDoCartao); });
    setTimeout(() => (sim.disabled = false), 400);   // evita confirmar com um toque duplo
    janela.querySelector("#nao").focus({ preventScroll: true });
  }

  function fecharConfirmacao() {
    confirmando = null;
    document.getElementById("janela")?.remove();
  }

  async function pegar(id, botao) {
    if (pegando) return;
    pegando = true;
    let perdeu = false;
    document.querySelectorAll(".quero").forEach((b) => (b.disabled = true));
    botao.textContent = "Registrando…";
    try {
      const r = await rpc("pegar_livro", { p_token: token, p_livro: id, p_confirmado: true });
      if (!r.ok) {
        perdeu = r.motivo === "pego";
        if (perdeu) dados.pegos = [...(dados.pegos || []), id];
        else avisar(r.erro);
      }
    } catch {
      avisar("Sem conexão. Toque de novo.");
    }
    pegando = false;
    buscando = false;
    atualizarPartes();
    await atualizar();   // traz o nome de quem confirmou antes
    if (perdeu) avisar(`${donoDe(id)} confirmou esse livro primeiro. Escolha outro.`);
  }

  function trocarModo(entrar) {
    modoEntrar = entrar;
    desenhar();
  }

  function ligar() {
    document.getElementById("form-nome")?.addEventListener("submit", (e) => {
      e.preventDefault();
      enviar(e.target, "inscrever", { p_nome: e.target.nome.value });
    });
    document.getElementById("form-entrar")?.addEventListener("submit", (e) => {
      e.preventDefault();
      enviar(e.target, "entrar", { p_nome: e.target.nome.value, p_codigo: e.target.cod.value });
    });
    document.getElementById("ir-entrar")?.addEventListener("click", () => trocarModo(true));
    document.getElementById("voltar")?.addEventListener("click", () => trocarModo(false));
    tela.querySelectorAll(".virar").forEach((b) => b.addEventListener("click", () => virar(b)));
    tela.querySelectorAll(".quero").forEach((b) =>
      b.addEventListener("click", () => pedirConfirmacao(Number(b.closest(".livro").dataset.id), b)));
  }

  if (!window.CONFIG.supabaseUrl || !window.CONFIG.supabaseKey) {
    tela.innerHTML = '<h1>Quase pronto</h1><div class="caixa"><p>Falta ligar o banco de dados: preencha o arquivo <b>config.js</b>.</p></div>';
    return;
  }
  tela.addEventListener("error", imagemFalhou, true);   // erro de imagem não sobe, por isso a captura
  setInterval(contar, 250);
  // relógio oficial: o mesmo do servidor que carimba os cliques
  const oficial = document.querySelector("#oficial strong");
  setInterval(() => {
    if (!dados) return;
    const d = new Date(agora());
    oficial.textContent = d.toLocaleTimeString("pt-BR") + "," + String(d.getMilliseconds()).padStart(3, "0");
  }, 53);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { atualizar(); manterAcesa(); } });
  sair.addEventListener("click", () => mostrarPorta());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && confirmando) fecharConfirmacao(); });
  senha ? atualizar() : mostrarPorta();
})();
