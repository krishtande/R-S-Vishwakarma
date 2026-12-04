import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  KeyRound,
  UserPlus,
  Trash2,
  Mail,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  X,
  Lock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminFetch } from '../../utils/adminApi';
import { useLanguage } from '../../context/LanguageContext';
import ConfirmModal from '../../components/ui/ConfirmModal';
import PasswordStrengthMeter from '../../components/auth/PasswordStrengthMeter';

const AdminSecurity = () => {
  const { t } = useLanguage();
  const outletContext = useOutletContext() || {};
  const currentUserId = outletContext?.adminUser?._id || '';

  const [accounts, setAccounts] = useState([]);
  const [capabilities, setCapabilities] = useState({
    googleEnabled: false,
    emailRecoveryEnabled: false,
  });
  const [loading, setLoading] = useState(true);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Add admin modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [showFormPw, setShowFormPw] = useState(false);
  const [formGoogleAllowed, setFormGoogleAllowed] = useState(true);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadSecurityData = useCallback(async () => {
    try {
      const res = await adminFetch('/api/auth/admins');
      const data = await res.json();
      if (data.success) {
        setAccounts(data.accounts || []);
        setCapabilities(data.capabilities || { googleEnabled: false, emailRecoveryEnabled: false });
      }
    } catch {
      toast.error(t('admin.security.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error(t('admin.login.forgot.passwordMinLength'));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t('admin.login.forgot.passwordsDoNotMatch'));
      return;
    }

    setChangingPassword(true);
    try {
      const res = await adminFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || t('admin.security.passwordChangeFailed'));
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success(t('admin.security.passwordChangedSuccess'));
      loadSecurityData();
    } catch {
      toast.error(t('admin.login.networkError'));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (formPassword.length < 8) {
      toast.error(t('admin.login.forgot.passwordMinLength'));
      return;
    }

    setCreatingAdmin(true);
    try {
      const res = await adminFetch('/api/auth/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          email: formEmail.trim(),
          username: formUsername.trim(),
          password: formPassword,
          googleAllowed: formGoogleAllowed,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || t('admin.security.createAdminFailed'));
        return;
      }

      toast.success(t('admin.security.adminCreatedSuccess'));
      setIsAddModalOpen(false);
      setFormName('');
      setFormEmail('');
      setFormUsername('');
      setFormPassword('');
      setFormGoogleAllowed(true);
      loadSecurityData();
    } catch {
      toast.error(t('admin.login.networkError'));
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleToggleGoogleAllowed = async (account) => {
    try {
      const res = await adminFetch(`/api/auth/admins/${account.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ googleAllowed: !account.googleAllowed }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || t('admin.security.updateFailed'));
        return;
      }
      setAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? { ...item, ...data.account } : item))
      );
      toast.success(t('admin.security.adminUpdatedSuccess'));
    } catch {
      toast.error(t('admin.login.networkError'));
    }
  };

  const handleDeleteAdmin = async () => {
    if (!deleteTarget) return;
    try {
      const res = await adminFetch(`/api/auth/admins/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || t('admin.security.deleteFailed'));
        return;
      }
      toast.success(t('admin.security.adminDeletedSuccess'));
      setDeleteTarget(null);
      loadSecurityData();
    } catch {
      toast.error(t('admin.login.networkError'));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-[#A9A197]">
          {t('common.loading')}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
            {t('admin.security.title')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-[#A9A197] mt-1">
            {t('admin.security.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 bg-primary dark:bg-accent text-white dark:text-dark px-5 py-3 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-all shadow-sm cursor-pointer"
        >
          <UserPlus size={18} />
          <span>{t('admin.security.addAdmin')}</span>
        </button>
      </div>

      {/* Capability Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#1B1714] border border-gray-100 dark:border-white/10 rounded-2xl p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-dark dark:text-[#F5EFE6]">
              {t('admin.security.statusPasswordTitle')}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
              {t('admin.security.statusActive')}
            </p>
            <p className="text-xs text-gray-500 dark:text-[#A9A197] mt-1">
              {t('admin.security.statusPasswordDesc')}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1B1714] border border-gray-100 dark:border-white/10 rounded-2xl p-5 flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              capabilities.googleEnabled
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            {capabilities.googleEnabled ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          </div>
          <div>
            <p className="text-sm font-bold text-dark dark:text-[#F5EFE6]">
              {t('admin.security.statusGoogleTitle')}
            </p>
            <p
              className={`text-xs font-semibold mt-0.5 ${
                capabilities.googleEnabled
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {capabilities.googleEnabled
                ? t('admin.security.statusConfigured')
                : t('admin.security.statusNeedsSetup')}
            </p>
            <p className="text-xs text-gray-500 dark:text-[#A9A197] mt-1">
              {capabilities.googleEnabled
                ? t('admin.security.statusGoogleReadyDesc')
                : t('admin.security.statusGooglePendingDesc')}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1B1714] border border-gray-100 dark:border-white/10 rounded-2xl p-5 flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              capabilities.emailRecoveryEnabled
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            <Mail size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-dark dark:text-[#F5EFE6]">
              {t('admin.security.statusOtpTitle')}
            </p>
            <p
              className={`text-xs font-semibold mt-0.5 ${
                capabilities.emailRecoveryEnabled
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {capabilities.emailRecoveryEnabled
                ? t('admin.security.statusConfigured')
                : t('admin.security.statusNeedsSetup')}
            </p>
            <p className="text-xs text-gray-500 dark:text-[#A9A197] mt-1">
              {capabilities.emailRecoveryEnabled
                ? t('admin.security.statusOtpReadyDesc')
                : t('admin.security.statusOtpPendingDesc')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Authorized Admin Accounts */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1B1714] rounded-3xl border border-gray-100 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-1">
            {t('admin.security.accountsHeading')}
          </h2>
          <p className="text-xs text-gray-500 dark:text-[#A9A197] mb-6">
            {t('admin.security.accountsSubheading')}
          </p>

          <div className="space-y-3">
            {accounts.map((acc) => {
              const isSelf = String(acc.id) === String(currentUserId);
              return (
                <div
                  key={acc.id}
                  className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-dark dark:text-[#F5EFE6] text-sm">
                        {acc.name}
                      </span>
                      {acc.isPrimary && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/15 text-accent">
                          {t('admin.security.primaryBadge')}
                        </span>
                      )}
                      {isSelf && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          {t('admin.security.youBadge')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-[#D4CCC2] truncate mt-1">
                      {acc.email || '—'} {acc.username && acc.username !== acc.email ? `· @${acc.username}` : ''}
                    </p>
                    {acc.lastLoginAt && (
                      <p className="text-[11px] text-gray-400 dark:text-[#8E857B] mt-1">
                        {t('admin.security.lastLoginLabel')}:{' '}
                        {new Date(acc.lastLoginAt).toLocaleString()} ({acc.lastLoginProvider || 'password'})
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleGoogleAllowed(acc)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        acc.googleAllowed
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 dark:text-[#A9A197]'
                      }`}
                    >
                      {acc.googleAllowed
                        ? t('admin.security.googleOn')
                        : t('admin.security.googleOff')}
                    </button>

                    {!acc.isPrimary && !isSelf && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(acc)}
                        aria-label={`Remove ${acc.email || acc.name}`}
                        className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Change Current Password */}
        <div className="lg:col-span-5 bg-white dark:bg-[#1B1714] rounded-3xl border border-gray-100 dark:border-white/10 p-6 sm:p-8 shadow-sm h-fit">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center">
              <KeyRound size={20} />
            </div>
            <div>
              <h2 className="text-xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                {t('admin.security.changePasswordHeading')}
              </h2>
              <p className="text-xs text-gray-500 dark:text-[#A9A197]">
                {t('admin.security.changePasswordSubheading')}
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1.5">
                {t('admin.security.currentPasswordLabel')}
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showCurrentPw ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-white"
                >
                  {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1.5">
                {t('admin.login.forgot.newPasswordLabel')}
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNewPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-white"
                >
                  {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1.5">
                {t('admin.login.forgot.confirmPasswordLabel')}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-3 rounded-xl font-semibold text-sm hover:bg-dark dark:hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {changingPassword && <Loader2 size={16} className="animate-spin" />}
              <span>{t('admin.login.forgot.updatePassword')}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Add New Admin Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-lg bg-white dark:bg-[#1B1714] border border-gray-100 dark:border-white/10 rounded-3xl shadow-2xl z-[110] p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                  {t('admin.security.addAdmin')}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateAdmin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1">
                    {t('admin.security.nameLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Rajesh Vishwakarma"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1">
                    {t('admin.login.emailLabel')}
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="partner@rsvishwakarma.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1">
                    {t('admin.security.usernameOptionalLabel')}
                  </label>
                  <input
                    type="text"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="e.g. rajesh"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-[#D4CCC2] mb-1">
                    {t('admin.login.passwordLabel')}
                  </label>
                  <div className="relative">
                    <input
                      type={showFormPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 pr-10 py-2.5 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl text-sm focus:outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFormPw((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-white"
                    >
                      {showFormPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <PasswordStrengthMeter password={formPassword} />
                </div>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formGoogleAllowed}
                    onChange={(e) => setFormGoogleAllowed(e.target.checked)}
                    className="w-4 h-4 accent-[#C8A97E]"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-[#D4CCC2]">
                    {t('admin.security.allowGoogleSignIn')}
                  </span>
                </label>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-[#D4CCC2] hover:bg-gray-100 dark:hover:bg-white/10"
                  >
                    {t('admin.security.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={creatingAdmin}
                    className="px-5 py-2.5 rounded-xl bg-primary dark:bg-accent text-white dark:text-dark text-sm font-semibold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {creatingAdmin && <Loader2 size={16} className="animate-spin" />}
                    <span>{t('admin.security.createAccountBtn')}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAdmin}
        title={t('admin.security.deleteModalTitle')}
        message={t('admin.security.deleteModalMessage', {
          email: deleteTarget?.email || deleteTarget?.name || '',
        })}
        confirmText={t('admin.security.deleteConfirm')}
        cancelText={t('admin.security.cancel')}
      />
    </div>
  );
};

export default AdminSecurity;
