const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function buildHeaders(token, extra = {}) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders(token),
    body: body ? JSON.stringify(body) : undefined,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail = payload?.detail || `Error HTTP ${response.status}`;
    throw new Error(detail);
  }

  return payload;
}

export function loginDoctor(correo, contrasena) {
  return request('/auth/login', { method: 'POST', body: { correo, contrasena } });
}

export function registerDoctor(nombre, correo, contrasena) {
  return request('/auth/register', { method: 'POST', body: { nombre, correo, contrasena } });
}

export function getMyProfile(token) {
  return request('/auth/me', { token });
}

export function getPacientes(token) {
  return request('/pacientes/', { token });
}

export function createPaciente(token, data) {
  return request('/pacientes/', { method: 'POST', token, body: data });
}

export function getCitas(token) {
  return request('/citas/', { token });
}

export function createCita(token, data) {
  return request('/citas/', { method: 'POST', token, body: data });
}

export function getReportesPaciente(token, id_paciente) {
  return request(`/reportes/paciente/${id_paciente}`, { token });
}

export { API_BASE_URL };