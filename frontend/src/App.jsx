import React, { useState, useEffect } from 'react';
import { Shield, Settings, Zap, Database, AlertCircle, Info, CheckCircle, Loader2 } from 'lucide-react';
import api from './api';
import ConnectionModal from './components/ConnectionModal';
import FileTree from './components/FileTree';
import DiffViewerComponent from './components/DiffViewer';
import DiagnosticAlert from './components/DiagnosticAlert';
import AuditDashboard from './components/AuditDashboard';

function App() {
  const [showModal, setShowModal] = useState(true);
  const [localFiles, setLocalFiles] = useState([]);
  const [remoteFiles, setRemoteFiles] = useState([]);
  const [localPath, setLocalPath] = useState('');
  
  const [activeLocalFile, setActiveLocalFile] = useState(null);
  const [activeRemoteFile, setActiveRemoteFile] = useState(null);
  
  const [localCode, setLocalCode] = useState('');
  const [remoteCode, setRemoteCode] = useState('');

  const [diagnostic, setDiagnostic] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  const [view, setView] = useState('auditor'); // 'auditor' | 'admin'
  const [toast, setToast] = useState(null); // { message, type }

  const showToast = (message, type = 'info', duration = 4000) => {
    setToast({ message, type });
    if (duration > 0) {
      setTimeout(() => setToast(null), duration);
    }
  };

  const handleConnect = async (config) => {
    // 1. Connect remote
    await api.post('/remote/connect', {
      host: config.host,
      port: config.port,
      username: config.username,
      password: config.password
    });
    
    // 2. Fetch remote files (en atmoz/sftp, el directorio subido desde docker-compose se monta en la carpeta /upload relativa a la raíz del usuario chrooteado)
    const remoteRes = await api.get('/remote/list?dirPath=/upload');
    setRemoteFiles(remoteRes.data.files);

    // 3. Fetch local files
    const localRes = await api.get(`/local/list?dirPath=${encodeURIComponent(config.localPath)}`);
    setLocalFiles(localRes.data.files);
    setLocalPath(localRes.data.currentPath);

    setShowModal(false);
  };

  const handleLocalFileSelect = async (file) => {
    setActiveLocalFile(file);
    setDiagnostic(null);
    try {
      const res = await api.get(`/local/read?filePath=${encodeURIComponent(file.path)}`);
      setLocalCode(res.data.content);
    } catch (err) {
      console.error(err);
      setLocalCode('Error reading file');
    }
  };

  const handleRemoteFileSelect = async (file) => {
    setActiveRemoteFile(file);
    setDiagnostic(null);
    try {
      const res = await api.get(`/remote/read?filePath=${encodeURIComponent(file.path)}`);
      setRemoteCode(res.data.content);
    } catch (err) {
      console.error(err);
      setRemoteCode('Error reading file');
    }
  };

  const handleEvaluate = async () => {
    if (!activeLocalFile || !activeRemoteFile) return;

    if (localCode === remoteCode) {
      showToast("No hay cambios entre el archivo local y remoto. No es necesario auditar.", "info");
      return;
    }

    setIsEvaluating(true);
    setDiagnostic(null);
    showToast("Auditando código con Google Gemini...", "loading", 0);

    try {
      const res = await api.post('/ai/evaluate', {
        localCode,
        remoteCode,
        filename: activeLocalFile.name
      });
      setDiagnostic(res.data);
      setToast(null); // Limpiar toast de carga
    } catch (err) {
      console.error("Error en evaluación IA:", err);
      showToast("Error 503: Servidor de IA sobrecargado o API Key inválida. Intenta nuevamente.", "error");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <>
      {showModal && <ConnectionModal onConnect={handleConnect} />}
      
      <header className="header">
        <div className="header-title">
          <Shield size={24} color="#3b82f6" />
          SafeCode Guardian
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* Botón "Oculto" (sin mucho estilo para que pase desapercibido) */}
          <button 
            style={{ background: 'none', border: 'none', color: 'var(--text-color-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => setView(view === 'auditor' ? 'admin' : 'auditor')}
          >
            <Database size={16} /> Admin Logs
          </button>
          
          <button className="btn btn-secondary" onClick={() => setShowModal(true)}>
            <Settings size={16} /> Configurar Conexión
          </button>
        </div>
      </header>

      <main className="main-content">
        {view === 'admin' ? (
          <AuditDashboard />
        ) : (
          <>
            {/* Explorador Local */}
            <div className="explorer-container glass-panel">
          <div className="explorer-header">
            Local Workspace
          </div>
          <div className="explorer-content">
            <FileTree 
              files={localFiles} 
              onFileSelect={handleLocalFileSelect} 
              activeFilePath={activeLocalFile?.path}
            />
          </div>
        </div>

        {/* Visor de Diferencias */}
        <div className="split-pane glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="diff-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <div><strong>Local:</strong> {activeLocalFile ? activeLocalFile.name : 'Ninguno seleccionado'}</div>
              <div><strong>Remoto:</strong> {activeRemoteFile ? activeRemoteFile.name : 'Ninguno seleccionado'}</div>
            </div>
            
            <button 
              className="btn" 
              onClick={handleEvaluate} 
              disabled={!activeLocalFile || !activeRemoteFile || isEvaluating}
              style={{ background: 'linear-gradient(to right, #8b5cf6, #3b82f6)' }}
            >
              <Zap size={16} /> {isEvaluating ? 'Auditando...' : 'Auditar Código con IA'}
            </button>
          </div>

          {diagnostic && (
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
              <DiagnosticAlert diagnostic={diagnostic} />
            </div>
          )}

          <div className="diff-content">
            {activeLocalFile || activeRemoteFile ? (
              <DiffViewerComponent 
                oldCode={remoteCode} // El remoto suele ser el "oldValue"
                newCode={localCode}  // El local suele ser el "newValue"
                oldFileName={activeRemoteFile?.path || 'N/A'}
                newFileName={activeLocalFile?.path || 'N/A'}
              />
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-color-muted)' }}>
                Selecciona un archivo local y uno remoto para compararlos.
              </div>
            )}
          </div>
        </div>

        {/* Explorador Remoto */}
        <div className="explorer-container glass-panel">
          <div className="explorer-header">
            Remote Server (SFTP)
          </div>
          <div className="explorer-content">
            <FileTree 
              files={remoteFiles} 
              onFileSelect={handleRemoteFileSelect} 
              activeFilePath={activeRemoteFile?.path}
            />
          </div>
        </div>
          </>
        )}
      </main>

      {/* Contenedor de Toasts */}
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            {toast.type === 'error' && <AlertCircle size={20} color="#ef4444" />}
            {toast.type === 'info' && <Info size={20} color="#3b82f6" />}
            {toast.type === 'success' && <CheckCircle size={20} color="#10b981" />}
            {toast.type === 'loading' && <Loader2 size={20} color="#8b5cf6" className="spin-icon" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
