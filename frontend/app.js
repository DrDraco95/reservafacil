const API_URL = "http://localhost:3000";

const $ = (selector) => document.querySelector(selector);
const authView = $("#auth-view");
const appView = $("#app-view");
const messageBox = $("#message");

let currentUser = null;
let token = null;
let spaces = [];
let bookings = [];

function notify(message, isError = false) {
  messageBox.textContent = message;
  messageBox.style.display = "block";
  messageBox.className = isError ? "error" : "success";
  window.setTimeout(() => { messageBox.style.display = "none"; }, 3500);
}

function getSession() {
  token = sessionStorage.getItem("rf_token");
  const rawUser = sessionStorage.getItem("rf_user");
  currentUser = rawUser ? JSON.parse(rawUser) : null;
}

function saveSession(user, accessToken) {
  currentUser = user;
  token = accessToken;
  sessionStorage.setItem("rf_token", accessToken);
  sessionStorage.setItem("rf_user", JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem("rf_token");
  sessionStorage.removeItem("rf_user");
  currentUser = null;
  token = null;
  renderAuth();
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const detail = data?.message || data?.error || `Error HTTP ${response.status}`;
    throw new Error(detail);
  }
  return data;
}

function renderAuth() {
  authView.classList.remove("hidden");
  appView.classList.add("hidden");
  $("#session-area").innerHTML = "";
}

function renderApp() {
  authView.classList.add("hidden");
  appView.classList.remove("hidden");
  $("#welcome-title").textContent = `¡Hola, ${currentUser.nombre || currentUser.name || currentUser.email}!`;
  $("#welcome-subtitle").textContent = "Administra espacios y reservas desde tu cuenta.";
  const role = currentUser.role || "CLIENTE";
  $("#role-pill").textContent = role;
  $("#admin-panel").classList.toggle("hidden", role !== "ADMIN");
  $("#booking-panel").classList.toggle("hidden", role === "ADMIN");
  $("#bookings-heading").textContent = role === "ADMIN" ? "Todas las reservas" : "Mis reservas";
  $("#session-area").innerHTML = '<button id="logout-button" type="button">Cerrar sesión</button>';
  $("#logout-button").addEventListener("click", clearSession);
}

$("#show-login").addEventListener("click", () => {
  $("#login-form").classList.remove("hidden");
  $("#register-form").classList.add("hidden");
  $("#show-login").classList.add("active");
  $("#show-register").classList.remove("active");
});
$("#show-register").addEventListener("click", () => {
  $("#register-form").classList.remove("hidden");
  $("#login-form").classList.add("hidden");
  $("#show-register").classList.add("active");
  $("#show-login").classList.remove("active");
});

$("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const body = {
    nombre: form.get("nombre").trim(),
    email: form.get("email").trim().toLowerCase(),
    password: form.get("password"),
    role: "CLIENTE"
  };
  try {
    const result = await api("/register", { method: "POST", body: JSON.stringify(body) });
    saveSession(result.user, result.accessToken);
    renderApp();
    await loadData();
    notify("Cuenta creada correctamente.");
  } catch (error) { notify(error.message, true); }
});

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const result = await api("/login", {
      method: "POST",
      body: JSON.stringify({ email: form.get("email").trim().toLowerCase(), password: form.get("password") })
    });
    saveSession(result.user, result.accessToken);
    renderApp();
    await loadData();
    notify("Sesión iniciada.");
  } catch (error) { notify("No fue posible iniciar sesión. Verifica tus datos.", true); }
});

async function loadData() {
  try {
    spaces = await api("/espacios");
    const allBookings = await api("/reservas");
    bookings = currentUser.role === "ADMIN"
      ? allBookings
      : allBookings.filter(item => Number(item.userId) === Number(currentUser.id));
    renderSpaces();
    renderBookings();
  } catch (error) { notify(error.message, true); }
}

function renderSpaces() {
  const activeSpaces = spaces.filter(space => space.activo);
  $("#spaces-list").innerHTML = activeSpaces.length
    ? activeSpaces.map(space => `<article class="card"><h3>${escapeHtml(space.nombre)}</h3><p>${escapeHtml(space.descripcion || "Sin descripción")}</p><p class="muted">Capacidad: ${space.capacidad} personas</p></article>`).join("")
    : "<p>No hay espacios disponibles.</p>";
  $("#space-select").innerHTML = activeSpaces.map(space =>
    `<option value="${space.id}">${escapeHtml(space.nombre)} — ${space.capacidad} personas</option>`
  ).join("");
}

