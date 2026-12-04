'use client';
import { useState, useEffect } from 'react';

export default function VaultPage() {
  const [playerId, setPlayerId] = useState('');
  const [code, setCode] = useState('');
  const [attempts, setAttempts] = useState(1);
  const [status, setStatus] = useState('');
  const [winData, setWinData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let id = localStorage.getItem('vault_player_id');
    if (!id) {
      id = 'plr_' + Math.random().toString(36).substring(2, 12);
      localStorage.setItem('vault_player_id', id);
    }
    setPlayerId(id);
  }, []);

  const handleDigit = (d) => {
    if (code.length < 8) setCode(code + d);
  };

  const handleTryOpen = async () => {
    if (!code || loading) return;
    setLoading(true);
    setStatus('جاري فحص الرمز...');
    const res = await fetch('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, code })
    });
    const data = await res.json();
    setLoading(false);

    if (typeof data.attempts === 'number') setAttempts(data.attempts);

    if (data.success) {
      setWinData(data);
      setStatus('');
    } else {
      setStatus(data.message || data.error || 'خطأ');
      setCode('');
    }
  };

  const handleWatchAd = () => {
    setLoading(true);
    setStatus('جاري تشغيل الإعلان...');

    setTimeout(async () => {
      const res = await fetch('/api/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId })
      });
      const data = await res.json();
      setLoading(false);
      if (typeof data.attempts === 'number') {
        setAttempts(data.attempts);
        setStatus('تمت إضافة +1 محاولة بنجاح!');
      } else {
        setStatus(data.error || 'تعذر شحن المحاولة');
      }
    }, 5000);
  };

  return (
    <main style={{ maxWidth: 400, margin: '40px auto', padding: 20, textAlign: 'center' }}>
      <div style={{ border: '2px solid #d4af37', borderRadius: 16, padding: 24, background: '#14181f' }}>
        <div style={{ fontSize: 52, marginBottom: 8 }}>{winData ? '🔓' : '🔒'}</div>
        <h1 style={{ color: '#d4af37', margin: '0 0 8px' }}>الخزنة السرية</h1>
        <p style={{ color: '#aaa', fontSize: 14, marginBottom: 20 }}>
          المحاولات المتبقية: <strong style={{ color: '#fff', fontSize: 18 }}>{attempts}</strong>
        </p>

        {winData ? (
          <div style={{ background: '#1b2e1e', border: '1px solid #4caf50', padding: 16, borderRadius: 12 }}>
            <h2 style={{ color: '#4caf50', margin: '0 0 10px' }}>تم فتح الخزنة!</h2>
            <p style={{ fontSize: 14 }}>احتفظ بكود الفوز السري وتواصل فوراً:</p>
            <div style={{ background: '#000', padding: 10, borderRadius: 8, fontSize: 20, fontWeight: 'bold', color: '#d4af37', margin: '10px 0' }}>
              {winData.winToken}
            </div>
            <p style={{ fontSize: 15, fontWeight: 'bold' }}>{winData.contactInfo}</p>
          </div>
        ) : (
          <>
            <div style={{
              background: '#080a0d', border: '1px solid #333', borderRadius: 10,
              padding: '14px', fontSize: 26, letterSpacing: 6, minHeight: 34,
              marginBottom: 16, color: '#d4af37', fontWeight: 'bold'
            }}>
              {code || '••••••'}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
              {['1','2','3','4','5','6','7','8','9','C','0','⌫'].map((btn) => (
                <button
                  key={btn}
                  onClick={() => {
                    if (btn === 'C') setCode('');
                    else if (btn === '⌫') setCode(code.slice(0, -1));
                    else handleDigit(btn);
                  }}
                  style={{
                    padding: '14px 0', fontSize: 20, borderRadius: 10, border: '1px solid #2c323d',
                    background: '#1e242e', color: '#fff', cursor: 'pointer'
                  }}
                >
                  {btn}
                </button>
              ))}
            </div>

            {attempts > 0 ? (
              <button
                onClick={handleTryOpen}
                disabled={loading || !code}
                style={{
                  width: '100%', padding: 14, fontSize: 18, fontWeight: 'bold',
                  borderRadius: 10, border: 'none', background: '#d4af37', color: '#000', cursor: 'pointer'
                }}
              >
                فتح الخزنة
              </button>
            ) : (
              <button
                onClick={handleWatchAd}
                disabled={loading}
                style={{
                  width: '100%', padding: 14, fontSize: 16, fontWeight: 'bold',
                  borderRadius: 10, border: 'none', background: '#2e7d32', color: '#fff', cursor: 'pointer'
                }}
              >
                ▶ شاهد إعلان للحصول على محاولة
              </button>
            )}
          </>
        )}

        {status && <p style={{ marginTop: 14, fontSize: 14, color: '#ffb74d' }}>{status}</p>}
      </div>
    </main>
  );
}
