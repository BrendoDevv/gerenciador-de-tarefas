// Gerenciador de Tarefas — JavaScript puro, sem dependências.
// As tarefas ficam salvas no localStorage do navegador.

const CHAVE_STORAGE = "tarefas:v1";
const ORDEM_PRIORIDADE = { alta: 0, media: 1, baixa: 2 };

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

function criarItem(tarefa) {
  const li = document.createElement("li");
  li.className = "tarefa" + (tarefa.concluida ? " concluida" : "");
  li.dataset.prioridade = tarefa.prioridade;

  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = tarefa.concluida;
  check.setAttribute("aria-label", "Concluir tarefa");
  check.addEventListener("change", () => alternar(tarefa.id));

  const texto = document.createElement("span");
  texto.className = "tarefa__texto";
  texto.textContent = tarefa.titulo; // textContent evita injeção de HTML
  texto.title = "Dois cliques para editar";
  texto.addEventListener("dblclick", () => iniciarEdicao(li, texto, tarefa));

  const tag = document.createElement("span");
  tag.className = "tarefa__tag";
  tag.textContent = { alta: "Alta", media: "Média", baixa: "Baixa" }[tarefa.prioridade];

  const botao = document.createElement("button");
  botao.className = "tarefa__remover";
  botao.textContent = "✕";
  botao.setAttribute("aria-label", "Remover tarefa");
  botao.addEventListener("click", () => remover(tarefa.id));

  li.append(check, texto, tag, botao);
  return li;
}

function iniciarEdicao(li, texto, tarefa) {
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

function renderizar() {
  const visiveis = tarefasVisiveis();
  el.lista.replaceChildren(...visiveis.map(criarItem));
  el.vazio.classList.toggle("visivel", visiveis.length === 0);

  const total = estado.tarefas.length;
  const feitas = estado.tarefas.filter((t) => t.concluida).length;
  el.barra.style.width = total ? `${(feitas / total) * 100}%` : "0";
  el.textoProgresso.textContent = `${feitas} de ${total} concluídas`;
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
    el.filtros.forEach((b) => b.classList.remove("ativo"));
    botao.classList.add("ativo");
    estado.filtro = botao.dataset.filtro;
    renderizar();
  })
);

el.limpar.addEventListener("click", limparConcluidas);

renderizar();
