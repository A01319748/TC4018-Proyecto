import React, { useState } from 'react';

const ConnectionModal = ({ onConnect, onClose }) => {
  const [localPath, setLocalPath] = useState('');
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('2222');
  const [username, setUsername] = useState('foo');
  const [password, setPassword] = useState('pass');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await onConnect({ localPath, host, port: parseInt(port), username, password });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel">
        <h2 className="modal-title">Configurar Entorno</h2>
        
        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-color-muted)' }}>1. Entorno Local</h3>
          <div className="form-group">
            <label className="form-label">Ruta Base Local</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="/Users/miusuario/proyecto"
              value={localPath}
              onChange={(e) => setLocalPath(e.target.value)}
              required
            />
          </div>

          <h3 style={{ margin: '1.5rem 0 1rem', color: 'var(--text-color-muted)' }}>2. Servidor Remoto (SFTP)</h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Host</label>
              <input type="text" className="form-input" value={host} onChange={(e) => setHost(e.target.value)} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Puerto</label>
              <input type="number" className="form-input" value={port} onChange={(e) => setPort(e.target.value)} required />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Usuario</label>
            <input type="text" className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            {onClose && (
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                Cancelar
              </button>
            )}
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Conectando...' : 'Conectar y Explorar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConnectionModal;
