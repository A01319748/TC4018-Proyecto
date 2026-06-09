import React, { useState, useEffect } from 'react';
import api from '../api';
import { RefreshCw } from 'lucide-react';

const AuditDashboard = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit/logs');
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="glass-panel" style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0, fontWeight: 600 }}>Bitácora de Auditoría</h2>
        <button className="btn btn-secondary" onClick={fetchLogs} disabled={loading}>
          <RefreshCw size={16} /> Refrescar
        </button>
      </div>

      <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '1rem', color: 'var(--text-color-muted)', fontWeight: 500 }}>ID</th>
              <th style={{ padding: '1rem', color: 'var(--text-color-muted)', fontWeight: 500 }}>Fecha / Hora</th>
              <th style={{ padding: '1rem', color: 'var(--text-color-muted)', fontWeight: 500 }}>Usuario</th>
              <th style={{ padding: '1rem', color: 'var(--text-color-muted)', fontWeight: 500 }}>Archivo</th>
              <th style={{ padding: '1rem', color: 'var(--text-color-muted)', fontWeight: 500 }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Cargando logs...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-color-muted)' }}>No hay eventos registrados.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>#{log.id}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{log.user_id}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>{log.filename}</td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                    <span className={`badge ${log.result === 'PASS' ? 'badge-pass' : 'badge-danger'}`} 
                          style={log.result === 'PASS' ? { background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.3)'} : {}}>
                      {log.result}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditDashboard;
