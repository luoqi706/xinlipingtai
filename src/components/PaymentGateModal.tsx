import { Check, Copy, CreditCard, KeyRound, Loader2, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { verifyRedeemCode } from '../services/apiClient';

export const TRIAL_REDEEM_STORAGE_KEY = 'chuuhe_trial_redeem_v1';

export interface LocalTrialRedeemState {
  code: string;
  used: boolean;
  createdAt: string;
  usedAt?: string;
}

function generate16CharMixedCode(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const all = upper + lower + digits;

  const getRandomInt = (max: number): number => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  };

  // Guarantee mixed uppercase, lowercase, and digits
  const chars: string[] = [
    upper[getRandomInt(upper.length)],
    lower[getRandomInt(lower.length)],
    digits[getRandomInt(digits.length)],
  ];
  while (chars.length < 16) {
    chars.push(all[getRandomInt(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = getRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function getOrCreateLocalTrialRedeem(): LocalTrialRedeemState {
  try {
    const raw = localStorage.getItem(TRIAL_REDEEM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalTrialRedeemState>;
      if (parsed && typeof parsed.code === 'string' && parsed.code.length === 16) {
        return {
          code: parsed.code,
          used: Boolean(parsed.used),
          createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
          usedAt: typeof parsed.usedAt === 'string' ? parsed.usedAt : undefined,
        };
      }
    }
  } catch {
    // Fallback to fresh generation only if missing/corrupted
  }

  const created: LocalTrialRedeemState = {
    code: generate16CharMixedCode(),
    used: false,
    createdAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(TRIAL_REDEEM_STORAGE_KEY, JSON.stringify(created));
  } catch {
    // Ignore quota errors
  }
  return created;
}

export function markLocalTrialRedeemUsed(): LocalTrialRedeemState {
  const current = getOrCreateLocalTrialRedeem();
  const next: LocalTrialRedeemState = {
    ...current,
    used: true,
    usedAt: current.usedAt || new Date().toISOString(),
  };
  try {
    localStorage.setItem(TRIAL_REDEEM_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export type RedeemAuthKind = 'local-trial' | 'unlimited';

interface PaymentGateModalProps {
  open: boolean;
  reportTitle: string;
  onClose: () => void;
  onAuthorized: (kind: RedeemAuthKind) => void;
}

export function PaymentGateModal({
  open,
  reportTitle,
  onClose,
  onAuthorized,
}: PaymentGateModalProps) {
  const [trialState, setTrialState] = useState<LocalTrialRedeemState | null>(null);
  const [inputCode, setInputCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [payNotice, setPayNotice] = useState('');

  useEffect(() => {
    if (open) {
      setTrialState(getOrCreateLocalTrialRedeem());
      setInputCode('');
      setCopied(false);
      setErrorMsg('');
      setPayNotice('');
      setVerifying(false);
    }
  }, [open]);

  if (!open || !trialState) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(trialState.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleGoPay = () => {
    setErrorMsg('');
    setPayNotice('当前暂未接入在线支付系统，在线支付功能即将上线。您可以先使用兑换码获取本次 AI 报告。');
  };

  const handleRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputCode.trim();
    if (!cleaned) {
      setErrorMsg('请输入兑换码');
      return;
    }

    setVerifying(true);
    setErrorMsg('');
    setPayNotice('');

    try {
      // 1. Always verify against server first (handles staff unlimited code without exposing it in client bundle)
      try {
        const res = await verifyRedeemCode(cleaned);
        if (res.ok && res.kind === 'unlimited') {
          onAuthorized('unlimited');
          return;
        }
      } catch {
        // Continue to local one-time trial check if server verify is unreachable
      }

      // 2. Check browser-local single-use 16-char trial code
      if (cleaned === trialState.code) {
        if (trialState.used) {
          setErrorMsg('该体验兑换码已被使用，每个设备仅限免费体验一次。');
          return;
        }
        onAuthorized('local-trial');
        return;
      }

      setErrorMsg('兑换码无效或已失效，请检查大小写后重试。');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B241F]/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white border border-[#E4E8E2] rounded-3xl overflow-hidden shadow-xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#ECEFE9] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#2E5B45]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 报告按次解锁</span>
            </div>
            <h2 id="payment-gate-title" className="font-display text-lg font-semibold text-[#1B241F]">
              获取本次评估报告
            </h2>
            <p className="text-xs text-[#66736B] truncate max-w-[300px]">目标：{reportTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭窗口"
            className="p-1.5 text-[#5A665E] hover:text-[#1B241F] hover:bg-[#F2F5F1] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Option 1: Pay Button (No QR / No fake payment code) */}
          <div className="p-4 bg-[#F7F8F6] border border-[#E4E8E2] rounded-2xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#1B241F]">
                <CreditCard className="w-4 h-4 text-[#2E5B45]" />
                <span>单次支付解锁</span>
              </div>
              <span className="text-xs font-mono text-[#66736B]">1 份 / 次</span>
            </div>
            <p className="text-xs text-[#5A665E] leading-relaxed">
              每生成一次 AI 可视化报告需消耗算力与调用费用。
            </p>
            <button
              type="button"
              onClick={handleGoPay}
              className="w-full py-2.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-xl transition-colors cursor-pointer"
            >
              去支付
            </button>
            {payNotice && (
              <p className="text-xs text-[#7D5324] bg-[#FBF6EE] border border-[#EEDBC3] rounded-xl px-3.5 py-2.5 leading-relaxed">
                {payNotice}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#8B968F]">
            <div className="flex-1 h-px bg-[#ECEFE9]" />
            <span>或使用兑换码</span>
            <div className="flex-1 h-px bg-[#ECEFE9]" />
          </div>

          {/* Option 2: Redeem Code */}
          <form onSubmit={handleRedeemSubmit} className="space-y-3.5">
            {!trialState.used ? (
              <div className="p-3.5 bg-[#F2F5F1] border border-[#DCE3DD] rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#2E5B45]">
                    本机首次免费体验兑换码（仅限一次）
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E5B45] hover:underline cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? '已复制' : '复制'}</span>
                  </button>
                </div>
                <p className="font-mono text-sm font-semibold tracking-wider text-[#1B241F] select-all break-all">
                  {trialState.code}
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-[#66736B] bg-[#F7F8F6] border border-[#E4E8E2] rounded-xl px-3.5 py-2.5">
                本机首次免费体验兑换码已使用，如需继续使用请输入其他有效兑换码。
              </p>
            )}

            <div className="space-y-2">
              <label htmlFor="redeem-code-input" className="flex items-center gap-1.5 text-xs font-medium text-[#1B241F]">
                <KeyRound className="w-3.5 h-3.5 text-[#2E5B45]" />
                <span>输入兑换码</span>
              </label>
              <input
                id="redeem-code-input"
                type="text"
                autoComplete="off"
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="请输入区分大小写的兑换码"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl text-[#1B241F] focus:outline-none focus:border-[#2E5B45]"
              />
            </div>

            {errorMsg && <p className="text-xs text-[#B43C3C]">{errorMsg}</p>}

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-2.5 text-xs font-medium text-[#2E5B45] bg-white border border-[#2E5B45] hover:bg-[#F2F5F1] rounded-xl transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
            >
              {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{verifying ? '校验中...' : '使用兑换码生成报告'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
