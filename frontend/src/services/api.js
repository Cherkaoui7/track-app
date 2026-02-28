import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const resolveAppOrigin = () => {
    if (/^https?:\/\//.test(API_BASE_URL)) {
        return API_BASE_URL.replace(/\/api$/, '');
    }

    if (typeof window !== 'undefined') {
        return window.location.origin;
    }

    return 'http://localhost';
};

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || '';
        const isAuthAttempt = url.endsWith('/login') || url.endsWith('/register');

        if (status === 401 && !isAuthAttempt) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export const authAPI = {
    csrf: () => axios.get(`${resolveAppOrigin()}/sanctum/csrf-cookie`, { withCredentials: true }),
    login: (email, password) => api.post('/login', { email, password }),
    register: (data) => api.post('/register', data),
    logout: () => api.post('/logout'),
    getUser: () => api.get('/user'),
};

export const ordersAPI = {
    list: (params) => api.get('/orders', { params }),
    get: (id) => api.get(`/orders/${id}`),
    create: (data) => api.post('/orders', data),
    update: (id, data) => api.put(`/orders/${id}`, data),
    updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
    delete: (id) => api.delete(`/orders/${id}`),
};

export const trackingAPI = {
    track: (code) => api.get(`/track/${code}`),
};

export const dashboardAPI = {
    getStats: (params) => api.get('/dashboard/stats', { params }),
    getStatuses: () => api.get('/dashboard/statuses'),
};

export const usersAPI = {
    list: (params) => api.get('/users', { params }),
    create: (data) => api.post('/users', data),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
};

export const notificationsAPI = {
    list: (params) => api.get('/notifications', { params }),
    unreadCount: () => api.get('/notifications/count'),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put('/notifications/read-all'),
};

export default api;
