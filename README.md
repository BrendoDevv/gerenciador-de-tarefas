# 📋 Gerenciador de Tarefas

Aplicação web para organizar tarefas do dia a dia, feita com **HTML, CSS e JavaScript puro** (sem frameworks e sem dependências).

🔗 **Demo ao vivo:** https://brendodevv.github.io/gerenciador-de-tarefas/

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## ✨ Funcionalidades

- ➕ Adicionar tarefas com **prioridade** (alta, média, baixa)
- ✅ Marcar como concluída e acompanhar a **barra de progresso**
- ✏️ **Editar** com dois cliques (Enter salva, Esc cancela)
- 🔍 **Busca** em tempo real
- 🗂️ **Filtros**: todas, pendentes e concluídas
- ↕️ Ordenação automática por status e prioridade
- 💾 Dados salvos no **localStorage** (não se perdem ao recarregar a página)
- 📱 Layout **responsivo** e tema escuro

## 🧠 O que pratiquei

- Manipulação do DOM sem bibliotecas
- Gerenciamento de estado simples (um objeto `estado` + função `renderizar`)
- Persistência com `localStorage` e tratamento de erros
- Segurança básica: uso de `textContent` para evitar injeção de HTML
- Acessibilidade: `aria-label`, `aria-live` e navegação por teclado

## ▶️ Como executar

```bash
git clone https://github.com/BrendoDevv/gerenciador-de-tarefas.git
cd gerenciador-de-tarefas
# abra o arquivo index.html no navegador
```

## 📁 Estrutura

```
├── index.html   # estrutura da página
├── style.css    # estilos e responsividade
└── script.js    # lógica da aplicação
```

---

Feito por [Brendo Lima](https://www.linkedin.com/in/brendo-alves-7428b22b8/)
