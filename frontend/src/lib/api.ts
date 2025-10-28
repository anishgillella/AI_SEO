import axios from 'axios';
import { Domain } from './supabase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Domains API
export const domainsAPI = {
  getAll: async (): Promise<Domain[]> => {
    const res = await apiClient.get('/api/domains');
    return res.data.data;
  },

  getById: async (id: string): Promise<Domain> => {
    const res = await apiClient.get(`/api/domains/${id}`);
    return res.data.data;
  },

  create: async (name: string, url: string): Promise<Domain> => {
    const res = await apiClient.post('/api/domains', { name, url });
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/domains/${id}`);
  }
};

export default apiClient;
