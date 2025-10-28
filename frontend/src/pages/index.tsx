import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard
    router.push('/dashboard');
  }, [router]);

  return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <p>Redirecting to dashboard...</p>
    </div>
  );
}
