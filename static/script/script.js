/* script.js - lógica principal (login, posts com imagem em base64, dashboard, modal) */

/* ---------- CONFIG ---------- */
// Senha simples - altere se quiser
const SENHA_CORRETA = "1234";
// Chave localStorage
const POSTS_KEY = "meu_blog_posts_v1";
const LOGADO_KEY = "meu_blog_logado_v1";

/* ---------- HELPERS ---------- */
function lerPosts() {
  try {
    return JSON.parse(localStorage.getItem(POSTS_KEY) || "[]");
  } catch (e) {
    console.error("Erro ao ler posts:", e);
    return [];
  }
}
function gravarPosts(arr) {
  localStorage.setItem(POSTS_KEY, JSON.stringify(arr));
}

/* ---------- LOGIN ---------- */
function login() {
  const senha = document.getElementById("senha").value || "";
  if (senha === SENHA_CORRETA) {
    localStorage.setItem(LOGADO_KEY, "true");
    window.location.href = "dashboard.html";
  } else {
    const el = document.getElementById("msgErro");
    if (el) el.innerText = "Senha incorreta.";
  }
}
function verificarLogin() {
  if (localStorage.getItem(LOGADO_KEY) !== "true") {
    // redirecionar ao login
    window.location.href = "login.html";
  } else {
    // inicializar dashboard
    if (typeof loadDashboardPosts === "function") loadDashboardPosts();
    // vincular eventos de input
    bindImageInput();
  }
}
function logout() {
  localStorage.removeItem(LOGADO_KEY);
  window.location.href = "index.html";
}
function guestPreview() {
  // apenas redireciona para posts como visitante
  window.location.href = "posts.html";
}

