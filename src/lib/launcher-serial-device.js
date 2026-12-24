import { WebSerialDevice } from 'ayvajs';

/**
 * Serial device for SR6 / OSR2.
 *
 * Inside the portable .exe, the launcher serves the app on 127.0.0.1 and can
 * open the CH340 serial port itself. The app then talks to the device through
 * a local WebSocket (/api/serial): no Edge serial port dialog and no slow
 * device search. When the launcher bridge is not available (hosted site, dev
 * server, other serial adapter), it falls back to the normal Web Serial flow.
 */
export default class LauncherSerialDevice {
  _launcherConnected = false;

  _socket = null;

  _fallback = null;

  get connected () {
    if (this._launcherConnected) {
      return true;
    }

    return Boolean(this._fallback && this._fallback.connected);
  }

  async _launcherPort () {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return null;
    }

    const host = window.location.hostname;

    if (host !== '127.0.0.1' && host !== 'localhost') {
      return null;
    }

    try {
      const response = await fetch('/api/serial/status', { cache: 'no-store' });
      const type = response.headers.get('content-type') || '';

      if (!response.ok || type.indexOf('application/json') !== 0) {
        return null;
      }

      const data = await response.json();

      return data && data.available && data.port ? data : null;
    } catch (error) {
      return null;
    }
  }

  _connectSocket () {
    return new Promise((resolve, reject) => {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const socket = new WebSocket(`${protocol}://${window.location.host}/api/serial`);
      let settled = false;

      const timer = setTimeout(() => {
        if (settled) {
          return;
        }

        settled = true;

        try {
          socket.close();
        } catch (error) {
          /* Ignore. */
        }

        reject(new Error('Serial bridge timeout.'));
      }, 3000);

      socket.onopen = () => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(timer);
        this._socket = socket;
        this._launcherConnected = true;
        resolve();
      };

      socket.onerror = () => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(timer);
        reject(new Error('Serial bridge error.'));
      };

      socket.onclose = () => {
        clearTimeout(timer);

        if (!settled) {
          settled = true;
          reject(new Error('Serial bridge closed.'));
          return;
        }

        if (this._socket === socket) {
          this._socket = null;
          this._launcherConnected = false;
        }
      };
    });
  }

  async requestConnection () {
    const launcherPort = await this._launcherPort();

    if (launcherPort) {
      try {
        await this._connectSocket();
        return;
      } catch (error) {
        /* Fall back to Web Serial below. */
      }
    }

    const fallback = new WebSerialDevice();

    this._fallback = fallback;

    await fallback.requestConnection();
  }

  disconnect () {
    if (this._socket) {
      const socket = this._socket;

      this._socket = null;
      this._launcherConnected = false;

      try {
        socket.close();
      } catch (error) {
        /* Ignore. */
      }
    }

    if (this._fallback) {
      this._fallback.disconnect();
    }
  }

  write (output) {
    if (this._socket && this._socket.readyState === 1) {
      this._socket.send(output);
      return;
    }

    if (this._fallback) {
      this._fallback.write(output);
      return;
    }

    throw new Error('No device connected.');
  }
}
