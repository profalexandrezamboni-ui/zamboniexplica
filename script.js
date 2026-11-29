// ===== Configuração (venda contínua / carrinho sempre aberto) =====
const CONFIG = {
  CHECKOUT_URL: "https://pay.kiwify.com.br/kOr6u1x",
  CHECKOUT_ANNUAL_URL: "https://pay.kiwify.com.br/xlNLeB4",
};

const TRACKING_KEYS = ["src", "sck", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const TRACKING_STORAGE_KEY = "ze_attribution_v1";

function coletarParametrosOrigem(){
  const limpo = {};
  const validar = v => {
    if (typeof v !== "string") return "";
    const s = v.trim().slice(0, 120);
    return /^[A-Za-z0-9._-]+$/.test(s) ? s : "";
  };
  try {
    const qs = new URLSearchParams(window.location.search || "");
    TRACKING_KEYS.forEach(k => {
      const val = validar(qs.get(k));
      if (val) limpo[k] = val;
    });
    if (Object.keys(limpo).length > 0){
      try { window.sessionStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(limpo)); } catch (_){}
      return limpo;
    }
    try {
      const salvo = JSON.parse(window.sessionStorage.getItem(TRACKING_STORAGE_KEY) || "{}");
      if (salvo && typeof salvo === "object"){
        TRACKING_KEYS.forEach(k => {
          const val = validar(salvo[k]);
          if (val) limpo[k] = val;
        });
      }
    } catch (_){}
  } catch (_){}
  return limpo;
}

function montarUrlCheckout(baseUrl, params){
  if (!params || Object.keys(params).length === 0) return baseUrl;
  try {
    const u = new URL(baseUrl);
    Object.keys(params).forEach(k => {
      if (!u.searchParams.has(k)) u.searchParams.set(k, params[k]);
    });
    return u.toString();
  } catch (_){
    return baseUrl;
  }
}

function aplicarEstado(){
  const status = document.getElementById("status");
  const mainCtas = document.querySelectorAll(".btn.cta-main");
  const btnMensal = document.getElementById("btn-plan-mensal");
  const btnAnual = document.getElementById("btn-plan-anual");
  const label = (b, txt) => { b.innerHTML = txt + ' <span class="arr">→</span>'; };

  if (status){
    status.innerHTML = 'Meu primeiro projeto social de educação jurídica · <b>inscrições abertas</b> · acesso imediato + edição todo domingo às 8h';
  }
  mainCtas.forEach(b => {
    b.href = "#oferta";
    if (!b.closest(".dock")) label(b, '<span>Quero ser assinante fundador<span class="px"> — R$ 9,90/mês</span></span>');
    else label(b, "Assinar");
  });
  const trackingParams = coletarParametrosOrigem();
  if (btnMensal){
    btnMensal.href = montarUrlCheckout(CONFIG.CHECKOUT_URL, trackingParams);
    btnMensal.rel = "noopener";
    label(btnMensal, "Assinar Mensal — R$ 9,90/mês");
  }
  if (btnAnual){
    btnAnual.href = montarUrlCheckout(CONFIG.CHECKOUT_ANNUAL_URL, trackingParams);
    btnAnual.rel = "noopener";
    label(btnAnual, "Assinar Anual — R$ 99/ano");
  }
  document.querySelectorAll(".cta-note").forEach(n => {
    n.innerHTML = 'Inscrições abertas em modo contínuo com valor simbólico (<b>R$ 9,90/mês</b> ou <b>R$ 99/ano</b> com 2 meses grátis) + acesso imediato à Área do Assinante e edições todo domingo às 8h.';
  });
}

// ===== As seis perguntas (Degustação aberta nas 1-3 + Suspense editorial nas 4-6) =====
const PERGUNTAS = [
  [
    "Qual é a afirmação exata?",
    "Nas redes, o caso virou duas frases prontas: “o hotel matou a hóspede” e “ela sentou na janela, a culpa é dela”. Repare que nenhuma das duas responde à pergunta que importa. A meu ver, ela é mais precisa: se uma hóspede se senta no batente e uma peça da estrutura cede, o hotel responde, mesmo com o risco que ela assumiu?",
    "Amostra aberta · Pergunta 1 de 6",
    false
  ],
  [
    "O que sabemos e de qual fonte?",
    "Antes de opinar, a gente separa o que se sabe de onde veio cada informação. As câmeras mostram que ela se sentou no batente, apoiou as costas numa estrutura de alumínio e a peça cedeu. A polícia investiga a morte como acidental e apura se o hotel tem responsabilidade. E perceba: a perícia ainda não concluiu a causa.",
    "Fontes citadas na edição: Polícia Civil e SSP-MA, segundo g1 e Metrópoles.",
    false
  ],
  [
    "O que é fato, relato, inferência ou opinião?",
    "É aqui que a maioria das discussões se perde. Fato: a peça cedeu, e as câmeras mostram isso. Relato: o namorado disse que os dois tinham bebido. Inferência: “ela caiu porque bebeu” e, da mesma forma, “a janela era irregular”, enquanto a perícia não disser. Opinião qualificada: um engenheiro que analisou o vídeo, mas sem laudo.",
    "Amostra aberta · Pergunta 3 de 6",
    false
  ],
  [
    "Que outras explicações cabem nos dados?",
    "Na edição completa, examinamos as normas técnicas de engenharia (ABNT NBR 14718 para guarda-corpos vs. NBR 10821 para esquadrias) e a hipótese que quase todo mundo esquece nas redes quando dois fatores acontecem ao mesmo tempo.",
    "",
    true
  ],
  [
    "O que falta saber e poderia mudar a conclusão?",
    "Listamos os 5 pontos técnicos exatos que a perícia precisa responder — e mostramos por que um único detalhe sobre a função daquela peça de alumínio vira o resultado jurídico de ponta-cabeça.",
    "",
    true
  ],
  [
    "O que é responsável concluir agora?",
    "Cruzamos o art. 14 do Código de Defesa do Consumidor com os arts. 945 e 948 do Código Civil em um fluxograma visual passo a passo: quando o hotel fica isento, quando indeniza integralmente e como funciona a divisão proporcional.",
    "",
    true
  ],
];

