import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuth = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),
  getters: { isAdmin: (s) => s.user?.role === 'admin' },
  actions: {
    async submit(mode, form) {
      const { data } = await api.post('/auth/' + mode, form);
      this.token = data.token;
      this.user = data.user;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    },
    logout() {
      this.token = null;
      this.user = null;
      localStorage.clear();
    },
  },
});
