import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AdminPasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminPasswordModal({ open, onClose, onSuccess }: AdminPasswordModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!open) {
      setPassword('');
      setShowPassword(false);
      setError('');
      setChecking(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = password.trim();
    if (!cleaned) {
      setError('请输入访问密码');
      return;
    }
    setChecking(true);
    setError('');
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: cleaned }),
      });
      if (res.ok) {
        setPassword('');
        setError('');
        onSuccess();
      } else {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || '密码错误');
      }
    } catch {
      setError('验证服务暂不可用，请重试');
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
              研发后台入口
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

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
            }}
            placeholder="输入访问密码"
            className="w-full pl-3.5 pr-9 py-2 text-sm font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? '隐藏密码' : '显示密码'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#66736B] hover:text-[#1B241F] cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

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
