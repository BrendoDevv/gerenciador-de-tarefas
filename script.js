// Gerenciador de Tarefas — JavaScript puro, sem dependências.
// As tarefas ficam salvas no localStorage do navegador.

const CHAVE_STORAGE = "tarefas:v1";
const ORDEM_PRIORIDADE = { alta: 0, media: 1, baixa: 2 };
const NOME_PRIORIDADE = { alta: "Alta", media: "Média", baixa: "Baixa" };
const ICONES = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  editar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
  remover: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6M14 11v6M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M9 7V4h6v3"/></svg>',
};

const estado = {
  tarefas: carregar(),
  filtro: "todas",
  busca: "",
};

const el = {
  form: document.getElementById("form-tarefa"),
  titulo: document.getElementById("input-titulo"),
  prioridade: document.getElementById("select-prioridade"),
  busca: document.getElementById("input-busca"),
  filtros: document.querySelectorAll(".filtro"),
  lista: document.getElementById("lista"),
  vazio: document.getElementById("vazio"),
  barra: document.getElementById("barra"),
  textoProgresso: document.getElementById("texto-progresso"),
  limpar: document.getElementById("limpar-concluidas"),
  hoje: document.getElementById("hoje"),
  contagens: {
    todas: document.getElementById("n-todas"),
    pendentes: document.getElementById("n-pendentes"),
    concluidas: document.getElementById("n-concluidas"),
  },
};

// ---------- Persistência ----------
function carregar() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function salvar() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado.tarefas));
  } catch {
    // Navegador sem localStorage disponível: o app continua funcionando em memória.
  }
}

// ---------- Ações ----------
function adicionar(titulo, prioridade) {
  estado.tarefas.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    titulo: titulo.trim(),
    prioridade,
    concluida: false,
    criadaEm: Date.now(),
  });
  atualizar();
}

function alternar(id) {
  const tarefa = estado.tarefas.find((t) => t.id === id);
  if (tarefa) tarefa.concluida = !tarefa.concluida;
  atualizar();
}

function remover(id) {
  estado.tarefas = estado.tarefas.filter((t) => t.id !== id);
  atualizar();
}

function editar(id, novoTitulo) {
  const tarefa = estado.tarefas.find((t) => t.id === id);
  if (tarefa && novoTitulo.trim()) tarefa.titulo = novoTitulo.trim();
  atualizar();
}

function limparConcluidas() {
  estado.tarefas = estado.tarefas.filter((t) => !t.concluida);
  atualizar();
}

// ---------- Renderização ----------
function tarefasVisiveis() {
  const termo = estado.busca.toLowerCase();
  return estado.tarefas
    .filter((t) => {
      if (estado.filtro === "pendentes") return !t.concluida;
      if (estado.filtro === "concluidas") return t.concluida;
      return true;
    })
    .filter((t) => t.titulo.toLowerCase().includes(termo))
    .sort(
      (a, b) =>
        a.concluida - b.concluida ||
        ORDEM_PRIORIDADE[a.prioridade] - ORDEM_PRIORIDADE[b.prioridade] ||
        a.criadaEm - b.criadaEm
    );
}

function criarBotao(classe, icone, rotulo, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "tarefa__acao " + classe;
  botao.innerHTML = icone;
  botao.title = rotulo;
  botao.setAttribute("aria-label", rotulo);
  botao.addEventListener("click", aoClicar);
  return botao;
}

function criarItem(tarefa) {
  const li = document.createElement("li");
  li.className = "tarefa" + (tarefa.concluida ? " concluida" : "");
  li.dataset.prioridade = tarefa.prioridade;

  const caixa = document.createElement("label");
  caixa.className = "check";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = tarefa.concluida;
  check.setAttribute("aria-label", tarefa.concluida ? "Reabrir tarefa" : "Concluir tarefa");
  check.addEventListener("change", () => alternar(tarefa.id));
  const visual = document.createElement("span");
  visual.innerHTML = ICONES.check;
  caixa.append(check, visual);

  const texto = document.createElement("span");
  texto.className = "tarefa__texto";
  texto.textContent = tarefa.titulo; // textContent evita injeção de HTML
  texto.addEventListener("dblclick", () => iniciarEdicao(li, texto, tarefa));

  li.append(caixa, texto);

  // No grupo de concluídas a prioridade não fica implícita pelo agrupamento, então é exibida.
  if (tarefa.concluida) {
    const tag = document.createElement("span");
    tag.className = "prioridade";
    tag.textContent = NOME_PRIORIDADE[tarefa.prioridade];
    li.append(tag);
  }

  li.append(
    criarBotao("tarefa__acao--editar", ICONES.editar, "Editar tarefa", () => iniciarEdicao(li, li.querySelector(".tarefa__texto"), tarefa)),
    criarBotao("tarefa__acao--remover", ICONES.remover, "Remover tarefa", () => remover(tarefa.id))
  );
  return li;
}