function initPerguntas(){
  const btns = [...document.querySelectorAll(".qbtn")];
  const panel = document.getElementById("qpanel");
  if (!btns.length || !panel) return;
  const show = (i, focus) => {
    btns.forEach((b,j) => { b.setAttribute("aria-selected", j===i ? "true":"false"); b.tabIndex = j===i ? 0 : -1; });
    const [t, p, s, locked] = PERGUNTAS[i];
    const lockHtml = locked
      ? `<div class="locked-cta"><b>🔒 Desfecho completo exclusivo na Área do Assinante</b>Ao entrar como assinante fundador (R$ 9,90/mês), você lê e ouve imediatamente as 6 perguntas completas desta edição + o Dicionário de 20 Conceitos.<br><a href="#oferta">Ver oferta de fundador →</a></div>`
      : "";
    panel.innerHTML = `<div class="fade"><div class="kicker">Pergunta ${i+1} · no caso do hotel</div><h3>${t}</h3><p>${p}</p>${s ? `<div class="src">${s}</div>` : ""}${lockHtml}</div>`;
    if (focus) btns[i].focus();
  };
  btns.forEach((b,i) => {
    b.addEventListener("click", () => show(i));
    b.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight"){ e.preventDefault(); show((i+1)%btns.length, true); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft"){ e.preventDefault(); show((i-1+btns.length)%btns.length, true); }
    });
  });
  show(0);
}

// ===== Teste Rápido Interativo de 10 Segundos na Amostra =====
window.answerSampleQuiz = function(btn, isCorrect){
  const wrap = btn.closest(".sample-quiz");
  if (!wrap) return;
  wrap.querySelectorAll(".sq-btn").forEach(b => {
    b.classList.remove("correct", "wrong");
  });
  btn.classList.add(isCorrect ? "correct" : "wrong");
  const fb = wrap.querySelector(".sq-feedback");
  if (!fb) return;
  fb.classList.add("show");
  if (isCorrect){
    fb.innerHTML = `<b>✅ Na mosca! Você pensou como a lei pensa.</b> No Direito do Consumidor, o risco assumido pela vítima não apaga automaticamente um eventual defeito da estrutura — os dois fatores entram numa regra específica do Código Civil. <a href="#oferta">Desbloqueie a explicação completa + áudio na Área do Assinante →</a>`;
  } else {
    fb.innerHTML = `<b>🧐 Quase todo mundo responde isso nas redes — mas a lei olha diferente!</b> Nem o hotel responde no automático por tudo, nem o risco da hóspede anula sozinho uma eventual falha da estrutura. Há uma terceira chave no Código Civil que decide esse impasse. <a href="#oferta">Veja o desfecho completo na Área do Assinante →</a>`;
  }
};

// ===== FAQ com animação =====
function initFaq(){
  document.querySelectorAll(".faq details").forEach(d => {
    const s = d.querySelector("summary"), a = d.querySelector(".ans");
    s.addEventListener("click", e => {
      e.preventDefault();
      if (d.open){
        a.style.height = a.scrollHeight + "px";
        requestAnimationFrame(() => { a.style.height = "0px"; });
        a.addEventListener("transitionend", () => { d.open = false; a.style.height = ""; }, {once:true});
      } else {
        d.open = true;
        a.style.height = "0px";
        requestAnimationFrame(() => { a.style.height = a.scrollHeight + "px"; });
        a.addEventListener("transitionend", () => { a.style.height = ""; }, {once:true});
      }
    });
  });
}

// ===== Revelação ao rolar e barra fixa no celular =====
function initScroll(){
  const els = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting){
        const sib = [...e.target.parentElement.children].filter(c => c.classList.contains("rv"));
        e.target.style.transitionDelay = (Math.max(0, sib.indexOf(e.target)) * 70) + "ms";
        e.target.classList.add("in"); io.unobserve(e.target);
      }
    }), {threshold:.12, rootMargin:"0px 0px -40px 0px"});
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add("in"));

  const dock = document.getElementById("dock");
  const hero = document.querySelector(".hero"), oferta = document.getElementById("oferta");
  if (!dock || !hero || !oferta) return;
  const onScroll = () => {
    const pastHero = hero.getBoundingClientRect().bottom < 0;
    const r = oferta.getBoundingClientRect();
    const atOffer = r.top < innerHeight && r.bottom > 0;
    dock.classList.toggle("show", pastHero && !atOffer);
  };
  addEventListener("scroll", onScroll, {passive:true}); onScroll();
}

aplicarEstado(); initPerguntas(); initFaq(); initScroll();
