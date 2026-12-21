import { Lock, X } from 'lucide-react';
import { useState } from 'react';

interface AdminPasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminPasswordModal({ open, onClose, onSuccess }: AdminPasswordModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setChecking(true);
    setError('');
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setPassword('');
        setError('');
        onSuccess();
      } else {
        setError('口令错误');
      }
    } catch {
      setError('验证失败');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-lock-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B241F]/35 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs bg-white border border-[#E4E8E2] rounded-2xl p-6 shadow-lg space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#1B241F]">
            <Lock className="w-4 h-4 text-[#2E5B45]" />
            <h2 id="admin-lock-title" className="font-display text-sm font-semibold">
              管理入口
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="p-1 text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError('');
          }}
          placeholder="输入访问密码"
          className="w-full px-3.5 py-2 text-sm font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
        />

        {error && <p className="text-xs text-[#B43C3C]">{error}</p>}

        <button
          type="submit"
          disabled={checking}
          className="w-full py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          {checking ? '验证中' : '进入'}
        </button>
      </form>
    </div>
  );
}