function iniciarEdicao(li, texto, tarefa) {
  if (!texto) return; // já está em edição
  const input = document.createElement("input");
  input.className = "tarefa__editar";
  input.value = tarefa.titulo;
  input.maxLength = 120;
  li.replaceChild(input, texto);
  input.focus();

  let finalizado = false;
  const concluir = (salvarAlteracao) => {
    if (finalizado) return;
    finalizado = true;
    if (salvarAlteracao) editar(tarefa.id, input.value);
    else atualizar();
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") concluir(true);
    if (e.key === "Escape") concluir(false);
  });
  input.addEventListener("blur", () => concluir(true));
}

function criarGrupo(chave, titulo, tarefas) {
  const grupo = document.createElement("section");
  grupo.className = "grupo";
  grupo.dataset.grupo = chave;

  const cabecalho = document.createElement("h2");
  cabecalho.className = "grupo__titulo";
  const marcador = document.createElement("span");
  marcador.className = "marcador";
  const nome = document.createElement("span");
  nome.textContent = titulo;
  const contagem = document.createElement("span");
  contagem.className = "contagem";
  contagem.textContent = tarefas.length;
  cabecalho.append(marcador, nome, contagem);

  const ul = document.createElement("ul");
  ul.className = "itens";
  ul.append(...tarefas.map(criarItem));

  grupo.append(cabecalho, ul);
  return grupo;
}

function renderizar() {
  const visiveis = tarefasVisiveis();

  // Pendentes agrupadas por prioridade; concluídas em um grupo separado no final.
  const grupos = [
    ["alta", "Prioridade alta", visiveis.filter((t) => !t.concluida && t.prioridade === "alta")],
    ["media", "Prioridade média", visiveis.filter((t) => !t.concluida && t.prioridade === "media")],
    ["baixa", "Prioridade baixa", visiveis.filter((t) => !t.concluida && t.prioridade === "baixa")],
    ["concluidas", "Concluídas", visiveis.filter((t) => t.concluida)],
  ].filter(([, , lista]) => lista.length > 0);

  el.lista.replaceChildren(...grupos.map((g) => criarGrupo(...g)));

  const total = estado.tarefas.length;
  const feitas = estado.tarefas.filter((t) => t.concluida).length;

  el.vazio.textContent = total === 0
    ? "Nenhuma tarefa ainda. Escreva a primeira no campo acima."
    : "Nenhuma tarefa corresponde a este filtro ou busca.";
  el.vazio.classList.toggle("visivel", visiveis.length === 0);

  el.contagens.todas.textContent = total;
  el.contagens.pendentes.textContent = total - feitas;
  el.contagens.concluidas.textContent = feitas;
  el.limpar.disabled = feitas === 0;

  el.barra.style.width = total ? `${(feitas / total) * 100}%` : "0";
  el.textoProgresso.textContent = total
    ? `${feitas} de ${total} concluídas`
    : "Nenhuma tarefa";
}

function atualizar() {
  salvar();
  renderizar();
}

// ---------- Eventos ----------
el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!el.titulo.value.trim()) return;
  adicionar(el.titulo.value, el.prioridade.value);
  el.form.reset();
  el.prioridade.value = "media";
  el.titulo.focus();
});

el.busca.addEventListener("input", () => {
  estado.busca = el.busca.value;
  renderizar();
});

el.filtros.forEach((botao) =>
  botao.addEventListener("click", () => {
    el.filtros.forEach((b) => {
      b.classList.toggle("ativo", b === botao);
      b.setAttribute("aria-pressed", String(b === botao));
    });
    estado.filtro = botao.dataset.filtro;
    renderizar();
  })
);

el.limpar.addEventListener("click", limparConcluidas);

el.hoje.textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

renderizar();
