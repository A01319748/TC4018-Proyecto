const express = require('express');
const cors = require('cors');
const localExplorer = require('./controllers/localExplorer');
const remoteExplorer = require('./controllers/remoteExplorer');
const aiAuditor = require('./controllers/aiAuditor');
const auditController = require('./controllers/auditController');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Rutas Locales
app.get('/api/local/list', localExplorer.listDirectory);
app.get('/api/local/read', localExplorer.readFile);

// Rutas Remotas
app.post('/api/remote/connect', remoteExplorer.connect);
app.get('/api/remote/list', remoteExplorer.listDirectory);
app.get('/api/remote/read', remoteExplorer.readFile);
app.post('/api/remote/disconnect', remoteExplorer.disconnect);

// IA Auditoría
app.post('/api/ai/evaluate', aiAuditor.evaluateCode);

// Logs Auditoría
app.get('/api/audit/logs', auditController.getAuditLogs);

app.listen(PORT, () => {
  console.log(`Backend de SafeCode Guardian corriendo en el puerto ${PORT}`);
});
