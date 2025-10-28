import React, { useState } from 'react';
import { useDomains } from '../hooks/useDomains';
import { DomainCard } from '../components/DomainCard';

export default function Dashboard() {
  const { domains, loading, error, addDomain, removeDomain } = useDomains();
  const [formData, setFormData] = useState({ name: '', url: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim() || !formData.url.trim()) {
      setFormError('Name and URL are required');
      return;
    }

    setSubmitting(true);
    try {
      await addDomain(formData.name, formData.url);
      setFormData({ name: '', url: '' });
    } catch (err: any) {
      setFormError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🚀 AI Visibility Platform</h1>
        <p style={styles.subtitle}>Track and optimize your brand's visibility in AI search engines</p>
      </div>

      <div style={styles.layout}>
        {/* Add Domain Form */}
        <div style={styles.formSection}>
          <h2 style={styles.sectionTitle}>Add New Domain</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Domain Name</label>
              <input
                type="text"
                placeholder="e.g., Acme Inc"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Domain URL</label>
              <input
                type="url"
                placeholder="e.g., https://acme.com"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                style={styles.input}
              />
            </div>

            {formError && (
              <div style={styles.error}>{formError}</div>
            )}

            <button type="submit" disabled={submitting} style={styles.submitBtn}>
              {submitting ? 'Adding...' : 'Add Domain'}
            </button>
          </form>
        </div>

        {/* Domains List */}
        <div style={styles.domainsSection}>
          <h2 style={styles.sectionTitle}>Your Domains</h2>

          {loading && (
            <div style={styles.loading}>Loading domains...</div>
          )}

          {error && (
            <div style={styles.error}>{error}</div>
          )}

          {!loading && domains.length === 0 && (
            <div style={styles.empty}>
              <p>No domains yet. Add one to get started!</p>
            </div>
          )}

          <div style={styles.domainsList}>
            {domains.map((domain) => (
              <DomainCard
                key={domain.id}
                domain={domain}
                onDelete={removeDomain}
                onSelect={(id) => {
                  // TODO: Navigate to domain detail page
                  console.log('View domain:', id);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px'
  } as React.CSSProperties,
  header: {
    textAlign: 'center' as const,
    marginBottom: '40px'
  } as React.CSSProperties,
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 8px 0'
  } as React.CSSProperties,
  subtitle: {
    fontSize: '16px',
    color: '#666',
    margin: '0'
  } as React.CSSProperties,
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '30px',
    maxWidth: '1200px',
    margin: '0 auto'
  } as React.CSSProperties,
  formSection: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    height: 'fit-content',
    position: 'sticky' as const,
    top: '20px'
  } as React.CSSProperties,
  domainsSection: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  } as React.CSSProperties,
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 16px 0',
    borderBottom: '2px solid #0070f3',
    paddingBottom: '12px'
  } as React.CSSProperties,
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px'
  } as React.CSSProperties,
  formGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px'
  } as React.CSSProperties,
  label: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333'
  } as React.CSSProperties,
  input: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontFamily: 'inherit'
  } as React.CSSProperties,
  submitBtn: {
    padding: '12px 16px',
    backgroundColor: '#0070f3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '8px'
  } as React.CSSProperties,
  error: {
    padding: '12px',
    backgroundColor: '#fee',
    color: '#c33',
    borderRadius: '4px',
    fontSize: '14px'
  } as React.CSSProperties,
  loading: {
    padding: '24px',
    textAlign: 'center' as const,
    color: '#999'
  } as React.CSSProperties,
  empty: {
    padding: '48px 24px',
    textAlign: 'center' as const,
    color: '#999'
  } as React.CSSProperties,
  domainsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px',
    marginTop: '16px'
  } as React.CSSProperties
};
