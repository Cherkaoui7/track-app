import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const getBaseHttpUrl = () => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

    if (/^https?:\/\//.test(apiBase)) {
        return apiBase.replace(/\/api$/, '');
    }

    if (typeof window !== 'undefined') {
        return window.location.origin;
    }

    return 'http://localhost';
};

const getWsHost = () => {
    return import.meta.env.VITE_REVERB_HOST || (typeof window !== 'undefined' ? window.location.hostname : 'localhost');
};

const getWsPort = () => {
    const explicitPort = import.meta.env.VITE_REVERB_PORT;
    if (explicitPort) {
        return Number(explicitPort);
    }

    if (typeof window !== 'undefined') {
        if (window.location.port) {
            return Number(window.location.port);
        }

        return window.location.protocol === 'https:' ? 443 : 80;
    }

    return 80;
};

const useTls = () => (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https';

const buildAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: getWsHost(),
    wsPort: getWsPort(),
    wssPort: getWsPort(),
    forceTLS: useTls(),
    enabledTransports: ['ws', 'wss'],
    authEndpoint: `${getBaseHttpUrl()}/broadcasting/auth`,
    auth: {
        headers: buildAuthHeaders(),
    },
});

export const syncEchoAuth = () => {
    const headers = buildAuthHeaders();

    echo.options.auth = {
        ...(echo.options.auth || {}),
        headers,
    };

    const connectorAuth = echo.connector?.pusher?.config?.auth;
    if (connectorAuth) {
        connectorAuth.headers = headers;
    }
};

export default echo;
