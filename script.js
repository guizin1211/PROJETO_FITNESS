/* FitDesk — comportamento do dashboard
   - validação do formulário
   - listagem de agendamentos com persistência local
   - navegação entre páginas (simples)
   - modal de login
*/

document.addEventListener("DOMContentLoaded", () => {
    // elementos
    const form = document.getElementById("formAgendar");
    const selectTreino = document.getElementById("treinoSelect");
    const dataInput = document.getElementById("dataInput");
    const inicioInput = document.getElementById("inicioInput");
    const fimInput = document.getElementById("fimInput");
    const obsInput = document.getElementById("obsInput");
    const reservasList = document.getElementById("minhasReservas");
    const proximoTreinoText = document.getElementById("proximoTreino");
  
    // carregamento inicial
    let reservas = JSON.parse(localStorage.getItem("fitdesk_reservas") || "[]");
    renderReservas();
  
    // submissão do formulário
    if (form) {
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        // validação
        let valido = true;
        [selectTreino, dataInput, inicioInput, fimInput].forEach(el => el.style.borderColor = "");
        if (!selectTreino.value) { selectTreino.style.borderColor = "#ef4444"; valido = false; }
        if (!dataInput.value) { dataInput.style.borderColor = "#ef4444"; valido = false; }
        if (!inicioInput.value) { inicioInput.style.borderColor = "#ef4444"; valido = false; }
        if (!fimInput.value) { fimInput.style.borderColor = "#ef4444"; valido = false; }
  
        if (!valido) { alert("Preencha os campos obrigatórios."); return; }
        if (inicioInput.value >= fimInput.value) {
          inicioInput.style.borderColor = "#ef4444";
          fimInput.style.borderColor = "#ef4444";
          alert("Horário final deve ser posterior ao início.");
          return;
        }
  
        // criar reserva
        const nova = {
          id: Date.now(),
          treino: selectTreino.value,
          data: dataInput.value,
          inicio: inicioInput.value,
          fim: fimInput.value,
          obs: obsInput.value || ""
        };
        reservas.push(nova);
        localStorage.setItem("fitdesk_reservas", JSON.stringify(reservas));
        renderReservas();
        form.reset();
        alert("Agendamento salvo (simulação).");
      });
    }
  
    // renderiza lista
    function renderReservas() {
      reservasList.innerHTML = "";
      if (!reservas.length) {
        reservasList.innerHTML = "<p class='muted small'>Você não tem treinos agendados.</p>";
        proximoTreinoText.textContent = "Nenhum treino agendado";
        return;
      }
  
      // ordena por data/hora
      reservas.sort((a,b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
      reservas.forEach(r => {
        const el = document.createElement("div");
        el.className = "reserva";
        el.innerHTML = `
          <div class="meta">
            <strong>${r.treino}</strong>
            <span>${formatDate(r.data)} • ${r.inicio} — ${r.fim}${r.obs ? " • " + escapeHtml(r.obs) : ""}</span>
          </div>
          <div class="acoes">
            <button class="btn" data-id="${r.id}" title="Editar">✏️</button>
            <button class="btn" data-id="${r.id}" title="Remover">🗑️</button>
          </div>
        `;
        reservasList.appendChild(el);
      });
  
      // atualizar próximo treino (o primeiro da lista)
      const proximo = reservas[0];
      proximoTreinoText.textContent = `${proximo.treino} — ${formatDate(proximo.data)} ${proximo.inicio}`;
  
      // eventos de ação
      reservasList.querySelectorAll("button").forEach(btn => {
        const id = Number(btn.getAttribute("data-id"));
        btn.addEventListener("click", () => {
          if (btn.title === "Remover") {
            if (!confirm("Remover agendamento?")) return;
            reservas = reservas.filter(r => r.id !== id);
            localStorage.setItem("fitdesk_reservas", JSON.stringify(reservas));
            renderReservas();
          } else if (btn.title === "Editar") {
            // preencher formulário para edição simples
            const alvo = reservas.find(r => r.id === id);
            if (!alvo) return;
            selectTreino.value = alvo.treino;
            dataInput.value = alvo.data;
            inicioInput.value = alvo.inicio;
            fimInput.value = alvo.fim;
            obsInput.value = alvo.obs;
            // remover o antigo e esperar salvar novo (simples approach)
            reservas = reservas.filter(r => r.id !== id);
            localStorage.setItem("fitdesk_reservas", JSON.stringify(reservas));
            renderReservas();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      });
    }
  
    // navegação simples de páginas (troca de classes)
    document.querySelectorAll(".menu-item").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".menu-item").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.getAttribute("data-target");
        document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
        const page = document.getElementById(target);
        if (page) page.classList.add("active");
        // rolar para topo
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  
    // busca (simples)
    const search = document.getElementById("searchInput");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        document.querySelectorAll(".reserva").forEach(el => {
          const text = el.textContent.toLowerCase();
          el.style.display = text.includes(q) ? "" : "none";
        });
      });
    }
  
    // helper: formatar data yyyy-mm-dd -> dd/mm
    function formatDate(d) {
      if (!d) return "";
      const [y,m,day] = d.split("-");
      return `${day}/${m}`;
    }
  
    // helper: escape simples
    function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  });
  
  // Modal de login
  function abrirLogin() {
    const modal = document.getElementById("modalLogin");
    if (!modal) return;
    if (typeof modal.showModal === "function") {
      try { modal.showModal(); } catch(e) {}
    } else {
      alert("Seu navegador não suporta dialog. Essa é uma simulação.");
    }
  }
  
  // fechar modal clicando fora
  (function modalOutside() {
    const modal = document.getElementById("modalLogin");
    if (!modal) return;
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) {
        try { modal.close(); } catch(e) {}
      }
    });
  })();
  