// Roleta com os nomes. Quem sorteia é o banco; a roleta mostra o resultado,
// um nome por giro. Tudo é calculado pelo relógio do servidor, então todo mundo
// vê o mesmo giro no mesmo instante (quem chega atrasado pega de onde está).
window.Roleta = function (canvas, inscritos) {
  const VOLTA = Math.PI * 2;
  const NOITE = "#13002b", ROSA = "#ff0a8a", AZUL = "#00e5ff";
  const FATIAS = ["#220b47", "#321563"];
  const resto = (v) => ((v % VOLTA) + VOLTA) % VOLTA;
  const curto = (nome) => {
    const p = nome.split(" ");
    const n = p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0];
    return n.length > 18 ? n.slice(0, 17) + "…" : n;
  };

  const ganhadores = inscritos.filter((p) => p.ordem).sort((a, b) => a.ordem - b.ordem);

  // para cada giro: quem está na roda, de onde ela parte e onde para
  const giros = [];
  let naRoda = [...inscritos];
  let angulo = 0;
  for (const g of ganhadores) {
    const i = naRoda.indexOf(g);
    const fatia = VOLTA / naRoda.length;
    const alvo = -Math.PI / 2 - (i + 0.5) * fatia;       // ponteiro fica em cima
    const fim = angulo + VOLTA * 4 + resto(alvo - angulo);
    giros.push({ nomes: naRoda, inicio: angulo, fim, ganhador: g });
    angulo = resto(fim);
    naRoda = naRoda.filter((p) => p !== g);
  }

  // nomes: quem está na roda | rot: ângulo | parado: travou no nome
  function pintar(nomes, rot, parado, numero) {
    const lado = canvas.clientWidth || 320;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(lado * dpr)) canvas.width = canvas.height = Math.round(lado * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, lado, lado);
    const c = lado / 2, borda = c - 4, raio = c - 17, fatia = VOLTA / nomes.length;
    const letra = Math.max(9, Math.min(17, raio * fatia * 0.42));
    const noTopo = Math.floor(resto(-Math.PI / 2 - rot) / fatia) % nomes.length;
    const arco = (r, a = 0, b = VOLTA) => { ctx.beginPath(); ctx.arc(c, c, r, a, b); };

    // marcações do mostrador, que giram junto
    for (let i = 0; i < 72; i++) {
      const a = rot + (i * VOLTA) / 72, comprimento = i % 6 === 0 ? 9 : 4;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * borda, c + Math.sin(a) * borda);
      ctx.lineTo(c + Math.cos(a) * (borda - comprimento), c + Math.sin(a) * (borda - comprimento));
      ctx.lineWidth = i % 6 === 0 ? 2 : 1;
      ctx.strokeStyle = i % 6 === 0 ? AZUL : "rgba(0,229,255,.5)";
      ctx.stroke();
    }

    nomes.forEach((p, i) => {
      const a = rot + i * fatia, alvo = i === noTopo;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.arc(c, c, raio, a, a + fatia);
      ctx.closePath();
      ctx.fillStyle = alvo ? (parado ? AZUL : ROSA) : FATIAS[(i % 2) + 0];
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(0,229,255,.28)";
      ctx.stroke();
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a + fatia / 2);
      ctx.fillStyle = alvo && parado ? NOITE : "#ffffff";
      ctx.font = `${alvo ? 800 : 600} ${letra}px "Fira Sans", sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(curto(p.nome), raio - 7, 0, raio * 0.64);
      ctx.restore();
    });

    ctx.save();
    ctx.shadowColor = ROSA;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ROSA;
    arco(raio);
    ctx.stroke();
    ctx.restore();

    // miolo com o número do giro
    const miolo = raio * 0.27;
    ctx.fillStyle = NOITE;
    arco(miolo);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = AZUL;
    arco(miolo);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${miolo * 0.72}px "Fira Sans", sans-serif`;
    ctx.fillText(String(numero).padStart(2, "0"), c, c - miolo * 0.12);
    ctx.fillStyle = AZUL;
    ctx.font = `600 ${miolo * 0.27}px "Fira Sans", sans-serif`;
    ctx.fillText("de " + ganhadores.length, c, c + miolo * 0.46);

    // ponteiro
    ctx.save();
    ctx.shadowColor = parado ? AZUL : ROSA;
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(c - 13, 0);
    ctx.lineTo(c + 13, 0);
    ctx.lineTo(c, 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // decorrido: milissegundos desde o começo da roleta (negativo = ainda não começou)
  return function quadro(decorrido, duracaoGiro) {
    if (!giros.length) return { numero: 0, total: 0, parado: true, noPonteiro: "", revelados: [] };
    const t = Math.max(0, decorrido);
    const k = Math.min(giros.length - 1, Math.floor(t / duracaoGiro));
    const fracao = Math.min(1, t / duracaoGiro - k);
    const giro = giros[k];
    const p = Math.min(1, fracao / 0.7);                  // 70% girando, 30% mostrando quem saiu
    const rot = giro.inicio + (giro.fim - giro.inicio) * (1 - Math.pow(1 - p, 3));
    const parado = p >= 1;
    pintar(giro.nomes, rot, parado, k + 1);
    const indice = Math.floor(resto(-Math.PI / 2 - rot) / (VOLTA / giro.nomes.length)) % giro.nomes.length;
    return {
      numero: k + 1,
      total: giros.length,
      parado,
      noPonteiro: (parado ? giro.ganhador : giro.nomes[indice]).nome,
      revelados: ganhadores.slice(0, parado ? k + 1 : k).map((g) => g.nome)
    };
  };
};
