import { useState, useEffect } from 'react';
import { Domain } from '../lib/supabase';
import { domainsAPI } from '../lib/api';

export function useDomains() {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDomains = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await domainsAPI.getAll();
      setDomains(data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch domains');
    } finally {
      setLoading(false);
    }
  };

  const addDomain = async (name: string, url: string) => {
    try {
      const newDomain = await domainsAPI.create(name, url);
      setDomains([newDomain, ...domains]);
      return newDomain;
    } catch (err: any) {
      setError(err.message || 'Failed to create domain');
      throw err;
    }
  };

  const removeDomain = async (id: string) => {
    try {
      await domainsAPI.delete(id);
      setDomains(domains.filter(d => d.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete domain');
      throw err;
    }
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  return {
    domains,
    loading,
    error,
    fetchDomains,
    addDomain,
    removeDomain
  };
}
