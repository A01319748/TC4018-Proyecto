const fs = require('fs/promises');
const path = require('path');

exports.listDirectory = async (req, res) => {
  const { dirPath } = req.query;

  if (!dirPath) {
    return res.status(400).json({ error: 'Falta el parámetro dirPath' });
  }

  try {
    const absolutePath = path.resolve(dirPath);
    const files = await fs.readdir(absolutePath, { withFileTypes: true });

    const result = files.map(file => ({
      name: file.name,
      path: path.join(absolutePath, file.name),
      isDirectory: file.isDirectory(),
    })).sort((a, b) => b.isDirectory - a.isDirectory || a.name.localeCompare(b.name));

    res.json({ files: result, currentPath: absolutePath });
  } catch (error) {
    console.error('Error listing local directory:', error);
    res.status(500).json({ error: 'No se pudo leer el directorio local', details: error.message });
  }
};

exports.readFile = async (req, res) => {
  const { filePath } = req.query;

  if (!filePath) {
    return res.status(400).json({ error: 'Falta el parámetro filePath' });
  }

  try {
    const absolutePath = path.resolve(filePath);
    const content = await fs.readFile(absolutePath, 'utf8');
    res.json({ content });
  } catch (error) {
    console.error('Error reading local file:', error);
    res.status(500).json({ error: 'No se pudo leer el archivo local', details: error.message });
  }
};
