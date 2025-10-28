/* FitDesk — comportamento do dashboard e login modal
   - validação do formulário
   - listagem de agendamentos com persistência local
   - prevenção de treinos duplicados
   - modal de login (com fallback caso browser não suporte <dialog>)
*/

document.addEventListener("DOMContentLoaded", () => {
  // ---------- LOGIN ----------
  const modal = document.getElementById("modalLogin");
  const loginForm = document.getElementById("loginForm");

  // Função global para abrir o modal de login
  window.abrirLogin = function abrirLogin() {
    const m = document.getElementById("modalLogin");
    if (!m) return;
    if (typeof m.showModal === "function") {
      try { m.showModal(); return; } catch (e) {}
    }
    m.style.display = "block";
  };

  function fecharLogin() {
    const m = document.getElementById("modalLogin");
    if (!m) return;
    if (typeof m.close === "function") {
      try { m.close(); return; } catch (e) {}
    }
    m.style.display = "none";
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (ev) => {
      ev.preventDefault();

      const emailInput = loginForm.querySelector('input[type="email"]');
      const passInput = loginForm.querySelector('input[type="password"]');

      if (!emailInput.value.trim() || !passInput.value.trim()) {
        alert("Preencha email e senha.");
        return;
      }

      localStorage.setItem("fitdesk_user", JSON.stringify({ email: emailInput.value.trim() }));
      fecharLogin();
      alert("Bem-vindo(a)! Você entrou com sucesso.");
    });

    // Fechar clicando fora
    modal?.addEventListener("click", (ev) => {
      if (ev.target === modal) fecharLogin();
    });
  }

  // ---------- DASHBOARD ----------
  const form = document.getElementById("formAgendar");
  if (!form) return;

  const selectTreino = document.getElementById("treinoSelect");
  const dataInput = document.getElementById("dataInput");
  const inicioInput = document.getElementById("inicioInput");
  const fimInput = document.getElementById("fimInput");
  const obsInput = document.getElementById("obsInput");
  const reservasList = document.getElementById("minhasReservas");
  const proximoTreinoText = document.getElementById("proximoTreino");

  let reservas = JSON.parse(localStorage.getItem("fitdesk_reservas") || "[]");
  renderReservas();

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();

    let valido = true;
    [selectTreino, dataInput, inicioInput, fimInput].forEach(el => el.style.borderColor = "");

    if (!selectTreino.value) { selectTreino.style.borderColor = "#ef4444"; valido = false; }
    if (!dataInput.value) { dataInput.style.borderColor = "#ef4444"; valido = false; }
    if (!inicioInput.value) { inicioInput.style.borderColor = "#ef4444"; valido = false; }
    if (!fimInput.value) { fimInput.style.borderColor = "#ef4444"; valido = false; }

    if (!valido) {
      alert("Preencha os campos obrigatórios.");
      return;
    }

    if (inicioInput.value >= fimInput.value) {
      alert("O horário final deve ser depois do inicial.");
      return;
    }

    // Verificação de treino duplicado
    const treinoDuplicado = reservas.some(r =>
      r.treino === selectTreino.value &&
      r.data === dataInput.value &&
      r.inicio === inicioInput.value &&
      r.fim === fimInput.value
    );

    if (treinoDuplicado) {
      alert("⚠️ Esse treino já foi cadastrado! Escolha outro horário ou tipo de treino.");
      return;
    }

    const nova = {
      id: Date.now(),
      treino: selectTreino.value,
      data: dataInput.value,
      inicio: inicioInput.value,
      fim: fimInput.value,
      obs: obsInput.value.trim()
    };

    reservas.push(nova);
    localStorage.setItem("fitdesk_reservas", JSON.stringify(reservas));
    renderReservas();
    form.reset();
    alert("✅ Treino cadastrado com sucesso!");
  });

  function renderReservas() {
    reservasList.innerHTML = "";

    if (reservas.length === 0) {
      reservasList.innerHTML = "<p>Você ainda não possui treinos agendados.</p>";
      proximoTreinoText.textContent = "Nenhum treino agendado";
      return;
    }

    reservas
      .sort((a, b) => new Date(a.data + "T" + a.inicio) - new Date(b.data + "T" + b.inicio))
      .forEach(r => {
        const li = document.createElement("li");
        li.className = "reserva-item";
        li.innerHTML = `
          <strong>${r.treino}</strong><br>
          ${r.data} — ${r.inicio} às ${r.fim}<br>
          <small>${r.obs || ""}</small>
          <button class="btnExcluir" data-id="${r.id}">Excluir</button>
        `;
        reservasList.appendChild(li);
      });

    const proximo = reservas[0];
    proximoTreinoText.textContent = `${proximo.treino} em ${proximo.data} às ${proximo.inicio}`;

    document.querySelectorAll(".btnExcluir").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.id);
        reservas = reservas.filter(r => r.id !== id);
        localStorage.setItem("fitdesk_reservas", JSON.stringify(reservas));
        renderReservas();
      });
    });
  }
});
