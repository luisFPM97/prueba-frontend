import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function EmailSettings({ onClose }) {
  const [form, setForm] = useState({
    smtpHost: '',
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    smtpFrom: '',
  });
  const [passConfigured, setPassConfigured] = useState(false);
  const [status, setStatus] = useState('');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getEmailSettings().then((data) => {
      setForm((f) => ({ ...f, ...data, smtpPass: '' }));
      setPassConfigured(data.smtpPassConfigured);
    });
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setStatus('');
    try {
      const data = await api.saveEmailSettings(form);
      setPassConfigured(data.smtpPassConfigured);
      setForm((f) => ({ ...f, smtpPass: '' }));
      setStatus('Configuracion guardada.');
    } catch (err) {
      setStatus(`Error al guardar: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setStatus('');
    try {
      const result = await api.testEmailSettings();
      setStatus(result.mensaje);
    } catch (err) {
      setStatus(`Error al probar: ${err.message}`);
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Configuracion de correo (SMTP)</h2>
        <p className="modal-hint">
          Si dejas el servidor vacio, los correos se simulan (quedan en el log) en vez de enviarse de verdad.
        </p>

        <label>
          Servidor SMTP
          <input
            type="text"
            placeholder="smtp.gmail.com"
            value={form.smtpHost}
            onChange={(e) => update('smtpHost', e.target.value)}
          />
        </label>

        <div className="row-2">
          <label>
            Puerto
            <input
              type="number"
              value={form.smtpPort}
              onChange={(e) => update('smtpPort', e.target.value)}
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.smtpSecure}
              onChange={(e) => update('smtpSecure', e.target.checked)}
            />
            Conexion segura (SSL/TLS)
          </label>
        </div>

        <label>
          Usuario / correo
          <input
            type="text"
            placeholder="notificaciones@tuempresa.com"
            value={form.smtpUser}
            onChange={(e) => update('smtpUser', e.target.value)}
          />
        </label>

        <label>
          Contrasena {passConfigured && <small>(hay una guardada; deja en blanco para no cambiarla)</small>}
          <input
            type="password"
            placeholder={passConfigured ? '********' : ''}
            value={form.smtpPass}
            onChange={(e) => update('smtpPass', e.target.value)}
          />
        </label>

        <label>
          Remitente (nombre y correo)
          <input
            type="text"
            placeholder='Monolegal <notificaciones@tuempresa.com>'
            value={form.smtpFrom}
            onChange={(e) => update('smtpFrom', e.target.value)}
          />
        </label>

        {status && <div className="modal-status">{status}</div>}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={handleTest} disabled={testing}>
            {testing ? 'Probando…' : 'Probar conexion'}
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
