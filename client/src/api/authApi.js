import api from './axios.js';
import { TOKEN_STORAGE_KEY } from '../utils/constants.js';

function toPublicUser(account) {
  return {
    id: account.id || account._id,
    _id: account._id || account.id,
    name: account.name,
    email: account.email,
    phone: account.phone || '',
    role: account.role || 'student',
  };
}

// login/register return { _id, name, email, role, token }, /auth/me returns the user itself
const userFromResponse = (data) => toPublicUser(data?.user || data);

const saveToken = (data) => {
  if (data?.token) window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
};

export const authApi = {
  async login({ email, password }) {
    const { data } = await api.post('/auth/login', { email, password });
    saveToken(data);
    return userFromResponse(data);
  },

  async register({ name, email, password }) {
    const { data } = await api.post('/auth/register', { name, email, password });
    saveToken(data);
    return userFromResponse(data);
  },

  // returns null when logged out; throws if the saved token is no longer valid
  async getCurrentUser() {
    if (!window.localStorage.getItem(TOKEN_STORAGE_KEY)) return null;
    const { data } = await api.get('/auth/me');
    return userFromResponse(data);
  },

  async logout() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  },
};
