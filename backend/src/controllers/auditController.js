const { getLogs } = require('../db/database');

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await getLogs();
    res.json(logs);
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ error: 'No se pudo obtener el historial de auditoría' });
  }
};
