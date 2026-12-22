import axios from 'axios';
import { getActivePinia } from 'pinia';
import { useToastStore } from '@/stores/toast_store';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('escutas_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.warn('Sessão expirada. Deslogando usuário...')
            localStorage.removeItem('escutas_token')
            localStorage.removeItem('escutas_user')

            if (window.location.pathname !== '/') {
                window.location.href = '/'
            }
        }

        // Limite de requisições: avisa aqui, para todas as rotas (menos as chamadas em segundo plano, com silent)
        if (error.response?.status === 429 && !error.config?.silent && getActivePinia()) {
            useToastStore().add(error.response.data?.message || 'Você está indo rápido demais! Tente de novo em instantes.')
        }
        return Promise.reject(error)
    }
)

export default api;