import { Check, Circle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const evaluatePasswordStrength = (password = '') => {
  const val = String(password || '');
  const checks = {
    minLength: val.length >= 8,
    mixedCase: /[a-z]/.test(val) && /[A-Z]/.test(val),
    hasNumber: /\d/.test(val),
    hasSymbol: /[^A-Za-z0-9]/.test(val),
  };

  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
};

const LEVEL_STYLES = [
  { labelKey: 'weak', barColor: 'bg-red-500', textColor: 'text-red-500 dark:text-red-400' },
  { labelKey: 'weak', barColor: 'bg-red-500', textColor: 'text-red-500 dark:text-red-400' },
  { labelKey: 'fair', barColor: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
  { labelKey: 'good', barColor: 'bg-blue-500', textColor: 'text-blue-600 dark:text-blue-400' },
  { labelKey: 'strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
];

const PasswordStrengthMeter = ({ password = '' }) => {
  const { t } = useLanguage();
  const { checks, score } = evaluatePasswordStrength(password);

  if (!password) return null;

  const activeLevel = LEVEL_STYLES[score] || LEVEL_STYLES[0];
  const rules = [
    { key: 'minLength', met: checks.minLength, label: t('admin.login.strength.ruleLength') },
    { key: 'mixedCase', met: checks.mixedCase, label: t('admin.login.strength.ruleMixedCase') },
    { key: 'hasNumber', met: checks.hasNumber, label: t('admin.login.strength.ruleNumber') },
    { key: 'hasSymbol', met: checks.hasSymbol, label: t('admin.login.strength.ruleSymbol') },
  ];

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-gray-50 dark:bg-[#221D19] border border-gray-200/80 dark:border-white/10">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="text-gray-500 dark:text-[#A9A197] font-medium">
          {t('admin.login.strength.title')}
        </span>
        <span className={`font-semibold ${activeLevel.textColor}`}>
          {t(`admin.login.strength.${activeLevel.labelKey}`)}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 mb-2.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors duration-300 ${
              score >= step ? activeLevel.barColor : 'bg-gray-200 dark:bg-white/10'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {rules.map((rule) => (
          <div
            key={rule.key}
            className={`flex items-center gap-1.5 text-[11px] ${
              rule.met
                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                : 'text-gray-500 dark:text-[#8E857B]'
            }`}
          >
            {rule.met ? <Check size={12} className="shrink-0" /> : <Circle size={10} className="shrink-0 opacity-60" />}
            <span className="truncate">{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrengthMeter;
