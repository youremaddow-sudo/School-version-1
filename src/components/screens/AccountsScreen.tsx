import { useState, type FormEvent } from 'react';
import { Check, Copy, Eye, EyeOff, Mail, Plus, Printer, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import type { TranslationDict } from '../../i18n';
import type { Account, AdminEmailEntry, ClassItem, Student, Teacher } from '../../types';

interface AccountsScreenProps {
  t: TranslationDict;
  accounts: Account[];
  adminEmails: AdminEmailEntry[];
  currentFirebaseUid?: string | null;
  currentFirebaseEmail?: string | null;
  teachers: Teacher[];
  students: Student[];
  classes: ClassItem[];
  onCreateAccount: (type: 'teacher' | 'student', personId: string) => void;
  onResetPassword: (accountId: string) => void;
  onToggleStatus: (accountId: string) => void;
  onAddAdminEmail: (email: string, label: string, firebaseUid?: string) => void;
  onRemoveAdminEmail: (id: string) => void;
}

export function AccountsScreen({
  t,
  accounts,
  adminEmails,
  currentFirebaseUid,
  currentFirebaseEmail,
  teachers,
  students,
  classes,
  onCreateAccount,
  onResetPassword,
  onToggleStatus,
  onAddAdminEmail,
  onRemoveAdminEmail,
}: AccountsScreenProps) {
  const [tab, setTab] = useState<'admins' | 'teacher' | 'student'>('teacher');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [addAdminOpen, setAddAdminOpen] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  const [newType, setNewType] = useState<'teacher' | 'student'>('student');
  const [newPersonId, setNewPersonId] = useState<string>(students[0]?.id ?? '');

  // Add Admin Gmail form state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [newAdminUid, setNewAdminUid] = useState('');

  const visibleAccounts = accounts.filter((a) => a.type === (tab === 'admins' ? 'teacher' : tab));

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newPersonId) return;
    onCreateAccount(newType, newPersonId);
    setTab(newType);
    setCreateOpen(false);
  };

  const handleAddAdminSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newAdminEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) return;
    onAddAdminEmail(
      cleaned,
      newAdminLabel.trim() || 'School Admin',
      newAdminUid.trim() || undefined
    );
    setNewAdminEmail('');
    setNewAdminLabel('');
    setNewAdminUid('');
    setAddAdminOpen(false);
  };

  const handleCopyUid = () => {
    if (!currentFirebaseUid) return;
    void navigator.clipboard?.writeText(currentFirebaseUid);
    setCopiedUid(true);
    window.setTimeout(() => setCopiedUid(false), 1800);
  };

  const personOptions =
    newType === 'teacher'
      ? teachers.map((tr) => ({ id: tr.id, label: `${tr.name} — ${tr.subject}` }))
      : students.map((st) => {
          const c = classes.find((cl) => cl.id === st.classId);
          return { id: st.id, label: `${st.fullName}${c ? ` (${c.grade} ${c.section})` : ''}` };
        });

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar: Admins (Gmail) / Teachers / Students Tabs + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div
            className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/30 bg-white p-1"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'admins'}
              onClick={() => setTab('admins')}
              className={`cursor-pointer whitespace-nowrap rounded-[10px] px-4 py-2 text-xs font-semibold transition-colors ${
                tab === 'admins'
                  ? 'bg-[#064E3B] text-[#FAF8F3]'
                  : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
              }`}
            >
              Admins (Gmail)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'teacher'}
              onClick={() => setTab('teacher')}
              className={`cursor-pointer whitespace-nowrap rounded-[10px] px-4 py-2 text-xs font-semibold transition-colors ${
                tab === 'teacher'
                  ? 'bg-[#064E3B] text-[#FAF8F3]'
                  : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
              }`}
            >
              {t.accounts.teachersTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'student'}
              onClick={() => setTab('student')}
              className={`cursor-pointer whitespace-nowrap rounded-[10px] px-4 py-2 text-xs font-semibold transition-colors ${
                tab === 'student'
                  ? 'bg-[#064E3B] text-[#FAF8F3]'
                  : 'text-[#4A5C59] hover:bg-[#F2EEE4]'
              }`}
            >
              {t.accounts.studentsTab}
            </button>
          </div>
          <p className="text-xs text-[#4A5C59]">{t.accounts.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tab === 'admins' ? (
            <button
              type="button"
              onClick={() => setAddAdminOpen(true)}
              className="fatuga-gold-btn flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] px-4 text-xs font-semibold"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Add Admin Gmail</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPrintOpen(true)}
                className="flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] border border-[#D4A94A]/40 bg-white px-4 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
              >
                <Printer size={15} strokeWidth={1.5} />
                <span>{t.accounts.printCards}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNewType(tab);
                  setNewPersonId(
                    tab === 'teacher' ? teachers[0]?.id ?? '' : students[0]?.id ?? ''
                  );
                  setCreateOpen(true);
                }}
                className="fatuga-gold-btn flex h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] px-4 text-xs font-semibold"
              >
                <Plus size={15} strokeWidth={2} />
                <span>{t.accounts.createLogin.replace(/^\+\s*/, '')}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Admins (Gmail & Firebase UID) Tab */}
      {tab === 'admins' ? (
        <div className="flex flex-col gap-5">
          {/* Current signed-in Firebase Admin UID card */}
          <div className="fatuga-card flex flex-wrap items-center justify-between gap-4 rounded-[18px] p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#E6F4EE] text-[#064E3B]">
                <ShieldCheck size={20} strokeWidth={1.6} />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#142220]">
                  Admin Gmail Login &amp; Firebase UID
                </div>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#4A5C59]">
                  Admins can login immediately using an authorized Gmail below. Whenever you are
                  ready, you can link the Firebase UID directly to your project&apos;s{' '}
                  <span className="font-mono-num text-[#064E3B]">admins/&#123;uid&#125;</span>{' '}
                  collection.
                </p>
              </div>
            </div>

            {currentFirebaseUid && (
              <div className="flex items-center gap-2 rounded-[12px] border border-[#D4A94A]/35 bg-[#FAF8F3] px-3.5 py-2">
                <div className="text-xs">
                  <div className="text-[10.5px] font-medium text-[#6E7F7C]">
                    Connected Gmail ({currentFirebaseEmail})
                  </div>
                  <div className="font-mono-num font-semibold text-[#064E3B]">
                    {currentFirebaseUid}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[#0F766E] hover:bg-[#E6F4EE]"
                  title="Copy Firebase UID"
                >
                  {copiedUid ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
            )}
          </div>

          <div className="fatuga-card overflow-hidden rounded-[18px]">
            <div className="spreadsheet-scroll overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-start text-[13px]">
                <thead>
                  <tr className="border-b border-[#D4A94A]/22 bg-[#F7F4EC] text-xs font-semibold text-[#4A5C59]">
                    <th className="px-6 py-4 text-start">Admin label</th>
                    <th className="px-4 py-4 text-start">Gmail address</th>
                    <th className="px-4 py-4 text-start">Firebase UID (optional)</th>
                    <th className="px-4 py-4 text-start">{t.accounts.statusCol}</th>
                    <th className="px-6 py-4 text-end">{t.accounts.actionsCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#142220]/6 bg-white">
                  {adminEmails.map((entry) => (
                    <tr key={entry.id} className="transition-colors hover:bg-[#FAF8F3]">
                      <td className="px-6 py-3.5 font-semibold text-[#142220]">
                        {entry.label}
                        {entry.isPrimary && (
                          <span className="ms-2 text-[11px] font-medium text-[#0F766E]">
                            · Primary
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#064E3B]">
                          <Mail size={14} strokeWidth={1.5} className="text-[#0F766E]" />
                          {entry.email}
                        </span>
                      </td>
                      <td className="font-mono-num px-4 py-3.5 text-xs text-[#6E7F7C]">
                        {entry.firebaseUid ||
                          (currentFirebaseEmail?.toLowerCase() === entry.email.toLowerCase() &&
                          currentFirebaseUid
                            ? currentFirebaseUid
                            : 'Not linked yet')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs font-semibold text-[#065F46]">
                          {t.accounts.active}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        {entry.isPrimary ? (
                          <span className="text-xs text-[#6E7F7C]">Protected</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onRemoveAdminEmail(entry.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#DC2626]/25 bg-[#FDECEC] px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:brightness-97"
                          >
                            <Trash2 size={13} strokeWidth={1.5} />
                            <span>Remove</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Teachers & Students 6-digit Username/Password Registry Table */
        <div className="fatuga-card overflow-hidden rounded-[18px]">
          <div className="spreadsheet-scroll overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-[#D4A94A]/22 bg-[#F7F4EC] text-xs font-semibold text-[#4A5C59]">
                  <th className="px-6 py-4 text-start">{t.accounts.nameCol}</th>
                  <th className="px-4 py-4 text-start">{t.accounts.classCol}</th>
                  <th className="px-4 py-4 text-start">{t.accounts.usernameCol}</th>
                  <th className="px-4 py-4 text-start">{t.accounts.passwordCol}</th>
                  <th className="px-4 py-4 text-start">{t.accounts.statusCol}</th>
                  <th className="px-6 py-4 text-end">{t.accounts.actionsCol}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#142220]/6 bg-white">
                {visibleAccounts.map((acc) => {
                  const isRevealed = !!revealedIds[acc.id];
                  const isActive = acc.status === 'active';

                  return (
                    <tr key={acc.id} className="transition-colors hover:bg-[#FAF8F3]">
                      <td className="px-6 py-3.5 font-semibold text-[#142220]">{acc.name}</td>
                      <td className="px-4 py-3.5 text-xs text-[#4A5C59]">{acc.contextLabel}</td>
                      <td className="font-mono-num px-4 py-3.5 text-sm font-medium tracking-wider text-[#064E3B]">
                        {acc.username}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-2">
                          <span className="font-mono-num min-w-[70px] text-sm tracking-widest text-[#142220]">
                            {isRevealed ? acc.password : '••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleReveal(acc.id)}
                            aria-label={isRevealed ? t.accounts.hidePassword : t.accounts.showPassword}
                            title={isRevealed ? t.accounts.hidePassword : t.accounts.showPassword}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] text-[#4A5C59] transition-colors hover:bg-[#F2EEE4] hover:text-[#064E3B]"
                          >
                            {isRevealed ? (
                              <EyeOff size={15} strokeWidth={1.5} />
                            ) : (
                              <Eye size={15} strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-xs font-semibold ${
                            isActive ? 'text-[#065F46]' : 'text-[#991B1B]'
                          }`}
                        >
                          {isActive ? t.accounts.active : t.accounts.disabled}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-end">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onResetPassword(acc.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#142220]/12 bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#142220] transition-colors hover:bg-[#F2EEE4]"
                          >
                            <RefreshCw size={13} strokeWidth={1.5} />
                            <span>{t.accounts.resetPassword}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleStatus(acc.id)}
                            className={`cursor-pointer whitespace-nowrap rounded-[10px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                              isActive
                                ? 'border-[#DC2626]/25 bg-[#FDECEC] text-[#991B1B] hover:brightness-97'
                                : 'border-[#059669]/25 bg-[#E6F4EE] text-[#065F46] hover:brightness-97'
                            }`}
                          >
                            {isActive ? t.accounts.disable : t.accounts.enable}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Admin Gmail Modal */}
      {addAdminOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card w-full max-w-[440px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                Add Admin Gmail
              </h2>
              <button
                type="button"
                onClick={() => setAddAdminOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleAddAdminSubmit} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">Admin Gmail address</label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">Name / Role label</label>
                <input
                  type="text"
                  required
                  value={newAdminLabel}
                  onChange={(e) => setNewAdminLabel(e.target.value)}
                  placeholder="e.g. Vice Principal"
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  Firebase UID (optional — link later)
                </label>
                <input
                  type="text"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Paste UID later when ready"
                  className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-xs text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAddAdminOpen(false)}
                  className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                >
                  {t.classes.cancel}
                </button>
                <button
                  type="submit"
                  className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold"
                >
                  Save Admin Gmail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Login Modal (Teachers & Students) */}
      {createOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card w-full max-w-[440px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                {t.accounts.createTitle}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.accounts.accountType}
                </label>
                <select
                  value={newType}
                  onChange={(e) => {
                    const next = e.target.value as 'teacher' | 'student';
                    setNewType(next);
                    setNewPersonId(
                      next === 'teacher' ? teachers[0]?.id ?? '' : students[0]?.id ?? ''
                    );
                  }}
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="teacher">{t.accounts.teachersTab}</option>
                  <option value="student">{t.accounts.studentsTab}</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.accounts.selectPerson}
                </label>
                <select
                  value={newPersonId}
                  onChange={(e) => setNewPersonId(e.target.value)}
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                >
                  {personOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs leading-relaxed text-[#6E7F7C]">{t.accounts.generatedHint}</p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                >
                  {t.classes.cancel}
                </button>
                <button
                  type="submit"
                  className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold"
                >
                  {t.accounts.saveAccount}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Login Cards Modal */}
      {printOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071C19]/55 p-6 backdrop-blur-[3px]">
          <div className="printable-login-cards flex max-h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[22px] border border-[#D4A94A]/40 bg-[#FAF8F3] shadow-2xl">
            <div className="no-print flex items-center justify-between border-b border-[#D4A94A]/25 bg-white px-7 py-5">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                {t.accounts.printTitle} —{' '}
                {tab === 'teacher' ? t.accounts.teachersTab : t.accounts.studentsTab}
              </h2>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="fatuga-gold-btn inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] px-5 text-xs font-semibold"
                >
                  <Printer size={15} strokeWidth={1.7} />
                  <span>{t.accounts.printNow}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintOpen(false)}
                  className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                >
                  {t.accounts.close}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 overflow-y-auto p-7 sm:grid-cols-2 lg:grid-cols-3">
              {visibleAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#D4A94A]/55 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3 border-b border-[#D4A94A]/25 pb-3">
                    <BrandMark size={34} variant="emerald" />
                    <div className="min-w-0">
                      <div className="font-serif-display text-lg font-semibold leading-tight text-[#064E3B]">
                        {t.schoolName}
                      </div>
                      <div className="truncate text-[10.5px] text-[#6E7F7C]">
                        {acc.type === 'teacher' ? t.roles.teacher : t.roles.student}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-[#142220]">{acc.name}</div>
                    <div className="text-xs text-[#4A5C59]">{acc.contextLabel}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-[12px] bg-[#FAF8F3] px-3.5 py-2.5">
                    <div>
                      <div className="text-[10px] font-medium text-[#6E7F7C]">
                        {t.accounts.usernameCol}
                      </div>
                      <div className="font-mono-num text-sm font-semibold tracking-wider text-[#064E3B]">
                        {acc.username}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-[#6E7F7C]">
                        {t.accounts.pinLabel}
                      </div>
                      <div className="font-mono-num text-sm font-semibold tracking-wider text-[#064E3B]">
                        {acc.password}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
