import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { login, logout, checkAuth, isLoading: authIsLoading, isAuthenticated } = useAuth();

  // Ilgi좌 brauzerga kelgandan keyin auth holatini tekshirish
  useEffect(() => {
    if (!authIsLoading && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, authIsLoading, navigate]);

  // Login jarayoti — backend cookie set qiladi va redirect qiladi
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(phone, password);
      // Login natijalashtirgandan keyin auth holatini tekshirish
      await checkAuth();
      // Agar authenticate bo`lsa — dashboardga yo`nalish
      if (isAuthenticated) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Telefon yoki parol xato');
    } finally { setLoading(false); }
  };

  // Logout — server cookie o`chiradi va login sahifasiga qaytaradi
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    // Sahifa yuklanganda avvalgi sessiya holatini tekshirish
    checkAuth();
  }, []);

  if (isLoading && authIsLoading) {
    return <div className="card">Yuklanmoqda…</div>;
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
      <div className="card w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="text-xs text-slate-500">PERFECT</p>
          <h1 className="text-2xl font-bold text-brand-700">BUILDING MCHJ</h1>
          <p className="text-sm text-slate-500 mt-1">Boshqaruv paneliga kirish</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input className="input" placeholder="+998 90 00 00" value={phone}
                 onChange={e => setPhone(e.target.value)} required />
          <input className="input" type="password" placeholder="Parol" value={password}
                 onChange={e => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading} className="w-full justify-center">
            Kirish
          </Button>
        </form>
        <div style={{ marginTop: '10px', textAlign: 'center' }}>
          <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-700">
            {isAuthenticated ? 'Chiqish' : 'Hisob yo`q'}
          </button>
        </div>
      </div>
    </div>
  );
}