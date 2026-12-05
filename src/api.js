// En desarrollo, si no se define VITE_API_URL, se usa '/api' y el proxy de
// vite.config.js redirige al backend local. En produccion (Netlify), se debe
// definir VITE_API_URL con la URL publica del backend (Render), sin slash final.
const API_URL = import.meta.env.VITE_API_URL || '';
const BASE = `${API_URL}/api`;

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Error ${res.status}`);
  }
  return res.json();
}

export const api = {
  getClients: () => fetch(`${BASE}/clients`).then(handle),
  getInvoices: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${BASE}/invoices${qs ? `?${qs}` : ''}`).then(handle);
  },
  getResumen: () => fetch(`${BASE}/invoices/resumen`).then(handle),
  runReminders: (clienteId) =>
    fetch(`${BASE}/reminders/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clienteId ? { clienteId } : {}),
    }).then(handle),
  getEmailSettings: () => fetch(`${BASE}/settings/email`).then(handle),
  saveEmailSettings: (data) =>
    fetch(`${BASE}/settings/email`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handle),
  testEmailSettings: () => fetch(`${BASE}/settings/email/test`, { method: 'POST' }).then(handle),
};
