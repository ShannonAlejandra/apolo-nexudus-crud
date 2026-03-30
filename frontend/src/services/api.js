import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token JWT a las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';

    if (
      status === 401 &&
      (
        message.toLowerCase().includes('token') ||
        message.toLowerCase().includes('sesión') ||
        message.toLowerCase().includes('jwt') ||
        message.toLowerCase().includes('expirado')
      )
    ) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

/**
 * Service de Usuarios
 */
export const userService = {
  // Obtener todos los usuarios (con paginación y filtros)
  getAllUsers: (page = 1, limit = 10, search = '', active = null) => {
  return api.get('/users', {
    params: {
      page,
      limit,
      ...(search?.trim() && { search: search.trim() }),
      ...(active !== null && { active }),
    },
  });
},

  // Obtener usuarios con licencia de cliente
  getLicensedClients: (page = 1, limit = 10, search = '') => {
  return api.get('/users/licensed-clients', {
    params: {
      page,
      limit,
      ...(search?.trim() && { search: search.trim() }),
    },
  });
},

  // Obtener un usuario por ID
  getUserById: (id) => {
    return api.get(`/users/${id}`);
  },

  // Crear un nuevo usuario
  createUser: (userData) => {
    return api.post('/users', userData);
  },

  // Actualizar un usuario
  updateUser: (id, userData) => {
    return api.put(`/users/${id}`, userData);
  },

  // Eliminar un usuario
  deleteUser: (id) => {
    return api.delete(`/users/${id}`);
  },

  // Obtener estadísticas
  getStats: () => {
    return api.get('/users/stats');
  },

  // Sincronizar con Nexudus
  syncUsers: () => {
    return api.post('/users/sync');
  },
};

/**
 * Service de Autenticación
 */
export const authService = {
  // Login (si hay autenticación del usuario)
  login: (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
  },

  // Obtener usuario autenticado
  getCurrentUser: () => {
    const token = localStorage.getItem('token');
    return token ? { token } : null;
  },

  // Guardar token
  setToken: (token) => {
    localStorage.setItem('token', token);
  },
};

export default api;
