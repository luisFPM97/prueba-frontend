import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import EmailSettings from './EmailSettings.jsx';

const ESTADO_LABELS = {
  pendiente: 'Pendiente',
  primerrecordatorio: 'Primer recordatorio',
  segundorecordatorio: 'Segundo recordatorio',
  desactivado: 'Desactivado',
  pagado: 'Pagado',
};

const ESTADO_CLASS = {
  pendiente: 'badge badge-gray',
  primerrecordatorio: 'badge badge-amber',
  segundorecordatorio: 'badge badge-orange',
  desactivado: 'badge badge-red',
  pagado: 'badge badge-green',
};

function formatMoney(n) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('es-CO');
}

export default function App() {
  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [resumen, setResumen] = useState([]);
  const [filtroCliente, setFiltroCliente] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState(null);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [c, i, r] = await Promise.all([api.getClients(), api.getInvoices(), api.getResumen()]);
      setClients(c);
      setInvoices(i);
      setResumen(r);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const facturasFiltradas = useMemo(() => {
    return invoices.filter((f) => {
      if (filtroCliente && f.cliente?._id !== filtroCliente) return false;
      if (filtroEstado && f.estado !== filtroEstado) return false;
      return true;
    });
  }, [invoices, filtroCliente, filtroEstado]);

  const resumenMap = useMemo(() => {
    const map = {};
    resumen.forEach((r) => {
      map[r._id] = r;
    });
    return map;
  }, [resumen]);

  async function handleRun() {
    setRunning(true);
    setError('');
    setLog(null);
    try {
      const result = await api.runReminders(filtroCliente || undefined);
      setLog(result);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Recordatorios de facturas</h1>
          <p className="subtitle">Monolegal · Panel de gestion de cobranza</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => setShowSettings(true)}>
            Configurar correo
          </button>
          <button className="btn-primary" onClick={handleRun} disabled={running}>
            {running ? 'Ejecutando…' : 'Ejecutar proceso de recordatorios'}
          </button>
        </div>
      </header>

      {showSettings && <EmailSettings onClose={() => setShowSettings(false)} />}

      {error && <div className="alert-error">{error}</div>}

      <section className="cards">
        {Object.keys(ESTADO_LABELS).map((estado) => (
          <div className="card" key={estado}>
            <span className={ESTADO_CLASS[estado]}>{ESTADO_LABELS[estado]}</span>
            <strong>{resumenMap[estado]?.total ?? 0}</strong>
            <small>{formatMoney(resumenMap[estado]?.monto ?? 0)}</small>
          </div>
        ))}
      </section>

      {log && (
        <section className="log">
          <h2>Resultado del ultimo proceso ({log.procesadas} factura(s) procesada(s))</h2>
          {log.resultados.length === 0 && <p>No habia facturas en primer o segundo recordatorio.</p>}
          <ul>
            {log.resultados.map((r) => (
              <li key={r.facturaId} className={r.exito ? 'log-ok' : 'log-error'}>
                {r.exito ? (
                  <>
                    Factura <b>{r.numero}</b> de <b>{r.cliente}</b>: correo "{r.asuntoCorreo}" enviado a {r.email}
                    {r.simulado ? ' (modo simulado, SMTP no configurado)' : ''} · estado {ESTADO_LABELS[r.estadoAnterior]} →{' '}
                    {ESTADO_LABELS[r.estadoNuevo]}
                  </>
                ) : (
                  <>
                    Error en factura <b>{r.numero}</b> de <b>{r.cliente}</b>: {r.error}
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="filters">
        <select value={filtroCliente} onChange={(e) => setFiltroCliente(e.target.value)}>
          <option value="">Todos los clientes</option>
          {clients.map((c) => (
            <option key={c._id} value={c._id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {Object.entries(ESTADO_LABELS).map(([valor, label]) => (
            <option key={valor} value={valor}>
              {label}
            </option>
          ))}
        </select>
        <button className="btn-secondary" onClick={loadAll} disabled={loading}>
          Refrescar
        </button>
      </section>

      <section className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Factura</th>
              <th>Cliente</th>
              <th>Email</th>
              <th>Monto</th>
              <th>Vencimiento</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {facturasFiltradas.map((f) => (
              <tr key={f._id}>
                <td>{f.numero}</td>
                <td>{f.cliente?.nombre}</td>
                <td>{f.cliente?.email}</td>
                <td>{formatMoney(f.monto)}</td>
                <td>{formatDate(f.fechaVencimiento)}</td>
                <td>
                  <span className={ESTADO_CLASS[f.estado]}>{ESTADO_LABELS[f.estado]}</span>
                </td>
              </tr>
            ))}
            {facturasFiltradas.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  {loading ? 'Cargando…' : 'Sin facturas para los filtros seleccionados.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
