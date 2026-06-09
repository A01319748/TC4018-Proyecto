const Client = require('ssh2-sftp-client');

class SftpManager {
  constructor() {
    this.client = new Client();
    this.isConnected = false;
  }

  async connect(config) {
    if (this.isConnected) {
      await this.disconnect();
    }
    
    // Configuración estricta de timeout
    const finalConfig = {
      ...config,
      readyTimeout: 10000,
    };

    try {
      await this.client.connect(finalConfig);
      this.isConnected = true;
      return true;
    } catch (err) {
      this.isConnected = false;
      throw new Error(`SFTP Connection Error: ${err.message}`);
    }
  }

  async disconnect() {
    if (this.isConnected) {
      await this.client.end();
      this.isConnected = false;
    }
  }

  async list(remotePath) {
    if (!this.isConnected) throw new Error('No hay conexión SFTP activa');
    return await this.client.list(remotePath);
  }

  async get(remotePath) {
    if (!this.isConnected) throw new Error('No hay conexión SFTP activa');
    const buffer = await this.client.get(remotePath);
    return buffer.toString('utf8');
  }
}

// Instancia global (para el MVP, asumimos una única sesión por servidor)
// En un sistema multiusuario esto iría ligado a la sesión del usuario.
const sftpManager = new SftpManager();

module.exports = sftpManager;
