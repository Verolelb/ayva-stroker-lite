// TODO: Use an external library (such as useStorage in VueUse?)

class Storage {
  namespace = '';

  constructor (namespace) {
    this.namespace = namespace;
  }

  load (key) {
    const stored = localStorage.getItem(this.storageKey(key));

    if (stored !== null && stored !== undefined && stored !== 'undefined') {
      try {
        return JSON.parse(stored);
      } catch (error) {
        // Unreadable value (for example after an abrupt close): ignore it
        // instead of breaking the controls that read the setting.
        return null;
      }
    }

    return null;
  }

  save (key, item) {
    try {
      localStorage.setItem(this.storageKey(key), JSON.stringify(item));
    } catch (error) {
      // Storage full or unavailable: keep the app running without saving.
    }
  }

  storageKey (key) {
    return `${this.namespace}--${key}`;
  }

  remove (key) {
    localStorage.removeItem(this.storageKey(key));
  }
}

export default Storage;
