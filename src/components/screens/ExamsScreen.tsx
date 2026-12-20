import { useMemo, useState, type FormEvent } from 'react';
import { Check, Eye, FileEdit, Plus, X } from 'lucide-react';
import type { TranslationDict } from '../../i18n';
import type { ClassItem, ExamSheet, Student } from '../../types';

interface ExamsScreenProps {
  t: TranslationDict;
  classes: ClassItem[];
  selectedClassId: string;
  onSelectClassId: (id: string) => void;
  students: Student[];
  exams: ExamSheet[];
  onUpdateMark: (sheetId: string, studentId: string, columnId: string, value: number) => void;
  onToggleStatus: (sheetId: string, status: 'draft' | 'published') => void;
  onCreateSheet: (classId: string, title: string) => string;
  onAddColumn: (sheetId: string, label: string, maxScore: number) => void;
}

export function ExamsScreen({
  t,
  classes,
  selectedClassId,
  onSelectClassId,
  students,
  exams,
  onUpdateMark,
  onToggleStatus,
  onCreateSheet,
  onAddColumn,
}: ExamsScreenProps) {
  const effectiveClassId = selectedClassId === 'all' ? classes[0]?.id ?? 'c10a' : selectedClassId;

  const classSheets = useMemo(
    () => exams.filter((s) => s.classId === effectiveClassId),
    [exams, effectiveClassId]
  );

  const [activeSheetId, setActiveSheetId] = useState<string>(classSheets[0]?.id ?? '');
  const activeSheet =
    classSheets.find((s) => s.id === activeSheetId) ?? classSheets[0] ?? null;

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === effectiveClassId),
    [students, effectiveClassId]
  );

  // Modals
  const [newSheetOpen, setNewSheetOpen] = useState(false);
  const [newSheetTitle, setNewSheetTitle] = useState('');
  const [newColOpen, setNewColOpen] = useState(false);
  const [newColLabel, setNewColLabel] = useState('Physics');
  const [newColMax, setNewColMax] = useState('25');

  const handleCreateSheet = (e: FormEvent) => {
    e.preventDefault();
    if (!newSheetTitle.trim()) return;
    const createdId = onCreateSheet(effectiveClassId, newSheetTitle.trim());
    setActiveSheetId(createdId);
    setNewSheetTitle('');
    setNewSheetOpen(false);
  };

  const handleCreateColumn = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSheet || !newColLabel.trim()) return;
    const maxNum = Math.max(1, Math.min(200, Number(newColMax) || 25));
    onAddColumn(activeSheet.id, newColLabel.trim(), maxNum);
    setNewColLabel('');
    setNewColOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Bar: Class Selector + Draft > Published switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-medium text-[#6E7F7C]">{t.exams.classLabel}</label>
            <select
              value={effectiveClassId}
              onChange={(e) => {
                const nextId = e.target.value;
                onSelectClassId(nextId);
                const firstSheet = exams.find((ex) => ex.classId === nextId);
                setActiveSheetId(firstSheet?.id ?? '');
              }}
              className="h-10 min-w-[200px] rounded-[12px] border border-[#D4A94A]/35 bg-white px-3 text-xs font-semibold text-[#064E3B] focus:border-[#0F766E] focus:outline-none"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.grade} — {t.classes.section} {cls.section}
                </option>
              ))}
            </select>
          </div>
          <p className="max-w-md text-xs text-[#4A5C59]">{t.exams.subtitle}</p>
        </div>

        {activeSheet && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-[#4A5C59]">
              {activeSheet.status === 'published' ? t.exams.publishedNotice : t.exams.draftNotice}
            </span>
            <div
              className="inline-flex items-center gap-1 rounded-[14px] border border-[#D4A94A]/35 bg-white p-1"
              role="group"
              aria-label="Sheet publication status"
            >
              <button
                type="button"
                onClick={() => onToggleStatus(activeSheet.id, 'draft')}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeSheet.status === 'draft'
                    ? 'bg-[#FEF4E2] text-[#92400E]'
                    : 'text-[#6E7F7C] hover:text-[#142220]'
                }`}
              >
                <FileEdit size={13} strokeWidth={1.6} />
                <span>{t.exams.draft}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleStatus(activeSheet.id, 'published')}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeSheet.status === 'published'
                    ? 'bg-[#064E3B] text-[#FAF8F3]'
                    : 'text-[#6E7F7C] hover:text-[#142220]'
                }`}
              >
                <Eye size={13} strokeWidth={1.6} />
                <span>{t.exams.published}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sheet Tabs Bar ("Quiz 1", "Midterm", "Homework", "+ New Sheet") */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4A94A]/28 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {classSheets.map((sheet) => {
            const isActive = activeSheet?.id === sheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => setActiveSheetId(sheet.id)}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#064E3B] text-[#FAF8F3] shadow-[0_8px_18px_-10px_rgba(6,78,59,0.6)]'
                    : 'border border-[#142220]/10 bg-white text-[#4A5C59] hover:bg-[#F2EEE4] hover:text-[#142220]'
                }`}
              >
                <span>{sheet.title}</span>
                <span
                  className={`text-[10px] font-medium ${
                    isActive ? 'text-[#E6C675]' : 'text-[#6E7F7C]'
                  }`}
                >
                  {sheet.status === 'published' ? t.exams.published : t.exams.draft}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setNewSheetOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-dashed border-[#D4A94A]/70 bg-[#FAF8F3] px-3.5 py-2 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#F2EEE4]"
          >
            <Plus size={14} strokeWidth={1.8} />
            <span>{t.exams.newSheet.replace(/^\+\s*/, '')}</span>
          </button>
        </div>

        {activeSheet && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
              <Check size={14} strokeWidth={2} />
              <span>{t.exams.autosave}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setNewColLabel('');
                setNewColOpen(true);
              }}
              className="fatuga-gold-btn flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[12px] px-4 text-xs font-semibold"
            >
              <Plus size={14} strokeWidth={2} />
              <span>{t.exams.addColumn.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        )}
      </div>

      {/* Marks Spreadsheet */}
      {!activeSheet ? (
        <div className="fatuga-card flex flex-col items-center justify-center gap-4 rounded-[18px] py-20 text-center">
          <p className="text-sm text-[#4A5C59]">{t.results.noPublishedMarks}</p>
          <button
            type="button"
            onClick={() => setNewSheetOpen(true)}
            className="fatuga-gold-btn cursor-pointer rounded-[12px] px-5 py-2.5 text-xs font-semibold"
          >
            {t.exams.newSheet}
          </button>
        </div>
      ) : (
        <div className="fatuga-card overflow-hidden rounded-[18px]">
          <div className="spreadsheet-scroll overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-start text-[13px]">
              <thead>
                <tr className="border-b border-[#D4A94A]/22 bg-[#F7F4EC] text-xs font-semibold text-[#4A5C59]">
                  <th className="sticky start-0 z-10 w-[260px] border-e border-[#D4A94A]/20 bg-[#F7F4EC] px-6 py-4 text-start">
                    {t.exams.studentName}
                  </th>
                  {activeSheet.columns.map((col) => (
                    <th key={col.id} className="min-w-[116px] px-3 py-4 text-center">
                      <div className="text-[#142220]">{col.label}</div>
                      <div className="font-mono-num mt-0.5 text-[10.5px] font-medium text-[#6E7F7C]">
                        / {col.maxScore}
                      </div>
                    </th>
                  ))}
                  <th className="border-s border-[#142220]/8 px-5 py-4 text-end text-[#064E3B]">
                    {t.exams.total}
                  </th>
                  <th className="px-5 py-4 text-end text-[#064E3B]">{t.exams.average}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#142220]/6 bg-white">
                {classStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeSheet.columns.length + 3}
                      className="px-6 py-14 text-center text-sm text-[#6E7F7C]"
                    >
                      {t.students.emptyState}
                    </td>
                  </tr>
                ) : (
                  classStudents.map((st) => {
                    const rowMarks = activeSheet.marks[st.id] ?? {};
                    const total = activeSheet.columns.reduce(
                      (sum, col) => sum + (Number(rowMarks[col.id]) || 0),
                      0
                    );
                    const maxTotal = activeSheet.columns.reduce((sum, col) => sum + col.maxScore, 0);
                    const pct = maxTotal > 0 ? ((total / maxTotal) * 100).toFixed(1) : '0.0';

                    return (
                      <tr key={st.id} className="group transition-colors hover:bg-[#FAF8F3]">
                        <td className="sticky start-0 z-10 border-e border-[#D4A94A]/18 bg-white px-6 py-2.5 group-hover:bg-[#FAF8F3]">
                          <div className="font-semibold text-[#142220]">{st.fullName}</div>
                          <div className="font-mono-num text-[11px] text-[#6E7F7C]">{st.code}</div>
                        </td>

                        {activeSheet.columns.map((col) => {
                          const val = rowMarks[col.id] ?? 0;
                          return (
                            <td key={col.id} className="px-2 py-2 text-center">
                              <input
                                type="number"
                                min={0}
                                max={col.maxScore}
                                value={val}
                                aria-label={`${st.fullName} ${col.label}`}
                                onChange={(e) => {
                                  const raw = Number(e.target.value);
                                  const clamped = Number.isFinite(raw)
                                    ? Math.max(0, Math.min(col.maxScore, raw))
                                    : 0;
                                  onUpdateMark(activeSheet.id, st.id, col.id, clamped);
                                }}
                                className="font-mono-num h-9 w-[86px] rounded-[10px] border border-[#142220]/10 bg-[#FAF8F3] px-2 text-center text-sm font-medium text-[#142220] transition-colors focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4A94A]/25"
                              />
                            </td>
                          );
                        })}

                        <td className="font-mono-num border-s border-[#142220]/8 px-5 py-3 text-end text-sm font-semibold text-[#064E3B]">
                          {total}
                          <span className="text-[11px] font-normal text-[#6E7F7C]">/{maxTotal}</span>
                        </td>
                        <td className="font-mono-num px-5 py-3 text-end text-sm font-semibold text-[#0F766E]">
                          {pct}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Sheet Modal */}
      {newSheetOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card w-full max-w-[420px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                {t.exams.newSheetTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNewSheetOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleCreateSheet} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.exams.sheetNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newSheetTitle}
                  onChange={(e) => setNewSheetTitle(e.target.value)}
                  placeholder="e.g. Final Exam"
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setNewSheetOpen(false)}
                  className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                >
                  {t.classes.cancel}
                </button>
                <button
                  type="submit"
                  className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold"
                >
                  {t.exams.createSheet}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Column Modal */}
      {newColOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#071C19]/45 p-6 backdrop-blur-[3px]">
          <div className="fatuga-card w-full max-w-[420px] rounded-[20px] bg-[#FAF8F3] p-7">
            <div className="flex items-center justify-between border-b border-[#D4A94A]/25 pb-4">
              <h2 className="font-serif-display text-[26px] font-semibold text-[#064E3B]">
                {t.exams.newColumnTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNewColOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[12px] text-[#4A5C59] hover:bg-[#F2EEE4]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleCreateColumn} className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.exams.subjectLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newColLabel}
                  onChange={(e) => setNewColLabel(e.target.value)}
                  placeholder="e.g. Physics, English, Somali"
                  className="h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#4A5C59]">
                  {t.exams.maxScoreLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  required
                  value={newColMax}
                  onChange={(e) => setNewColMax(e.target.value)}
                  className="font-mono-num h-11 rounded-[12px] border border-[#142220]/14 bg-white px-3.5 text-sm text-[#142220] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setNewColOpen(false)}
                  className="h-10 cursor-pointer rounded-[12px] border border-[#142220]/14 bg-white px-4 text-xs font-semibold text-[#4A5C59]"
                >
                  {t.classes.cancel}
                </button>
                <button
                  type="submit"
                  className="fatuga-gold-btn h-10 cursor-pointer rounded-[12px] px-5 text-xs font-semibold"
                >
                  {t.exams.createColumn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
