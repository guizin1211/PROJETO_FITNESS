/* =========================
   storage.js – Adaptado para FitDesk
   Repositório local + seed de treinos
   ========================= */

/** Chaves usadas no localStorage (um pequeno “schema” do front) */
const DB_KEYS = {
  treinos: 'fitdesk_treinos', // Recursos viram Treinos
  reservas: 'fitdesk_reservas',
  usuarios: 'fitdesk_usuarios'
};

/** Repositório minimalista para manipular arrays no localStorage */
const repo = {
  get(key){
    // Lê a coleção; se não existir, retorna array vazio
    return JSON.parse(localStorage.getItem(key) || '[]');
  },
  set(key, arr){
    localStorage.setItem(key, JSON.stringify(arr));
  },
  push(key, item){
    const arr = repo.get(key);
    arr.push(item);
    repo.set(key, arr);
    return item;
  },
  updateById(key, id, updater){
    const arr = repo.get(key);
    const ix = arr.findIndex(x => x.id === id);
    if (ix >= 0) {
      arr[ix] = updater(arr[ix]);
      repo.set(key, arr);
      return arr[ix];
    }
    return null;
  },
  deleteById(key, id){
    let arr = repo.get(key);
    const originalLength = arr.length;
    arr = arr.filter(x => x.id !== id);
    if (arr.length < originalLength) {
      repo.set(key, arr);
      return true;
    }
    return false;
  }
};

/** SPRINT 3: dados iniciais (seed) — executa uma única vez por navegador */
function seedSeNecessario(){
  if(!localStorage.getItem(DB_KEYS.treinos)){
    repo.set(DB_KEYS.treinos, [
      { id: 1, nome: 'Treino de Força (Musculação)', tipo: 'Sala de Pesos',  status: 'ativo' },
      { id: 2, nome: 'Treino Cardio (Esteira/Bike)', tipo: 'Sala de Cardio', status: 'ativo' },
      { id: 3, nome: 'Aula de Yoga', tipo: 'Estúdio 1', status: 'ativo' },
      { id: 4, nome: 'Aula de Spinning', tipo: 'Estúdio 2',  status: 'ativo' }
    ]);
  }
  if(!localStorage.getItem(DB_KEYS.reservas)) repo.set(DB_KEYS.reservas, []);
  if(!localStorage.getItem(DB_KEYS.usuarios)) repo.set(DB_KEYS.usuarios, []);
}

/** Mapa id->nome de treinos (evita ficar procurando a cada render) */
function mapTreinos(){
  return Object.fromEntries(repo.get(DB_KEYS.treinos).map(r => [r.id, r.nome]));
}

/** Preenche o <select> dinamicamente com os treinos do “banco” */
function popularTreinos(){
  const sel = document.getElementById('treinoSelect'); // ID do Fitness
  if(!sel) return;
  const treinos = repo.get(DB_KEYS.treinos).filter(t => t.status === 'ativo');
  sel.innerHTML = '<option value="">Selecione o Treino...</option>' + treinos
    .map(t => `<option value="${t.id}">${t.nome} (${t.tipo})</option>`)
    .join('');
}

/** Carrega o histórico de reservas da “base” para a UI */
function carregarHistorico(){
  const ul = document.getElementById('minhasReservas'); // ID do Fitness
  if(!ul) return;
  ul.innerHTML = '';
  const treinosMap = mapTreinos();
  
  // Ordena por data/hora
  const reservas = repo.get(DB_KEYS.reservas);
  reservas.sort((a,b) => (a.data + a.horaInicio).localeCompare(b.data + b.horaInicio));
  
  reservas.forEach(r => {
    renderItemReservaPersistida(r, treinosMap);
  });
  
  // Atualiza o próximo treino
  const proximoTreinoText = document.getElementById("proximoTreino");
  const proximo = reservas.find(r => r.status !== 'cancelada');
  if (proximo && proximoTreinoText) {
    const nomeTreino = treinosMap[proximo.treinoId] || proximo.treinoId;
    proximoTreinoText.textContent = `${nomeTreino} — ${formatDate(proximo.data)} ${proximo.horaInicio}`;
  } else if (proximoTreinoText) {
    proximoTreinoText.textContent = "Nenhum treino agendado";
  }
}

// Funções de inicialização
document.addEventListener('DOMContentLoaded', () => {
  seedSeNecessario();
  popularTreinos();
  carregarHistorico();
});

// Helpers (do script.js original do Fitness)
function formatDate(d) {
  if (!d) return "";
  const [y,m,day] = d.split("-");
  return `${day}/${m}`;
}

function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

// O renderItemReservaPersistida será implementado no script.js, mas precisa ser global
// para ser chamado aqui.
// function renderItemReservaPersistida(r, treinosMap) { ... }