/* ---------- FORMULARIO (dashboard) ---------- */
function bindImageInput() {
  const input = document.getElementById("imagem");
  if (!input) return;
  input.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return clearPreview();
    if (!file.type.startsWith("image/")) {
      alert("Envie um arquivo de imagem válido.");
      input.value = "";
      return;
    }
    // limitar tamanho (ex.: 2.5MB) para evitar estourar localStorage
    const maxBytes = 2.5 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert("Imagem muito grande. Use até 2.5MB.");
      input.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      showPreview(dataUrl);
      // armazenamos temporariamente no campo dataset para salvar junto ao post
      input.dataset.base64 = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
function showPreview(dataUrl) {
  const box = document.getElementById("preview-box");
  const img = document.getElementById("img-preview");
  if (box && img) {
    img.src = dataUrl;
    box.style.display = "block";
  }
}
function clearPreview() {
  const input = document.getElementById("imagem");
  if (input) {
    input.value = "";
    delete input.dataset.base64;
  }
  const box = document.getElementById("preview-box");
  if (box) box.style.display = "none";
  const img = document.getElementById("img-preview");
  if (img) img.src = "";
}
function limparFormulario() {
  document.getElementById("post-id").value = "";
  document.getElementById("titulo").value = "";
  document.getElementById("conteudo").value = "";
  clearPreview();
  document.getElementById("msgStatus").innerText = "";
}

/* Salvar novo post ou editar existente */
function salvarPost() {
  const idField = document.getElementById("post-id");
  const titulo = document.getElementById("titulo").value.trim();
  const conteudo = document.getElementById("conteudo").value.trim();
  const inputImg = document.getElementById("imagem");
  const base64 = inputImg && inputImg.dataset && inputImg.dataset.base64 ? inputImg.dataset.base64 : null;

  if (!titulo || !conteudo) { alert("Preencha título e conteúdo."); return; }

  const posts = lerPosts();
  const agora = new Date().toISOString();

  if (idField.value) {
    // editar
    const id = idField.value;
    const idx = posts.findIndex(p => p.id === id);
    if (idx === -1) { alert("Post não encontrado."); return; }
    posts[idx].titulo = titulo;
    posts[idx].conteudo = conteudo;
    posts[idx].updatedAt = agora;
    if (base64) posts[idx].img = base64;
    gravarPosts(posts);
    document.getElementById("msgStatus").innerText = "Post atualizado.";
  } else {
    // novo
    const novo = {
      id: 'p_' + Math.random().toString(36).slice(2,10),
      titulo,
      conteudo,
      img: base64 || null,
      createdAt: agora,
      updatedAt: agora
    };
    posts.unshift(novo); // adiciona no início
    gravarPosts(posts);
    document.getElementById("msgStatus").innerText = "Post salvo.";
  }

  limparFormulario();
  loadDashboardPosts();
}

/* ---------- DASHBOARD: listar posts (com ações) ---------- */
function loadDashboardPosts() {
  const container = document.getElementById("dashboard-posts");
  const empty = document.getElementById("no-dashboard-posts");
  if (!container) return;
  container.innerHTML = "";
  const posts = lerPosts();
  if (!posts || posts.length === 0) {
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";

  posts.forEach(p => {
    const card = document.createElement("div");
    card.className = "post-card";

    if (p.img) {
      const img = document.createElement("img");
      img.src = p.img;
      img.alt = p.titulo;
      card.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const h3 = document.createElement("h3"); h3.textContent = p.titulo;
    const date = document.createElement("small"); date.className = "muted"; date.textContent = new Date(p.createdAt).toLocaleString();

    const excerpt = document.createElement("p");
    excerpt.textContent = p.conteudo.length > 140 ? p.conteudo.slice(0,140) + "…" : p.conteudo;

    const actions = document.createElement("div"); actions.className = "post-actions";

    const btnView = document.createElement("button"); btnView.className = "btn-outline"; btnView.textContent = "Visualizar";
    btnView.onclick = ()=> openModal(p);

    const btnEdit = document.createElement("button"); btnEdit.className = "btn"; btnEdit.textContent = "Editar";
    btnEdit.onclick = ()=> loadForEdit(p.id);

    const btnDelete = document.createElement("button"); btnDelete.className = "btn-outline"; btnDelete.textContent = "Excluir";
    btnDelete.onclick = ()=> {
      if (confirm("Excluir este post?")) {
        deletePost(p.id);
      }
    };

    actions.appendChild(btnView);
    actions.appendChild(btnEdit);
    actions.appendChild(btnDelete);

    body.appendChild(h3);
    body.appendChild(date);
    body.appendChild(excerpt);
    body.appendChild(actions);

    card.appendChild(body);
    container.appendChild(card);
  });
}

/* Carregar post no formulário para edição */
function loadForEdit(id) {
  const posts = lerPosts();
  const post = posts.find(p=>p.id===id);
  if (!post) { alert("Post não encontrado"); return; }
  document.getElementById("post-id").value = post.id;
  document.getElementById("titulo").value = post.titulo;
  document.getElementById("conteudo").value = post.conteudo;
  if (post.img) {
    const input = document.getElementById("imagem");
    if (input) input.dataset.base64 = post.img;
    showPreview(post.img);
  } else clearPreview();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* Excluir post */
function deletePost(id) {
  const posts = lerPosts();
  const idx = posts.findIndex(p=>p.id===id);
  if (idx === -1) return;
  posts.splice(idx,1);
  gravarPosts(posts);
  loadDashboardPosts();
  renderAllPosts();
}

/* ---------- PÁGINA DE POSTS (visitante) ---------- */
function renderAllPosts() {
  const container = document.getElementById("posts-grid");
  const noPosts = document.getElementById("no-posts");
  if (!container) return;
  container.innerHTML = "";
  const posts = lerPosts();
  if (!posts || posts.length === 0) {
    noPosts.style.display = "block";
    return;
  }
  noPosts.style.display = "none";

  posts.forEach(p => {
    const card = document.createElement("article");
    card.className = "post-card";

    if (p.img) {
      const img = document.createElement("img");
      img.src = p.img;
      img.alt = p.titulo;
      card.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const h3 = document.createElement("h3"); h3.textContent = p.titulo;
    const small = document.createElement("small"); small.className = "muted"; small.textContent = new Date(p.createdAt).toLocaleString();

    const excerpt = document.createElement("p"); excerpt.textContent = p.conteudo.length > 200 ? p.conteudo.slice(0,200)+"…" : p.conteudo;

    const viewBtn = document.createElement("button"); viewBtn.className = "btn"; viewBtn.textContent = "Ler mais";
    viewBtn.onclick = ()=> openModal(p);

    body.appendChild(h3);
    body.appendChild(small);
    body.appendChild(excerpt);
    body.appendChild(viewBtn);
    card.appendChild(body);
    container.appendChild(card);
  });
}

/* Carrega pequena lista de preview (home) */
function loadPreviewPosts(limit=3) {
  const cont = document.getElementById("preview-list");
  const no = document.getElementById("no-preview");
  if (!cont) return;
  cont.innerHTML = "";
  const posts = lerPosts();
  if (!posts || posts.length === 0) { if(no) no.style.display='block'; return; }
  no.style.display = 'none';
  posts.slice(0,limit).forEach(p=>{
    const card = document.createElement("div");
    card.className = "post-card";
    if (p.img) { const img=document.createElement('img'); img.src=p.img; img.alt=p.titulo; card.appendChild(img); }
    const body = document.createElement('div'); body.className='card-body';
    const h3=document.createElement('h3'); h3.textContent=p.titulo;
    const date=document.createElement('small'); date.className='muted'; date.textContent=new Date(p.createdAt).toLocaleDateString();
    const excerpt=document.createElement('p'); excerpt.textContent=p.conteudo.length>120? p.conteudo.slice(0,120)+'…' : p.conteudo;
    const btn=document.createElement('button'); btn.className='btn'; btn.textContent='Ler mais'; btn.onclick=()=> openModal(p);
    body.appendChild(h3); body.appendChild(date); body.appendChild(excerpt); body.appendChild(btn);
    card.appendChild(body);
    cont.appendChild(card);
  });
}

/* ---------- MODAL ---------- */
function openModal(post) {
  const modal = document.getElementById("post-modal");
  if (!modal) {
    // fallback: abrir em nova aba
    alert(post.titulo + "\n\n" + post.conteudo);
    return;
  }
  document.getElementById("modal-title").textContent = post.titulo;
  document.getElementById("modal-date").textContent = new Date(post.createdAt).toLocaleString();
  document.getElementById("modal-body").textContent = post.conteudo;
  const imgEl = document.getElementById("modal-img");
  if (post.img) { imgEl.src = post.img; imgEl.style.display = 'block'; } else { imgEl.style.display='none'; }
  modal.setAttribute('aria-hidden','false');
}

function closeModal() {
  const modal = document.getElementById("post-modal");
  if (!modal) return;
  modal.setAttribute('aria-hidden','true');
}

/* fecha modal ao clicar fora */
document.addEventListener('click', function(e){
  const modal = document.getElementById('post-modal');
  if (!modal) return;
  if (modal.getAttribute('aria-hidden') === 'false' && e.target === modal) closeModal();
});

/* ---------- CONTATO (simples) ---------- */
function enviarContato() {
  const nome = document.getElementById("nomeContato").value.trim();
  const email = document.getElementById("emailContato").value.trim();
  const mensagem = document.getElementById("mensagemContato").value.trim();
  const status = document.getElementById("statusContato");
  if (!nome || !email || !mensagem) {
    status.textContent = "Preencha todos os campos.";
    return;
  }
  // exemplo: apenas simula envio, salva no localStorage em "contatos" (opcional)
  const contatos = JSON.parse(localStorage.getItem("meu_blog_contatos_v1") || "[]");
  contatos.unshift({id: Date.now(), nome, email, mensagem, data: new Date().toISOString()});
  localStorage.setItem("meu_blog_contatos_v1", JSON.stringify(contatos));
  status.textContent = "Mensagem enviada! Obrigado.";
  document.getElementById("nomeContato").value='';
  document.getElementById("emailContato").value='';
  document.getElementById("mensagemContato").value='';
  setTimeout(()=> status.textContent = '', 4000);
}

/* ---------- Inicialização para páginas que usam script.js diretamente ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // Se estivermos na página de posts, renderAllPosts será chamado pela própria página (ver posts.html)
  // Mas chamamos também aqui de forma segura:
  if (document.getElementById('posts-grid')) renderAllPosts();
  if (document.getElementById('dashboard-posts')) loadDashboardPosts();
  if (document.getElementById('preview-list')) loadPreviewPosts();
});
