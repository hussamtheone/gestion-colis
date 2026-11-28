import { defineStore } from 'pinia';
import api from '../services/api';
import { useAuth } from './auth';

export const useData = defineStore('data', {
  state: () => ({ destinations: [], orders: [], parcels: [], users: [], stats: {} }),
  actions: {
    async load(key) { this[key] = (await api.get('/' + key)).data; },
    async refresh() {
      const keys = ['destinations', 'orders', 'parcels', 'stats'];
      if (useAuth().isAdmin) keys.push('users');
      await Promise.all(keys.map((k) => this.load(k)));
    },
    async save(key, body, id) {
      if (id) await api.put(`/${key}/${id}`, body);
      else await api.post('/' + key, body);
    },
    async remove(key, id) { await api.delete(`/${key}/${id}`); },
  },
});
