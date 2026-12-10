/* =========================================================
   Registro mensal (Apêndice 02) · formulário de demonstração
   Nada é enviado nem gravado: ao concluir, só mostra o resumo.
   ========================================================= */
(function () {
  "use strict";
  const NV = window.NV;
  const { esc, svg } = NV;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  const PASSOS = ["Unidade e mês", "Atividades e participação", "Temas, dificuldades e necessidades", "Encaminhamentos e sugestões", "Avaliação (opcional)", "Revisão"];
  const N_MODULOS = 5;
  let atual = 0, maxVisto = 0;

  /* ---------- montar campos a partir das listas comuns ---------- */
  $$("[data-ico]").forEach((el) => { el.innerHTML = svg(el.dataset.ico); });
  $("#cpm").insertAdjacentHTML("beforeend", NV.CPMS.map((c) => '<option value="' + esc(c.u) + '">CPM ' + esc(c.u) + (c.cidade !== c.u ? " (" + esc(c.cidade) + ")" : "") + "</option>").join(""));
  $("#mes").insertAdjacentHTML("beforeend", NV.MESES.map((m) => '<option value="' + m.k + '">' + m.nome[0].toUpperCase() + m.nome.slice(1) + " de " + m.k.slice(0, 4) + "</option>").join(""));
  $("#ativ").innerHTML = NV.ATIVIDADES.map((a) =>
    '<div class="ativ-l" role="group" aria-labelledby="an-' + a.k + '"><div class="nome"><b id="an-' + a.k + '">' + esc(a.t) + "</b><small>" + esc(a.d) + "</small></div>" +
    '<div><label for="q-' + a.k + '">Quantidade</label><input type="number" id="q-' + a.k + '" min="0" max="99" inputmode="numeric" placeholder="0" aria-describedby="p-' + a.k + '-erro"></div>' +
    '<div><label for="p-' + a.k + '">Participantes</label><input type="number" id="p-' + a.k + '" min="0" max="5000" inputmode="numeric" placeholder="0" aria-describedby="p-' + a.k + '-erro"></div>' +
    '<span class="erro-campo" id="p-' + a.k + '-erro"></span></div>').join("");
  $("#temas").innerHTML = NV.TEMAS.map((t, i) => '<label class="marca"><input type="checkbox" name="tema" value="' + esc(t) + '" id="tm-' + i + '"><span>' + esc(t) + "</span></label>").join("");
  $("#notas").innerHTML = [1, 2, 3, 4, 5].map((n) => '<label><input type="radio" name="nota" value="' + n + '"><span>' + n + "<small>" + NV.NOTAS[n] + "</small></span></label>").join("");

  // aviso de identificação logo abaixo de cada texto livre
  $$(".livre").forEach((el) => {
    const box = document.createElement("div");
    box.className = "ident"; box.id = "id-" + el.id; box.hidden = true; box.setAttribute("aria-live", "polite");
    (el.parentElement.querySelector(".erro-campo") || el).insertAdjacentElement("afterend", box);
    el.addEventListener("input", () => checaIdent(el));
  });
  function checaIdent(el) {
    const box = $("#id-" + el.id), ach = NV.verificaIdent(el.value);
    if (!ach.length) { box.hidden = true; box.innerHTML = ""; box.dataset.ok = ""; return; }
    const marcado = box.dataset.ok === el.value;
    box.hidden = false;
    box.innerHTML = '<div class="aviso alerta">' + svg("cadeado") + "<div><p><strong>Atenção:</strong> o texto tem " + esc(ach.join(", ")) +
      ". Reescreva de forma geral, sem identificar ninguém.</p>" +
      '<label class="linha-ck"><input type="checkbox" ' + (marcado ? "checked" : "") + "> <span>Revisei: não identifica ninguém</span></label></div></div>";
    box.querySelector("input").addEventListener("change", (e) => { box.dataset.ok = e.target.checked ? el.value : ""; });
  }

  // contadores de caracteres
  $$(".contador").forEach((c) => {
    const el = $("#" + c.dataset.de), atu = () => { c.textContent = el.value.length + " de " + el.maxLength; };
    el.addEventListener("input", atu); atu();
  });

  /* ---------- comportamento dos campos ---------- */
  $("#mes").addEventListener("change", mostraTema);
  function mostraTema() {
    const m = NV.mesDe($("#mes").value), box = $("#tema-mes");
    box.hidden = !m;
    if (m) box.innerHTML = svg("calendario") + "<p><strong>Tema do calendário em " + esc(m.nome) + ":</strong> " + esc(m.tema) + " (Apêndice 01)</p>";
  }
  function totais() {
    let a = 0, p = 0;
    NV.ATIVIDADES.forEach((x) => { const q = +$("#q-" + x.k).value || 0; a += q; if (q) p += +$("#p-" + x.k).value || 0; });
    $("#tot-a").textContent = a; $("#tot-p").textContent = p;
  }
  $("#ativ").addEventListener("input", totais);
  $("#sem-ativ").addEventListener("change", (e) => {
    const sem = e.target.checked;
    $("#motivo-box").hidden = !sem;
    $$("#ativ input").forEach((i) => { i.disabled = sem; if (sem) i.value = ""; });
    totais();
  });
  $("#tema-outro-ck").addEventListener("change", (e) => { $("#tema-outro-box").hidden = !e.target.checked; if (e.target.checked) $("#tema-outro").focus(); });
  $("#sem-tema").addEventListener("change", (e) => {
    if (e.target.checked) { $$('input[name="tema"]').forEach((c) => { c.checked = false; }); $("#tema-outro-ck").checked = false; $("#tema-outro-box").hidden = true; }
  });
  $("#temas").addEventListener("change", () => { if ($$('input[name="tema"]:checked').length) $("#sem-tema").checked = false; });
  $$('input[name="temprov"]').forEach((r) => r.addEventListener("change", () => { $("#prov-box").hidden = valRadio("temprov") !== "sim"; }));
  $("#limpa-nota").addEventListener("click", () => { $$('input[name="nota"]').forEach((r) => { r.checked = false; }); });
  const valRadio = (n) => { const r = $('input[name="' + n + '"]:checked'); return r ? r.value : ""; };

  /* ---------- trilha de módulos ---------- */
  function trilha() {
    $("#passos").innerHTML = PASSOS.map((t, i) => {
      const cls = i === atual ? "atual" : i < maxVisto || i < atual ? "feito" : "";
      return '<li><button type="button" class="' + cls + '" data-ir="' + i + '"' + (i > maxVisto ? " disabled" : "") + (i === atual ? ' aria-current="step"' : "") +
        '><span class="barra" aria-hidden="true"></span><span class="rot">' + esc(t) + '</span><span class="sr">' + (i < N_MODULOS ? "Módulo " + (i + 1) + ": " : "") + esc(t) + (i === atual ? " (atual)" : "") + "</span></button></li>";
    }).join("");
    $("#rotulo-passo").textContent = atual < N_MODULOS ? "Módulo " + (atual + 1) + " de " + N_MODULOS + " · " + PASSOS[atual] : "Revisão final";
  }
  $("#passos").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-ir]"); if (!b || b.disabled) return;
    const n = +b.dataset.ir;
    if (n > atual && !valida(atual)) return;
    vai(n);
  });

  function vai(n, semFoco) {
    atual = n; maxVisto = Math.max(maxVisto, n);
    $$(".etapa").forEach((f) => { f.hidden = +f.dataset.passo !== n; });
    $("#voltar").disabled = n === 0;
    $("#proximo").hidden = n === PASSOS.length - 1;
    $("#concluir").hidden = n !== PASSOS.length - 1;
    $("#proximo").textContent = n === N_MODULOS - 1 ? (temAvaliacao() ? "Revisar" : "Pular e revisar") : "Próximo";
    if (n === PASSOS.length - 1) $("#revisao").innerHTML = NV.resumoHtml(coleta(), { editar: true });
    limpaErros();
    trilha();
    if (!semFoco) {
      const leg = $('.etapa[data-passo="' + n + '"] legend');
      $("#passos").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      leg.setAttribute("tabindex", "-1"); leg.focus({ preventScroll: true });
    }
  }
  const temAvaliacao = () => !!valRadio("nota") || !!$("#comentario").value.trim();
  $("#notas").addEventListener("change", () => { $("#proximo").textContent = "Revisar"; });
  $("#comentario").addEventListener("input", () => { if (atual === 4) $("#proximo").textContent = temAvaliacao() ? "Revisar" : "Pular e revisar"; });
  $("#revisao").addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) vai(+b.dataset.ir); });
  $("#proximo").addEventListener("click", () => { if (valida(atual)) vai(atual + 1); });
  $("#voltar").addEventListener("click", () => { if (atual > 0) vai(atual - 1); });

  /* ---------- validação simples ---------- */
  let erros = [];
  function erro(id, msg, alvo) { erros.push({ id: alvo || id, msg }); const s = $("#" + id + "-erro"); if (s) s.textContent = msg; const el = $("#" + (alvo || id)); if (el) el.setAttribute("aria-invalid", "true"); }
  function limpaErros() { erros = []; $$(".erro-campo").forEach((s) => { s.textContent = ""; }); $$("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid")); $("#resumo-erros").hidden = true; }
  function identPendente(ids) {
    ids.forEach((id) => {
      const el = $("#" + id); if (!el || !el.value) return;
      checaIdent(el);
      const box = $("#id-" + id);
      if (!box.hidden && box.dataset.ok !== el.value) erro(id, "Reescreva sem identificar ninguém ou confirme a revisão.");
    });
  }
  function valida(n) {
    limpaErros();
    if (n === 0) {
      if (!$("#cpm").value) erro("cpm", "Escolha a unidade.");
      if (!$("#mes").value) erro("mes", "Escolha o mês de referência.");
    }
    if (n === 1) {
      const sem = $("#sem-ativ").checked;
      if (sem) { if (!$("#motivo-sem").value) erro("motivo-sem", "Informe o motivo."); }
      else {
        let algum = false;
        NV.ATIVIDADES.forEach((a) => {
          const q = $("#q-" + a.k).value, p = $("#p-" + a.k).value;
          if (q !== "" && (+q < 0 || +q > 99 || !Number.isInteger(+q))) return erro("p-" + a.k, a.t + ": quantidade deve ser um número inteiro de 0 a 99.", "q-" + a.k);
          if (+q > 0) {
            algum = true;
            if (p === "" || +p < 1) erro("p-" + a.k, a.t + ": informe quantos participaram.", "p-" + a.k);
            else if (!Number.isInteger(+p) || +p > 5000) erro("p-" + a.k, a.t + ": participantes deve ser um número inteiro até 5000.", "p-" + a.k);
          }
        });
        if (!algum && !erros.length) erro("ativ", "Informe ao menos uma atividade ou marque \"Não houve atividades neste mês\".", "q-reunioes");
      }
      const ne = $("#no-encontro").value;
      if (ne === "") erro("no-encontro", "Informe o número (use 0 se ninguém participou).");
      else if (!Number.isInteger(+ne) || +ne < 0 || +ne > 50) erro("no-encontro", "Use um número inteiro de 0 a 50.");
    }
    if (n === 2) {
      const marcados = $$('input[name="tema"]:checked').length + ($("#tema-outro-ck").checked ? 1 : 0);
      if (!marcados && !$("#sem-tema").checked) erro("temas", "Marque ao menos um tema ou \"Nenhum tema a destacar\".", "tm-0");
      if ($("#tema-outro-ck").checked && !$("#tema-outro").value.trim()) erro("tema-outro", "Escreva qual é o outro tema.");
      identPendente(["tema-outro", "dificuldades", "necessidades"]);
    }
    if (n === 3) {
      const tp = valRadio("temprov");
      if (!tp) erro("temprov", "Responda se há providência a pedir.", "temprov-x");
      if (tp === "sim") {
        if (!$("#providencia").value.trim()) erro("providencia", "Descreva a providência em poucas palavras.");
        if (!valRadio("prioridade")) erro("prioridade", "Escolha o prazo.", "prioridade-x");
      }
      identPendente(["providencia", "sugestoes"]);
    }
    if (n === 4) identPendente(["comentario"]);
    if (n === 5 && !$("#confirma").checked) erro("confirma", "Marque a confirmação para concluir.");
    if (erros.length) {
      const box = $("#resumo-erros");
      box.innerHTML = svg("cadeado") + "<div><p><strong>Falta corrigir " + (erros.length === 1 ? "1 item" : erros.length + " itens") + ":</strong></p><ul>" +
        erros.map((e) => '<li><a href="#' + e.id + '" data-foco="' + e.id + '">' + esc(e.msg) + "</a></li>").join("") + "</ul></div>";
      box.hidden = false; box.focus();
      return false;
    }
    return true;
  }
  $("#resumo-erros").addEventListener("click", (e) => {
    const a = e.target.closest("[data-foco]"); if (!a) return;
    e.preventDefault();
    const id = a.dataset.foco;
    const el = $("#" + id) || $('input[name="' + id.replace(/-x$/, "") + '"]');
    if (el) el.focus();
  });

  /* ---------- coleta e preenchimento ---------- */
  function coleta() {
    const r = { cpm: $("#cpm").value, mes: $("#mes").value };
    r.semAtividades = $("#sem-ativ").checked;
    r.motivoSem = r.semAtividades ? $("#motivo-sem").value : "";
    r.atividades = {};
    NV.ATIVIDADES.forEach((a) => { const q = +$("#q-" + a.k).value || 0; r.atividades[a.k] = [q, q ? +$("#p-" + a.k).value || 0 : 0]; });
    r.noEncontro = $("#no-encontro").value === "" ? null : +$("#no-encontro").value;
    r.temas = $$('input[name="tema"]:checked').map((c) => c.value);
    r.outroTema = $("#tema-outro-ck").checked ? $("#tema-outro").value.trim() : "";
    r.dificuldades = $("#dificuldades").value.trim();
    r.necessidades = $("#necessidades").value.trim();
    r.providencia = valRadio("temprov") === "sim" ? $("#providencia").value.trim() : "";
    r.prioridade = r.providencia ? valRadio("prioridade") : "";
    r.sugestoes = $("#sugestoes").value.trim();
    r.nota = +valRadio("nota") || null;
    r.comentario = $("#comentario").value.trim();
    return r;
  }
  function preenche(r) {
    $("#form").reset();
    $("#cpm").value = r.cpm; $("#mes").value = r.mes; mostraTema();
    $("#sem-ativ").checked = !!r.semAtividades; $("#sem-ativ").dispatchEvent(new Event("change"));
    $("#motivo-sem").value = r.motivoSem || "";
    NV.ATIVIDADES.forEach((a) => { const v = (r.atividades || {})[a.k] || [0, 0]; $("#q-" + a.k).value = v[0] || ""; $("#p-" + a.k).value = v[0] ? v[1] : ""; });
    totais();
    $("#no-encontro").value = r.noEncontro == null ? "" : r.noEncontro;
    $$('input[name="tema"]').forEach((c) => { c.checked = (r.temas || []).includes(c.value); });
    $("#tema-outro-ck").checked = !!r.outroTema; $("#tema-outro-box").hidden = !r.outroTema; $("#tema-outro").value = r.outroTema || "";
    $("#sem-tema").checked = !(r.temas || []).length && !r.outroTema;
    $("#dificuldades").value = r.dificuldades || ""; $("#necessidades").value = r.necessidades || "";
    $$('input[name="temprov"]').forEach((x) => { x.checked = x.value === (r.providencia ? "sim" : "nao"); });
    $("#prov-box").hidden = !r.providencia;
    $("#providencia").value = r.providencia || "";
    $$('input[name="prioridade"]').forEach((x) => { x.checked = x.value === r.prioridade; });
    $("#sugestoes").value = r.sugestoes || "";
    $$('input[name="nota"]').forEach((x) => { x.checked = +x.value === r.nota; });
    $("#comentario").value = r.comentario || "";
    $$(".contador").forEach((c) => { const el = $("#" + c.dataset.de); c.textContent = el.value.length + " de " + el.maxLength; });
  }

  $("#usar-exemplo").addEventListener("click", () => {
    const lista = (window.NV_REGISTROS || []).filter((x) => x.situacao !== "Pendente" && x.providencia && x.nota && (x.temas || []).length && x.dificuldades);
    if (!lista.length) return;
    const ex = lista[Math.floor(Math.random() * lista.length)];
    preenche(ex);
    maxVisto = PASSOS.length - 1;
    vai(0);
    $("#rotulo-passo").textContent = "Exemplo fictício carregado (CPM " + ex.cpm + "). Avance pelos módulos para ver cada parte.";
  });

  /* ---------- concluir (só demonstração) ---------- */
  $("#concluir").addEventListener("click", () => {
    if (!valida(5)) return;
    const r = coleta(), m = NV.mesDe(r.mes);
    const hoje = new Date().toLocaleDateString("pt-BR");
    $("#caminho").innerHTML = [
      "<strong>Envio do registro:</strong> o CPM " + esc(r.cpm) + " passaria a contar como recebido em " + esc(m.nome) + " (aba Registros dos CPMs do painel). Data deste preenchimento: " + hoje + ".",
      r.semAtividades ? "<strong>Atividades:</strong> o mês entra como sem atividades (" + esc(r.motivoSem) + ")."
        : "<strong>Atividades e participação:</strong> " + NV.totalAtiv(r) + " atividades e " + NV.totalPart(r) + " participantes somam nos indicadores Capacitações promovidas e Participação.",
      "<strong>Encontro virtual:</strong> " + (r.noEncontro || 0) + " profissionais da unidade entram no indicador Profissionais alcançados.",
      (r.temas.length || r.outroTema) ? "<strong>Temas:</strong> cada tema marcado soma 1 na aba Temas do painel (indicador Demandas institucionais)." : "<strong>Temas:</strong> nenhum tema somado neste mês.",
      r.providencia ? "<strong>Providência:</strong> vai para a lista de atenção da coordenação em Registros recebidos" + (r.prioridade === "retorno" ? ", marcada como pede retorno neste mês." : ".") : "<strong>Providência:</strong> nenhuma pedida.",
      r.nota ? "<strong>Avaliação:</strong> a nota " + r.nota + " entra na média do indicador Avaliação das atividades." : "<strong>Avaliação:</strong> não respondida (opcional).",
    ].map((t) => "<li>" + t + "</li>").join("");
    $("#resumo-final").innerHTML = NV.resumoHtml(r);
    $("#form").hidden = true; $("#passos").hidden = true; $("#rotulo-passo").hidden = true; $("#inicio").hidden = true;
    const ok = $("#concluido"); ok.hidden = false;
    window.scrollTo(0, 0); ok.focus();
  });
  $("#imprimir").addEventListener("click", () => window.print());
  $("#novo").addEventListener("click", () => {
    $("#form").reset(); $("#sem-ativ").dispatchEvent(new Event("change")); $("#prov-box").hidden = true; $("#tema-outro-box").hidden = true; $("#tema-mes").hidden = true;
    $$(".ident").forEach((b) => { b.hidden = true; b.dataset.ok = ""; });
    $$(".contador").forEach((c) => { c.textContent = "0 de " + $("#" + c.dataset.de).maxLength; });
    $("#concluido").hidden = true; $("#form").hidden = false; $("#passos").hidden = false; $("#rotulo-passo").hidden = false; $("#inicio").hidden = false;
    maxVisto = 0; totais(); vai(0);
  });

  vai(0, true);
})();
