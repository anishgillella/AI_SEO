import React from 'react';
import { Domain } from '../lib/supabase';

interface DomainCardProps {
  domain: Domain;
  onDelete: (id: string) => Promise<void>;
  onSelect: (id: string) => void;
}

export function DomainCard({ domain, onDelete, onSelect }: DomainCardProps) {
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete "${domain.name}"?`)) {
      setDeleting(true);
      try {
        await onDelete(domain.id);
      } finally {
        setDeleting(false);
      }
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>{domain.name}</h3>
          <p style={styles.url}>{domain.url}</p>
        </div>
        <div style={styles.badge}>
          {domain.crawl_status || 'pending'}
        </div>
      </div>

      <div style={styles.footer}>
        <small style={styles.date}>
          Added {new Date(domain.created_at).toLocaleDateString()}
        </small>
        <div style={styles.actions}>
          <button
            onClick={() => onSelect(domain.id)}
            style={styles.viewBtn}
          >
            View
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{...styles.deleteBtn, opacity: deleting ? 0.5 : 1}}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s'
  } as React.CSSProperties,
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px'
  } as React.CSSProperties,
  title: {
    margin: '0 0 4px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333'
  } as React.CSSProperties,
  url: {
    margin: '0',
    fontSize: '12px',
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  } as React.CSSProperties,
  badge: {
    padding: '4px 8px',
    backgroundColor: '#f0f0f0',
    borderRadius: '4px',
    fontSize: '12px',
    color: '#666',
    textTransform: 'capitalize'
  } as React.CSSProperties,
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #f0f0f0',
    paddingTop: '12px'
  } as React.CSSProperties,
  date: {
    color: '#999',
    fontSize: '12px'
  } as React.CSSProperties,
  actions: {
    display: 'flex',
    gap: '8px'
  } as React.CSSProperties,
  viewBtn: {
    padding: '6px 12px',
    backgroundColor: '#0070f3',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 'bold'
  } as React.CSSProperties,
  deleteBtn: {
    padding: '6px 12px',
    backgroundColor: '#ff4444',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 'bold'
  } as React.CSSProperties
};
