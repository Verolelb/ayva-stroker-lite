/* global __APP_VERSION__ */
/**
 * Update check for the app and the Windows launcher.
 *
 * In the exe, the launcher answers /api/update/check from GitHub and can
 * download and restart on /api/update/install. In a normal browser, the app
 * asks the GitHub API directly and opens the release download page.
 */

const REPOSITORY = 'Verolelb/ayva-stroker-lite';
const RELEASES_API = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;

export const APP_VERSION = typeof __APP_VERSION__ === 'undefined' ? '0.0.0' : __APP_VERSION__;

function parseVersion (value) {
  return String(value || '')
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map((part) => parseInt(part, 10) || 0);
}

export function compareVersions (a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  const length = Math.max(left.length, right.length);

  for (let i = 0; i < length; i++) {
    const diff = (left[i] || 0) - (right[i] || 0);

    if (diff !== 0) {
      return diff > 0 ? 1 : -1;
    }
  }

  return 0;
}

async function fetchWithTimeout (url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { cache: 'no-store', ...options, signal: controller.signal });

    return response;
  } catch (error) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function checkFromLauncher () {
  const response = await fetchWithTimeout('/api/update/check', {}, 6000);

  if (!response || !response.ok) {
    return null;
  }

  const type = response.headers.get('content-type') || '';

  if (type.indexOf('application/json') !== 0) {
    return null;
  }

  try {
    const data = await response.json();

    return data && data.launcher ? data : null;
  } catch (error) {
    return null;
  }
}

async function checkFromGitHub () {
  const response = await fetchWithTimeout(RELEASES_API, {
    headers: { Accept: 'application/vnd.github+json' },
  }, 4000);

  if (!response || !response.ok) {
    return { ok: false, current: APP_VERSION };
  }

  try {
    const release = await response.json();
    const latest = String(release.tag_name || '').replace(/^v/i, '');
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const asset = assets.find((item) => /^AyvaStrokerLite.*\.exe$/i.test(item.name || ''));

    if (!latest) {
      return { ok: false, current: APP_VERSION };
    }

    return {
      ok: true,
      launcher: false,
      current: APP_VERSION,
      latest,
      available: compareVersions(latest, APP_VERSION) > 0,
      url: asset ? asset.browser_download_url : '',
      name: asset ? asset.name : '',
      page: release.html_url || '',
    };
  } catch (error) {
    return { ok: false, current: APP_VERSION };
  }
}

export async function checkForUpdates () {
  const fromLauncher = await checkFromLauncher();

  if (fromLauncher) {
    return fromLauncher;
  }

  return checkFromGitHub();
}

export async function installNativeUpdate () {
  const response = await fetchWithTimeout('/api/update/install', { method: 'POST' }, 180000);

  if (!response || !response.ok) {
    return { ok: false };
  }

  try {
    return await response.json();
  } catch (error) {
    return { ok: false };
  }
}
