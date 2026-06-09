import React from 'react';
import { AlertTriangle, CheckCircle, Copy, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

const DiagnosticAlert = ({ diagnostic }) => {
  if (!diagnostic) return null;

  const isPass = diagnostic.status === 'PASS';

  const handleCopy = () => {
    if (diagnostic.suggestions) {
      navigator.clipboard.writeText(diagnostic.suggestions);
    }
  };

  return (
    <div className={clsx('diagnostic-panel glass-panel', isPass ? 'panel-pass' : 'panel-fail')}>
      <div className="diagnostic-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isPass ? (
            <CheckCircle size={24} className="text-success" />
          ) : (
            <AlertTriangle size={24} className="text-danger" />
          )}
          <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>
            {isPass ? 'Análisis Aprobado' : 'Problemas Detectados'}
          </span>
        </div>
        {!isPass && (
          <span className="badge badge-danger">
            Líneas Afectadas: {diagnostic.affectedLines?.join(', ') || 'Varias'}
          </span>
        )}
      </div>

      <div className="diagnostic-body">
        {isPass ? (
          <p style={{ color: 'var(--text-color-muted)' }}>
            El archivo cumple con los estándares de calidad y seguridad. Puedes proceder con el despliegue.
          </p>
        ) : (
          <>
            <div className="root-cause">
              <AlertCircle size={16} />
              <strong>Causa Raíz:</strong> {diagnostic.rootCause}
            </div>

            {diagnostic.suggestions && (
              <div className="suggestions-block">
                <div className="suggestions-header">
                  <span>Sugerencia de Corrección</span>
                  <button className="btn-icon" onClick={handleCopy} title="Copiar código">
                    <Copy size={16} />
                  </button>
                </div>
                <pre className="code-block">
                  <code>{diagnostic.suggestions}</code>
                </pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DiagnosticAlert;
