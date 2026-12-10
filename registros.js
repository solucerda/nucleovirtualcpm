/* =========================================================
   Registros recebidos · visão da coordenação (exemplos fictícios)
   Lê window.NV_REGISTROS (registros-exemplo.js). Nada é enviado.
   ========================================================= */
(function () {
  "use strict";
  const NV = window.NV;
  const { esc, svg, SITUACAO, dataBR } = NV;
  const $ = (s) => document.querySelector(s);
  const REG = window.NV_REGISTROS || [];
  const mesesComDados = NV.MESES.filter((m) => REG.some((r) => r.mes === m.k));
  let mes = mesesComDados.length ? mesesComDados[mesesComDados.length - 1].k : NV.MESES[0].k;
  let filtro = "", busca = "";

  const sit = (s) => { const x = SITUACAO[s]; return '<span class="sit ' + x.cls + '"><span class="ic" aria-hidden="true">' + x.ic + "</span>" + x.rot + "</span>"; };
  const acomp = (a) => a ? '<span class="acomp ' + ({ Novo: "novo", "Em análise": "analise", Respondido: "resp" }[a] || "") + '">' + esc(a) + "</span>" : "";
  const doMes = (k) => NV.CPMS.map((c) => REG.find((r) => r.cpm === c.u && r.mes === k) || { cpm: c.u, mes: k, situacao: "Pendente" });
  const anterior = (k) => { const i = NV.MESES.findIndex((m) => m.k === k); return i > 0 ? NV.MESES[i - 1].k : null; };

  function meses() {
    $("#meses").innerHTML = NV.MESES.map((m) => {
      const tem = mesesComDados.includes(m);
      return '<button type="button" data-mes="' + m.k + '" aria-pressed="' + (m.k === mes) + '"' + (tem ? "" : ' disabled title="Ainda não aconteceu"') + ">" + m.abbr + "</button>";
    }).join("");
  }
  $("#meses").addEventListener("click", (e) => { const b = e.target.closest("button[data-mes]"); if (!b || b.disabled) return; mes = b.dataset.mes; tudo(); grava(); });

  function tiles(regs) {
    const rec = regs.filter((r) => r.situacao !== "Pendente");
    const noPrazo = regs.filter((r) => r.situacao === "Enviado").length, atr = regs.filter((r) => r.situacao === "Atrasado").length;
    const pend = regs.length - rec.length;
    const part = rec.reduce((s, r) => s + NV.totalPart(r), 0), ativ = rec.reduce((s, r) => s + NV.totalAtiv(r), 0);
    const ret = rec.filter((r) => r.providencia && r.prioridade === "retorno").length, prov = rec.filter((r) => r.providencia).length;
    const notas = rec.filter((r) => r.nota).map((r) => r.nota);
    const media = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "—";
    $("#tiles").innerHTML =
      '<div class="tile"><p class="rot">Registros recebidos</p><p class="val">' + rec.length + " <small>de " + regs.length + '</small></p><p class="sub">' + noPrazo + " no prazo · " + atr + " com atraso</p></div>" +
      '<div class="tile t-alerta"><p class="rot">Não recebidos</p><p class="val">' + pend + '</p><p class="sub">' + (pend ? "cobrar das unidades" : "todos os CPMs enviaram") + "</p></div>" +
      '<div class="tile"><p class="rot">Atividades e participantes</p><p class="val">' + ativ + ' <small>atividades</small></p><p class="sub">' + part.toLocaleString("pt-BR") + " participantes somados</p></div>" +
      '<div class="tile t-marrom"><p class="rot">Providências pedidas</p><p class="val">' + prov + '</p><p class="sub">' + ret + " pedem retorno neste mês · nota média " + media + "</p></div>";
  }

  function atencao(regs) {
    const ant = anterior(mes), itens = [];
    regs.filter((r) => r.situacao === "Pendente").forEach((r) => {
      const antP = ant && (REG.find((x) => x.cpm === r.cpm && x.mes === ant) || {}).situacao === "Pendente";
      itens.push('<li class="a-bad">' + sit("Pendente") + '<div class="tx"><b>CPM ' + esc(r.cpm) + "</b><span>Registro de " + NV.mesDe(mes).nome + " não recebido" + (antP ? ". Também ficou pendente no mês anterior." : ".") + "</span></div><span></span></li>");
    });
    regs.filter((r) => r.situacao === "Atrasado").forEach((r) => {
      itens.push('<li class="a-warn">' + sit("Atrasado") + '<div class="tx"><b>CPM ' + esc(r.cpm) + "</b><span>Recebido em " + dataBR(r.recebido) + ", depois do prazo.</span></div>" + botao(r) + "</li>");
    });
    regs.filter((r) => r.providencia).sort((a, b) => (b.prioridade === "retorno") - (a.prioridade === "retorno")).forEach((r) => {
      itens.push('<li class="a-prov"><span class="selo' + (r.prioridade === "retorno" ? " vivo" : "") + '">' + esc(NV.PRIORIDADE[r.prioridade]) + '</span><div class="tx"><b>CPM ' + esc(r.cpm) + " " + acomp(r.acompanhamento) + "</b><span>" + esc(r.providencia) + "</span></div>" + botao(r) + "</li>");
    });
    $("#atencao").innerHTML = itens.join("") || '<li><span></span><div class="tx"><b>Nada pendente neste mês.</b></div><span></span></li>';
  }
  const botao = (r) => '<button type="button" class="btn-link" data-abre="' + esc(r.cpm) + '">Ver registro</button>';

  function chips(regs) {
    const c = (f, rot, n) => '<button type="button" class="chip" data-f="' + f + '" aria-pressed="' + (filtro === f) + '">' + rot + " · <b>" + n + "</b></button>";
    const conta = (s) => regs.filter((r) => r.situacao === s).length;
    $("#chips").innerHTML = c("", "Todos", regs.length) +
      Object.keys(SITUACAO).map((s) => c(s, '<span class="sit ' + SITUACAO[s].cls + '" style="padding:0;background:none"><span class="ic" aria-hidden="true">' + SITUACAO[s].ic + "</span></span>" + SITUACAO[s].rot, conta(s))).join("");
  }
  $("#chips").addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (!b) return; filtro = b.dataset.f; tudo(); });
  $("#busca").addEventListener("input", (e) => { busca = e.target.value.trim().toLowerCase(); lista(doMes(mes)); });

  function lista(regs) {
    const vis = regs.filter((r) => (!filtro || r.situacao === filtro) && (!busca || r.cpm.toLowerCase().includes(busca)));
    $("#lista").innerHTML = vis.map((r) => {
      const c = NV.CPMS.find((x) => x.u === r.cpm);
      const cab = '<div class="reg-cab"><div><h3>CPM ' + esc(r.cpm) + "</h3><small>" + esc(c.cidade) + "</small></div>" + sit(r.situacao) + "</div>";
      if (r.situacao === "Pendente") return '<li class="reg">' + cab + '<p class="sub" style="margin:0;color:var(--muted);font-size:14px">Registro ainda não recebido.</p></li>';
      const t = (r.temas || []).concat(r.outroTema ? ["Outro: " + r.outroTema] : []);
      return '<li class="reg">' + cab +
        '<div class="reg-num"><span>Recebido <b>' + dataBR(r.recebido) + "</b></span><span>" + (r.semAtividades ? "<b>Sem atividades</b>" : "<b>" + NV.totalAtiv(r) + "</b> ativ. · <b>" + NV.totalPart(r) + "</b> part.") + "</span></div>" +
        (t.length ? '<ul class="rs-chips">' + t.slice(0, 2).map((x) => "<li>" + esc(x) + "</li>").join("") + (t.length > 2 ? "<li>+" + (t.length - 2) + "</li>" : "") + "</ul>" : "") +
        '<div class="reg-pe">' + (r.providencia ? '<span class="marca-prov">Pediu providência</span>' : "<span></span>") + '<button type="button" class="btn-link" data-abre="' + esc(r.cpm) + '">Ver registro</button></div></li>';
    }).join("") || '<li class="vazio">Nenhum CPM para esse filtro.</li>';
  }

  /* ---------- detalhe: o formulário preenchido ---------- */
  const dlg = $("#det");
  let origem = null;
  function abre(cpm) {
    const r = REG.find((x) => x.cpm === cpm && x.mes === mes);
    if (!r || r.situacao === "Pendente") return;
    const m = NV.mesDe(mes);
    $("#det-tit").textContent = "CPM " + r.cpm + " · " + m.nome + " de " + m.k.slice(0, 4);
    $("#det-sub").textContent = "Registro mensal de exemplo (fictício)";
    $("#det-meta").innerHTML = sit(r.situacao) + "<span>Recebido em <b>" + dataBR(r.recebido) + "</b></span>" + (r.acompanhamento ? "<span>Providência: " + acomp(r.acompanhamento) + "</span>" : "");
    $("#det-resumo").innerHTML = NV.resumoHtml(r);
    origem = document.activeElement;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    $("#det-fechar").focus();
    grava(cpm);
  }
  function fecha() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  dlg.addEventListener("close", () => { grava(); if (origem && document.body.contains(origem)) origem.focus(); });
  $("#det-fechar").addEventListener("click", fecha);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) fecha(); });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-abre]"); if (b) abre(b.dataset.abre); });

  /* ---------- endereço: registros.html#mes=2027-06&cpm=Lobato ---------- */
  function grava(cpm) {
    const h = "#mes=" + mes + (cpm ? "&cpm=" + encodeURIComponent(cpm) : "");
    try { history.replaceState(null, "", h); } catch (e) {}
  }
  function leHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (p.get("mes") && mesesComDados.some((m) => m.k === p.get("mes"))) mes = p.get("mes");
    return p.get("cpm");
  }

  function tudo() { const regs = doMes(mes); meses(); tiles(regs); atencao(regs); chips(regs); lista(regs); }
  const cpmHash = leHash();
  tudo();
  if (cpmHash) abre(cpmHash);
})();
