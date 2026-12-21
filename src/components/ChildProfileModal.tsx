import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChildProfile } from '../types';

interface ChildProfileModalProps {
  open: boolean;
  profile: ChildProfile;
  onSave: (next: ChildProfile) => void;
  onClose: () => void;
}

const GRADE_PRESETS = [
  '托班 / 2–3岁',
  '幼儿园小班',
  '幼儿园中班',
  '幼儿园大班',
  '小学一年级',
  '小学二年级',
];

export function ChildProfileModal({ open, profile, onSave, onClose }: ChildProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [ageYears, setAgeYears] = useState(profile.ageYears);
  const [ageMonths, setAgeMonths] = useState(profile.ageMonths);
  const [gender, setGender] = useState<'男' | '女' | '未填写'>(profile.gender);
  const [grade, setGrade] = useState(profile.grade);
  const [notes, setNotes] = useState(profile.notes);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setAgeYears(profile.ageYears);
      setAgeMonths(profile.ageMonths);
      setGender(profile.gender);
      setGrade(profile.grade);
      setNotes(profile.notes);
      setSavedNotice(false);
    }
  }, [open, profile]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim().slice(0, 24),
      ageYears: ageYears.trim().slice(0, 6),
      ageMonths: ageMonths.trim().slice(0, 4),
      gender,
      grade: grade.trim().slice(0, 24),
      notes: notes.trim().slice(0, 200),
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    setTimeout(() => {
      onClose();
    }, 450);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#16201A]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="child-profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-[#E4E8E2] rounded-3xl overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-[#ECEFE9] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2
              id="child-profile-modal-title"
              className="font-display text-lg font-semibold text-[#1B241F]"
            >
              儿童基本信息
            </h2>
            <p className="text-xs text-[#66736B]">
              保存于当前浏览器本地，生成 AI 报告时将一并打包发送
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[#66736B] hover:bg-[#F2F5F1] hover:text-[#1B241F] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="child-name" className="text-xs font-medium text-[#1B241F]">
                姓名 / 昵称（选填）
              </label>
              <input
                id="child-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：小禾 / 乐乐"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl focus:outline-none focus:border-[#2E5B45]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="child-age-years" className="text-xs font-medium text-[#1B241F]">
                年龄（岁）
              </label>
              <input
                id="child-age-years"
                type="number"
                min={0}
                max={18}
                step={0.5}
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
                placeholder="例如：5"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl focus:outline-none focus:border-[#2E5B45]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="child-age-months" className="text-xs font-medium text-[#1B241F]">
                月龄补充（月，选填）
              </label>
              <input
                id="child-age-months"
                type="number"
                min={0}
                max={11}
                step={1}
                value={ageMonths}
                onChange={(e) => setAgeMonths(e.target.value)}
                placeholder="例如：3"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl focus:outline-none focus:border-[#2E5B45]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#1B241F] block">性别</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2F5F1] rounded-xl">
                {(['男', '女', '未填写'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGender(option)}
                    className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      gender === option
                        ? 'bg-white text-[#2E5B45] shadow-xs'
                        : 'text-[#5A665E] hover:text-[#1B241F]'
                    }`}
                  >
                    {option === '未填写' ? '保密' : option}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="child-grade" className="text-xs font-medium text-[#1B241F]">
                学习年级 / 阶段
              </label>
              <input
                id="child-grade"
                list="grade-preset-options"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="选择或输入，如：幼儿园大班"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl focus:outline-none focus:border-[#2E5B45]"
              />
              <datalist id="grade-preset-options">
                {GRADE_PRESETS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="child-notes" className="text-xs font-medium text-[#1B241F]">
              测试情境 / 备注（选填）
            </label>
            <textarea
              id="child-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例如：下午饭后测试、使用笔记本键盘、近期睡眠充足"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl focus:outline-none focus:border-[#2E5B45] resize-none"
            />
          </div>

          <div className="pt-2 border-t border-[#ECEFE9] flex items-center justify-between gap-3">
            <span className="text-xs text-[#66736B]">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1 text-[#2E5B45] font-medium">
                  <Check className="w-3.5 h-3.5" />
                  已保存
                </span>
              ) : (
                '未填写的项在报告中会标注为“数据缺失”'
              )}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer"
              >
                保存信息
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