function renderBookings() {
  const list = $("#bookings-list");
  if (!bookings.length) { list.innerHTML = "<p class='muted'>Todavía no hay reservas.</p>"; return; }
  list.innerHTML = bookings.map(item => {
    const space = spaces.find(s => Number(s.id) === Number(item.espacioId));
    const canCancel = item.estado === "ACTIVA";
    return `<div class="booking">
      <div><strong>${escapeHtml(space?.nombre || "Espacio")}</strong>
      <div class="muted">${item.fecha} · ${item.horaInicio} a ${item.horaFin} · ${item.estado}</div></div>
      ${canCancel && currentUser.role !== "ADMIN" ? `<button class="danger" data-cancel="${item.id}">Cancelar</button>` : ""}
    </div>`;
  }).join("");
  list.querySelectorAll("[data-cancel]").forEach(button => {
    button.addEventListener("click", () => cancelBooking(button.dataset.cancel));
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

$("#space-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (currentUser.role !== "ADMIN") return notify("Acción exclusiva de ADMIN.", true);
  const form = new FormData(event.currentTarget);
  try {
    await api("/espacios", { method: "POST", body: JSON.stringify({
      nombre: form.get("nombre").trim(),
      capacidad: Number(form.get("capacidad")),
      descripcion: form.get("descripcion").trim(),
      activo: true
    })});
    event.currentTarget.reset();
    await loadData();
    notify("Espacio registrado.");
  } catch (error) { notify(error.message, true); }
});

$("#booking-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (currentUser.role !== "CLIENTE") return notify("Solo CLIENTE puede reservar.", true);
  const form = new FormData(event.currentTarget);
  const data = {
    espacioId: Number(form.get("espacioId")),
    fecha: form.get("fecha"),
    horaInicio: form.get("horaInicio"),
    horaFin: form.get("horaFin")
  };
  const validation = validateBooking(data);
  if (validation) return notify(validation, true);

  try {
    await api("/reservas", { method: "POST", body: JSON.stringify({
      ...data,
      userId: currentUser.id,
      estado: "ACTIVA",
      creadaEn: new Date().toISOString()
    })});
    event.currentTarget.reset();
    await loadData();
    notify("Reserva creada correctamente.");
  } catch (error) { notify(error.message, true); }
});

function validateBooking(data) {
  const space = spaces.find(s => Number(s.id) === data.espacioId);
  if (!space || !space.activo) return "El espacio no existe o está inactivo.";
  if (!data.fecha || !data.horaInicio || !data.horaFin) return "Completa todos los datos.";
  const start = new Date(`${data.fecha}T${data.horaInicio}:00`);
  const end = new Date(`${data.fecha}T${data.horaFin}:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Fecha u hora inválida.";
  if (start <= new Date()) return "No se permiten reservas en fechas u horas pasadas.";
  if (end <= start) return "La hora final debe ser posterior a la hora inicial.";
  const overlap = bookings.some(item =>
    Number(item.espacioId) === data.espacioId &&
    item.fecha === data.fecha &&
    item.estado === "ACTIVA" &&
    data.horaInicio < item.horaFin &&
    data.horaFin > item.horaInicio
  );
  if (overlap) return "El espacio ya tiene una reserva activa en ese horario.";
  return "";
}

async function cancelBooking(id) {
  const booking = bookings.find(item => String(item.id) === String(id));
  if (!booking || Number(booking.userId) !== Number(currentUser.id)) {
    return notify("No puedes cancelar una reserva que no te pertenece.", true);
  }
  if (!confirm("¿Deseas cancelar esta reserva?")) return;
  try {
    await api(`/reservas/${id}`, { method: "PATCH", body: JSON.stringify({ estado: "CANCELADA" }) });
    await loadData();
    notify("Reserva cancelada.");
  } catch (error) { notify(error.message, true); }
}

getSession();
if (currentUser && token) {
  renderApp();
  loadData();
} else {
  renderAuth();
}
