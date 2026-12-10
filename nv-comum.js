/* =========================================================
   Núcleo Virtual dos CPMs · base comum (exemplo, não oficial)
   Listas usadas pela página inicial, pelo formulário e pela
   visão da coordenação. Nada aqui envia dados a servidor.
   ========================================================= */
(function (g) {
  "use strict";

  // Os 16 CPMs (mesma lista do painel)
  const CPMS = [
    { u: "Alagoinhas", cidade: "Alagoinhas" },
    { u: "Barreiras", cidade: "Barreiras" },
    { u: "Bom Jesus da Lapa", cidade: "Bom Jesus da Lapa" },
    { u: "Feira de Santana", cidade: "Feira de Santana" },
    { u: "Ilhéus", cidade: "Ilhéus" },
    { u: "Itabuna", cidade: "Itabuna" },
    { u: "Jequié", cidade: "Jequié" },
    { u: "Juazeiro", cidade: "Juazeiro" },
    { u: "Teixeira de Freitas", cidade: "Teixeira de Freitas" },
    { u: "Vitória da Conquista", cidade: "Vitória da Conquista" },
    { u: "Candeias", cidade: "Candeias" },
    { u: "Dendezeiros", cidade: "Salvador" },
    { u: "Lobato", cidade: "Salvador" },
    { u: "Ribeira", cidade: "Salvador" },
    { u: "Luiz Tarquínio", cidade: "Salvador" },
    { u: "Cajazeiras", cidade: "Salvador" },
  ];

  // Calendário temático 2027 (Apêndice 01 do projeto)
  const MESES = [
    ["2027-01", "janeiro", "jan", "Planejamento anual, apresentação do Núcleo e levantamento de necessidades."],
    ["2027-02", "fevereiro", "fev", "Acolhimento e escuta qualificada de alunos, professores, pais e familiares; limites de atuação e encaminhamentos."],
    ["2027-03", "março", "mar", "Proteção integral de crianças e adolescentes e fluxos de encaminhamento."],
    ["2027-04", "abril", "abr", "Convivência escolar, prevenção de violências e cultura de paz."],
    ["2027-05", "maio", "mai", "Saúde emocional, fatores de vulnerabilidade e valorização da vida."],
    ["2027-06", "junho", "jun", "Articulação entre escola, família e rede de proteção; escuta da comunidade escolar e construção de estratégias de apoio."],
    ["2027-07", "julho", "jul", "Avaliação intermediária e compartilhamento de práticas exitosas."],
    ["2027-08", "agosto", "ago", "Prevenção ao bullying e ao cyberbullying."],
    ["2027-09", "setembro", "set", "Prevenção e condução inicial de situações de crise e emergências; desescalada, proteção e encaminhamento responsável."],
    ["2027-10", "outubro", "out", "Inclusão e direitos das pessoas com deficiência (PCDs); acessibilidade, respeito às diferenças e atendimento a estudantes com TEA."],
    ["2027-11", "novembro", "nov", "Gestão de demandas, registros institucionais, indicadores e avaliação das práticas de inclusão e acolhimento."],
    ["2027-12", "dezembro", "dez", "Avaliação anual, relatório de resultados e planejamento do ciclo seguinte."],
  ].map(([k, nome, abbr, tema]) => ({ k, nome, abbr, tema }));

  // Atividades do Apêndice 02: reuniões, orientações, capacitações e ações preventivas
  const ATIVIDADES = [
    { k: "reunioes", t: "Reuniões", d: "Reuniões da equipe e com a gestão escolar." },
    { k: "orientacoes", t: "Orientações", d: "Orientações a profissionais, alunos ou famílias. Conte quantas, sem nomes." },
    { k: "capacitacoes", t: "Capacitações", d: "Ações formativas para instrutores, professores ou monitores." },
    { k: "acoes", t: "Ações preventivas", d: "Palestras, rodas de conversa, campanhas." },
  ];

  // Temas (os mesmos do painel, para a soma ser direta)
  const TEMAS = [
    "Saúde emocional e ansiedade",
    "Convivência e conflitos entre alunos",
    "Inclusão de alunos com TEA ou deficiência",
    "Bullying e cyberbullying",
    "Articulação com famílias",
    "Dúvidas sobre fluxo de encaminhamento",
    "Situações de crise",
  ];

  const SITUACAO = {
    Enviado: { cls: "ok", ic: "✓", rot: "No prazo" },
    Atrasado: { cls: "warn", ic: "!", rot: "Com atraso" },
    Pendente: { cls: "bad", ic: "○", rot: "Não recebido" },
  };
  const PRIORIDADE = { rotina: "Rotina", retorno: "Pede retorno neste mês" };
  const NOTAS = { 1: "Muito ruim", 2: "Ruim", 3: "Regular", 4: "Boa", 5: "Muito boa" };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mesDe = (k) => MESES.find((m) => m.k === k);
  const dataBR = (iso) => { if (!iso) return "—"; const [a, m, d] = iso.slice(0, 10).split("-"); return d + "/" + m + "/" + a; };

  /* Verificação simples de dados que identificam pessoas.
     Não substitui a revisão de quem preenche: só ajuda a lembrar. */
  function verificaIdent(txt) {
    const t = String(txt || "");
    const achados = [];
    if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(t)) achados.push("um número parecido com CPF");
    if (/(\(?\b\d{2}\)?\s?)?\b9?\d{4}[-\s]?\d{4}\b/.test(t)) achados.push("um número parecido com telefone ou matrícula");
    if (/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(t)) achados.push("uma data que pode ser de nascimento");
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)) achados.push("um e-mail");
    if (/\b(alun[oa]s?|estudantes?|m[ãa]e|pai|respons[áa]vel|professor[a]?|instrutor[a]?|monitor[a]?|sd|cb|sgt|ten|cap|maj|sr\.?|sra\.?|dona|seu)\s+[A-ZÁÂÃÉÊÍÓÔÕÚÇ][a-záâãéêíóôõúç]{2,}/.test(t)) achados.push("o que parece um nome de pessoa");
    if (/\b(turma|sala|s[ée]rie|ano)\s*\d+\s*º?\s*[A-Z]\b/.test(t)) achados.push("uma turma específica, que pode identificar alguém");
    return achados;
  }

  /* Resumo de um registro, dividido nos mesmos módulos do formulário.
     opts.editar = true mostra os botões "Editar" (usado na revisão do formulário). */
  function resumoHtml(r, opts) {
    opts = opts || {};
    const m = mesDe(r.mes);
    const bloco = (n, titulo, corpo) =>
      '<section class="rs-mod"><header class="rs-cab"><span class="rs-n">' + n + '</span><h3>' + esc(titulo) + "</h3>" +
      (opts.editar ? '<button type="button" class="btn-link" data-ir="' + (n - 1) + '">Editar</button>' : "") + "</header>" + corpo + "</section>";
    const linha = (k, v) => "<div><dt>" + esc(k) + "</dt><dd>" + (v === "" || v == null ? '<span class="rs-vazio">Não informado</span>' : v) + "</dd></div>";
    const txt = (v) => (v ? esc(v) : "");

    let atv = "";
    if (r.semAtividades) {
      atv = linha("Atividades", "Não houve atividades neste mês" + (r.motivoSem ? " (" + esc(r.motivoSem) + ")" : ""));
    } else {
      atv = '<table class="rs-tab"><thead><tr><th>Atividade</th><th class="n">Quantidade</th><th class="n">Participantes</th></tr></thead><tbody>' +
        ATIVIDADES.map((a) => { const v = (r.atividades || {})[a.k] || [0, 0]; return "<tr><td>" + a.t + '</td><td class="n">' + (v[0] || 0) + '</td><td class="n">' + (v[0] ? v[1] || 0 : "—") + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><th>Total</th><th class="n">' + totalAtiv(r) + '</th><th class="n">' + totalPart(r) + "</th></tr></tfoot></table>";
    }
    const temas = (r.temas || []).length || r.outroTema
      ? '<ul class="rs-chips">' + (r.temas || []).map((t) => "<li>" + esc(t) + "</li>").join("") + (r.outroTema ? "<li>Outro: " + esc(r.outroTema) + "</li>" : "") + "</ul>"
      : "Nenhum tema a destacar";

    return (
      '<div class="resumo">' +
      bloco(1, "Unidade e mês de referência", "<dl>" + linha("Unidade", esc("CPM " + r.cpm)) + linha("Mês de referência", m ? esc(m.nome + " de " + m.k.slice(0, 4)) : "") + (m ? linha("Tema do calendário", esc(m.tema)) : "") + "</dl>") +
      bloco(2, "Atividades e participação", atv + "<dl>" + linha("Profissionais da unidade no encontro virtual do Núcleo", r.noEncontro == null ? "" : String(r.noEncontro)) + "</dl>") +
      bloco(3, "Temas, dificuldades e necessidades", "<dl>" + linha("Temas abordados", temas) + linha("Dificuldades", txt(r.dificuldades)) + linha("Necessidades", txt(r.necessidades)) + "</dl>") +
      bloco(4, "Encaminhamentos administrativos e sugestões", "<dl>" + linha("Providência institucional", r.providencia ? esc(r.providencia) + ' <span class="selo">' + esc(PRIORIDADE[r.prioridade] || "") + "</span>" : "Nenhuma neste mês") + linha("Sugestões", txt(r.sugestoes)) + "</dl>") +
      bloco(5, "Avaliação da atividade (opcional)", "<dl>" + linha("Nota", r.nota ? r.nota + " de 5 (" + NOTAS[r.nota] + ")" : "") + linha("Comentário", txt(r.comentario)) + "</dl>") +
      "</div>"
    );
  }
  function totalAtiv(r) { return ATIVIDADES.reduce((s, a) => s + (+((r.atividades || {})[a.k] || [0])[0] || 0), 0); }
  function totalPart(r) { return ATIVIDADES.reduce((s, a) => { const v = (r.atividades || {})[a.k] || [0, 0]; return s + (v[0] ? +v[1] || 0 : 0); }, 0); }

  // Ícones (traço simples, estilo lucide, licença ISC)
  const ICONES = {
    form: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    painel: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    caixa: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    calendario: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/>',
    livro: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    seta: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    voltar: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    busca: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    escola: '<path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10"/><path d="M18 5v17"/><path d="m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>',
    pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
    balao: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    envio: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    estrela: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    cadeado: '<circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
    revisao: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  };
  const svg = (n, cls) => '<svg class="' + (cls || "i") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONES[n] || "") + "</svg>";

  g.NV = { CPMS, MESES, ATIVIDADES, TEMAS, SITUACAO, PRIORIDADE, NOTAS, esc, mesDe, dataBR, verificaIdent, resumoHtml, totalAtiv, totalPart, svg };
})(typeof window !== "undefined" ? window : globalThis);
