# Meu Blog Minimalista

Projeto desenvolvido como **trabalho acadêmico** com o objetivo de aplicar, de forma prática, os conceitos fundamentais de **Desenvolvimento Web Front-end**, utilizando **HTML5, CSS3 e JavaScript**, com foco em organização de código, interatividade, usabilidade e boas práticas de desenvolvimento.

---

## 📚 Contexto Acadêmico

Este projeto foi desenvolvido no contexto da disciplina de **Desenvolvimento Web / Programação Web**, como forma de avaliação prática, permitindo aos alunos aplicar os conhecimentos teóricos adquiridos em sala de aula na construção de uma aplicação web funcional.

O sistema simula o funcionamento básico de um **blog**, incluindo autenticação de autor, gerenciamento de conteúdo e exibição dinâmica de postagens.

## 🏫 Instituição de Ensino

**Universidade do Estado de Minas Gerais (UEMG)**

---

## 👩‍🏫 Docente Responsável

**Professora Fernanda Rodrigues Macedo**

---

## 👨‍💻 Autores

- **Cleyton Junior Dos Santos**
- **Yuri Sousa de Sena**

---


## 🎯 Objetivos

### Objetivo Geral
Desenvolver uma aplicação web do tipo **blog**, funcional e organizada, aplicando conceitos fundamentais de desenvolvimento front-end.

### Objetivos Específicos
- Utilizar corretamente HTML5 para estruturação das páginas
- Aplicar CSS3 para estilização e responsividade
- Implementar lógica de controle utilizando JavaScript
- Separar responsabilidades entre estrutura, estilo e comportamento
- Implementar autenticação simples de usuário
- Desenvolver operações de criação, edição e exclusão de conteúdo (CRUD)
- Simular persistência de dados no lado do cliente

---

## 🧰 Tecnologias Utilizadas

| Tecnologia | Finalidade |
|---------|-----------|
| HTML5 | Estruturação das páginas |
| CSS3 | Estilização, layout e responsividade |
| JavaScript | Lógica da aplicação e interatividade |
| localStorage | Persistência de dados no navegador |

---

## 🧠 Metodologia de Desenvolvimento

O projeto foi desenvolvido seguindo uma **abordagem modular**, separando claramente as camadas de apresentação, estilo e lógica.

Não foi utilizado backend ou banco de dados real. Para fins acadêmicos, a persistência de dados foi simulada utilizando a **Web Storage API (`localStorage`)**, permitindo armazenar informações como posts, imagens e estado de autenticação.

A interface foi construída com base em princípios de **design minimalista**, priorizando simplicidade, clareza visual e facilidade de uso.

---

## 📁 Estrutura do Projeto

```text
resources/
│
├── templates/
│   ├── index.html        # Página inicial e preview dos posts
│   ├── posts.html        # Listagem completa de postagens
│   ├── contato.html     # Formulário de contato
│   ├── login.html       # Autenticação do autor
│   └── dashboard.html   # Painel administrativo (CRUD)
│
└── static/
    ├── css/
    │   └── style.css    # Estilos globais e responsividade
    └── script/
        └── script.js    # Lógica principal da aplicação
