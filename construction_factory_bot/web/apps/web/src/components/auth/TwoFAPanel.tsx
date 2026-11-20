import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface Props {
  mode: 'verify' | 'setup';
  qrCodeUrl?: string;
  secret?: string;
  loading?: boolean;
  onSubmit: (code: string) => Promise<void>;
  onBack?: () => void;
}

export const TwoFAPanel: React.FC<Props> = ({ mode, qrCodeUrl, secret, loading, onSubmit, onBack }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return setError('6 xonali kod kiriting');
    setError(''); setBusy(true);
    try { await onSubmit(code); } catch { setError("Kod noto'g'ri"); }
    finally { setBusy(false); }
  };

  return (
    <div className="card w-full max-w-sm">
      <div className="text-center mb-5">
        <p className="text-xs uppercase tracking-wide text-slate-500">2FA xavfsizlik</p>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          {mode === 'setup' ? "Autentifikatorni sozlash" : "Ikki faktorli tasdiqlash"}
        </h2>
      </div>

      {mode === 'setup' && qrCodeUrl && (
        <div className="flex flex-col items-center gap-3 mb-5">
          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <svg className="w-32 h-32" viewBox="0 0 128 128" fill="currentColor">
              <path d="M38 30h52c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9 9h-52c-5 0-9-4-9-9v-6c0-5 4-9 9-9zM54 54h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9 9 9zM54 82h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9 9 9zM82 54h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9-9 9zM54 26h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9-9 9zM30 54h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9-9 9zM82 82h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v-6c0 5 4 9-9 9zM30 82h22c5 0 9-4 9-9v-6c0-5-4-9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v-6c0 5 4 9-9 9zM54 30h52c5 0 9-4 9-9v-6c0-5-4-9-9v-6c0-5-4-9-9v-6c0-5-4-9-9h-52c-5 0-9 4-9 9v6c0 5 4 9 9 9v6c0 5 4 9 9 9v6c0 5 4 9-9 9v-6c0 5-4 9-9 9v-6c0-5-4-9-9v-6c0-5-4-9-9h-52c-5 0-9 4-9 9v-6c0-5-4-9-9v-6c0-5-4-9-9h-22c3 5 5 9 5 14v6c0 5-4 9-9-9h-2c3 5 5 9 5 14v6c0 5-4 9-9-9h-22c-5 0-9 4-9 9v6c0 5 4 9-9 9v-6c0 5-4 9-9h-22"/>
            </svg>
          </div>
          {secret && (
            <p className="text-xs text-slate-500 text-center">
              Qo'lda kiritish kodi:<br/>
              <code className="text-slate-800 font-mono text-sm">{secret}</code>
            </p>
          )}
          <p className="text-xs text-slate-500 text-center">
            Google Authenticator yoki Authy bilan skanerlang
          </p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <input
          className="input text-center text-2xl tracking-[0.5em] font-mono"
          placeholder="000000"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          autoFocus
        />
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <Button type="submit" loading={loading || busy} className="w-full justify-center">
          Tasdiqlash
        </Button>
        {onBack && (
          <button type="button" onClick={onBack} className="w-full text-sm text-slate-500 hover:text-slate-700">
            ← Orqaga
          </button>
        )}
      </form>
    </div>
  );
};