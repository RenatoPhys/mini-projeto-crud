// ============================================================
//  Configuração
// ============================================================
const API = "http://localhost:8000/contacts";

// ============================================================
//  Utilitários
// ============================================================

/** Exibe uma notificação temporária no canto da tela. */
function toast(msg, tipo = "success") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = `show ${tipo}`;
  setTimeout(() => (el.className = ""), 3000);
}

/** Adiciona uma linha no log de requisições. */
function log(method, url, status) {
  const div = document.getElementById("log");
  const line = document.createElement("div");
  line.className = "log-line";
  const time = new Date().toLocaleTimeString();
  line.innerHTML = `<span>[${time}]</span> ${method} ${url} → ${status}`;
  div.prepend(line);          // mais recente no topo
}

/** Faz a requisição e cuida de erros globais. */
async function request(method, url, body = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(url, options);
  const status = res.status;
  log(method, url, status);

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Erro desconhecido" }));
    throw new Error(err.detail || `Erro ${status}`);
  }

  // 204 No Content não tem corpo
  return status === 204 ? null : res.json();
}

// ============================================================
//  Renderização da tabela
// ============================================================
function renderTabela(contacts) {
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = "";

  if (contacts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#9ca3af;padding:2rem">
      Nenhum contato cadastrado ainda.</td></tr>`;
    return;
  }

  contacts.forEach((c) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${c.id}</td>
      <td>${c.nome}</td>
      <td>${c.email}</td>
      <td>${c.telefone || "—"}</td>
      <td>
        <div class="actions">
          <button class="btn-warning btn-sm" onclick="preencherFormulario(${c.id}, '${c.nome}', '${c.email}', '${c.telefone || ""}')">
            Editar
          </button>
          <button class="btn-danger btn-sm" onclick="deletarContato(${c.id})">
            Deletar
          </button>
        </div>
      </td>`;
    tbody.appendChild(tr);
  });
}

// ============================================================
//  CRUD — operações
// ============================================================

/** GET /contacts — lista todos */
async function listarContatos() {
  try {
    const data = await request("GET", API);
    renderTabela(data);
    document.getElementById("contagem").textContent = `${data.length} contato(s)`;
  } catch (e) {
    toast(e.message, "error");
  }
}

/** POST /contacts — cria novo */
async function criarContato(dados) {
  try {
    await request("POST", API, dados);
    toast("Contato criado com sucesso!", "success");
    listarContatos();
  } catch (e) {
    toast(e.message, "error");
  }
}

/** PUT /contacts/{id} — atualiza existente */
async function atualizarContato(id, dados) {
  try {
    await request("PUT", `${API}/${id}`, dados);
    toast("Contato atualizado!", "success");
    listarContatos();
  } catch (e) {
    toast(e.message, "error");
  }
}

/** DELETE /contacts/{id} — remove */
async function deletarContato(id) {
  if (!confirm(`Deletar contato #${id}?`)) return;
  try {
    await request("DELETE", `${API}/${id}`);
    toast("Contato removido.", "info");
    listarContatos();
  } catch (e) {
    toast(e.message, "error");
  }
}

/** GET /contacts/{id} — busca individual pelo campo de busca */
async function buscarPorId(id) {
  try {
    const c = await request("GET", `${API}/${id}`);
    renderTabela([c]);
    document.getElementById("contagem").textContent = "1 resultado";
  } catch (e) {
    toast(e.message, "error");
  }
}

// ============================================================
//  Formulário (criar / editar)
// ============================================================
let modoEdicao = false;
let idEdicao = null;

function preencherFormulario(id, nome, email, telefone) {
  modoEdicao = true;
  idEdicao = id;

  document.getElementById("nome").value = nome;
  document.getElementById("email").value = email;
  document.getElementById("telefone").value = telefone;

  document.getElementById("form-titulo").textContent = `Editando contato #${id}`;
  document.getElementById("btn-submit").textContent = "Salvar alterações";
  document.getElementById("btn-submit").className = "btn-warning";
  document.getElementById("btn-cancelar").style.display = "inline-block";

  document.getElementById("nome").focus();
  document.querySelector(".card").scrollIntoView({ behavior: "smooth" });
}

function resetarFormulario() {
  modoEdicao = false;
  idEdicao = null;
  document.getElementById("form-contato").reset();
  document.getElementById("form-titulo").textContent = "Novo contato";
  document.getElementById("btn-submit").textContent = "Criar contato";
  document.getElementById("btn-submit").className = "btn-success";
  document.getElementById("btn-cancelar").style.display = "none";
}

// ============================================================
//  Event listeners
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  // Carrega lista ao abrir a página
  listarContatos();

  // Formulário de criar / editar
  document.getElementById("form-contato").addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = {
      nome: document.getElementById("nome").value.trim(),
      email: document.getElementById("email").value.trim(),
      telefone: document.getElementById("telefone").value.trim() || null,
    };

    if (modoEdicao) {
      atualizarContato(idEdicao, dados);
    } else {
      criarContato(dados);
    }
    resetarFormulario();
  });

  // Botão cancelar edição
  document.getElementById("btn-cancelar").addEventListener("click", resetarFormulario);

  // Busca por ID
  document.getElementById("btn-buscar").addEventListener("click", () => {
    const id = document.getElementById("busca-id").value;
    if (id) buscarPorId(id);
    else listarContatos();
  });

  // Recarregar lista
  document.getElementById("btn-listar").addEventListener("click", () => {
    document.getElementById("busca-id").value = "";
    listarContatos();
  });
});
