const sftp = require('../utils/sftpClient');
const path = require('path');

exports.connect = async (req, res) => {
  const { host, port, username, password, privateKey } = req.body;

  try {
    const config = {
      host,
      port: port || 22,
      username,
    };

    if (password) config.password = password;
    if (privateKey) config.privateKey = privateKey;

    await sftp.connect(config);
    res.json({ message: 'Conectado exitosamente al servidor SFTP' });
  } catch (error) {
    console.error('Connection error:', error);
    res.status(401).json({ error: 'Error de autenticación o timeout', details: error.message });
  }
};

exports.disconnect = async (req, res) => {
  try {
    await sftp.disconnect();
    res.json({ message: 'Desconectado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al desconectar', details: error.message });
  }
};

exports.listDirectory = async (req, res) => {
  const { dirPath = '/' } = req.query;

  try {
    const files = await sftp.list(dirPath);
    
    const result = files.map(file => ({
      name: file.name,
      path: dirPath === '/' ? `/${file.name}` : `${dirPath}/${file.name}`,
      isDirectory: file.type === 'd',
    })).sort((a, b) => b.isDirectory - a.isDirectory || a.name.localeCompare(b.name));

    res.json({ files: result, currentPath: dirPath });
  } catch (error) {
    console.error('Error listing remote directory:', error);
    res.status(500).json({ error: 'Error listando directorio remoto', details: error.message });
  }
};

exports.readFile = async (req, res) => {
  const { filePath } = req.query;

  if (!filePath) {
    return res.status(400).json({ error: 'Falta el parámetro filePath' });
  }

  try {
    const content = await sftp.get(filePath);
    res.json({ content });
  } catch (error) {
    console.error('Error reading remote file:', error);
    res.status(500).json({ error: 'No se pudo leer el archivo remoto', details: error.message });
  }
};
