import { useMemo, useState } from 'react';
import { Check, Copy, Download, Pencil, Trash2, X } from 'lucide-react';
import {
  PRACTICE_CATEGORIES,
  type PracticeCategory,
  type PracticeEntry,
} from '../types';
import { extractYouTubeId } from '../utils/youtube';

interface JsonHelperDrawerProps {
  entries: PracticeEntry[];
  onChangeEntries: (next: PracticeEntry[]) => void;
  onClose: () => void;
}

interface FormState {
  composer: string;
  bookTitle: string;
  title: string;
  category: PracticeCategory;
  learnedYear: string;
  youtubeUrl: string;
  comment: string;
}

const createEmptyForm = (): FormState => ({
  composer: '',
  bookTitle: '',
  title: '',
  category: 'Repertoire',
  learnedYear: String(new Date().getFullYear()),
  youtubeUrl: '',
  comment: '',
});

const INPUT_CLASS =
  'mt-1 w-full border-b border-[#141413]/35 bg-transparent py-1.5 focus:border-[#141413] focus:outline-none';
const LABEL_CLASS = 'block font-mono text-[11px] uppercase text-[#66635B]';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

export default function JsonHelperDrawer({
  entries,
  onChangeEntries,
  onClose,
}: JsonHelperDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(createEmptyForm);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const existingComposers = useMemo(
    () => Array.from(new Set(entries.map((e) => e.composer.trim()))).sort(),
    [entries]
  );

  const existingBooks = useMemo(
    () =>
      Array.from(
        new Set(entries.map((e) => e.bookTitle?.trim()).filter(Boolean) as string[])
      ).sort(),
    [entries]
  );

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setError(null);
  };

  const loadForEdit = (entry: PracticeEntry) => {
    setEditingId(entry.id);
    setForm({
      composer: entry.composer,
      bookTitle: entry.bookTitle ?? '',
      title: entry.title,
      category: entry.category,
      learnedYear: entry.learnedYear !== undefined ? String(entry.learnedYear) : '',
      youtubeUrl: entry.youtubeUrl ?? '',
      comment: entry.comment ?? '',
    });
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const composer = form.composer.trim();
    const title = form.title.trim();
    const bookTitle = form.bookTitle.trim();
    const youtubeUrl = form.youtubeUrl.trim();
    const comment = form.comment.trim();
    const parsedYear = form.learnedYear.trim();

    if (!composer || !title) {
      setError('Composer and Piece Title are required.');
      return;
    }

    if (youtubeUrl && !extractYouTubeId(youtubeUrl)) {
      setError('Please enter a valid YouTube link (youtube.com or youtu.be).');
      return;
    }

    const learnedYear = /^\d{4}$/.test(parsedYear) ? Number(parsedYear) : parsedYear || undefined;

    const cleanEntry: PracticeEntry = {
      id: editingId ?? `${slugify(composer) || 'piece'}-${Date.now().toString(36).slice(-4)}`,
      composer,
      ...(bookTitle ? { bookTitle } : {}),
      title,
      category: form.category,
      ...(learnedYear !== undefined ? { learnedYear } : {}),
      ...(youtubeUrl ? { youtubeUrl } : {}),
      ...(comment ? { comment } : {}),
    };

    onChangeEntries(
      editingId
        ? entries.map((item) => (item.id === editingId ? cleanEntry : item))
        : [...entries, cleanEntry]
    );
    resetForm();
  };

  const handleDelete = (id: string) => {
    onChangeEntries(entries.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  const jsonOutput = useMemo(() => JSON.stringify(entries, null, 2) + '\n', [entries]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard access was blocked—use Download practice.json instead.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'practice.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#141413]/25 backdrop-blur-[1px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Update practice.json"
        className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-[#141413] bg-[#F4F2EC] text-[#141413]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#141413] px-6 py-4">
          <div>
            <h2 className="text-[15px] font-bold tracking-[0.02em] uppercase">
              Update practice.json
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#66635B]">
              Edit here, then copy or download into src/data/practice.json
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close JSON helper"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#55524B] hover:text-[#141413]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form + Quick Entry List */}
        <div className="swiss-scroll flex-1 overflow-y-auto px-6 py-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="border border-[#C93B2B] bg-[#C93B2B]/[0.06] px-3 py-2 text-[13px] text-[#C93B2B]">
                {error}
              </p>
            )}

            <div>
              <label className={LABEL_CLASS}>Composer *</label>
              <input
                type="text"
                list="composer-suggestions"
                value={form.composer}
                onChange={(e) => updateField('composer', e.target.value)}
                placeholder="e.g., Franz Wohlfahrt"
                required
                className={`${INPUT_CLASS} text-[15px]`}
              />
              <datalist id="composer-suggestions">
                {existingComposers.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={LABEL_CLASS}>
                Book Title (optional — leave blank for a single piece)
              </label>
              <input
                type="text"
                list="book-suggestions"
                value={form.bookTitle}
                onChange={(e) => updateField('bookTitle', e.target.value)}
                placeholder="e.g., 60 Studies for the Violin, Op. 45"
                className={`${INPUT_CLASS} text-[14px]`}
              />
              <datalist id="book-suggestions">
                {existingBooks.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={LABEL_CLASS}>Piece Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g., Study No. 12 — Détaché"
                required
                className={`${INPUT_CLASS} text-[15px]`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value as PracticeCategory)}
                  className={`${INPUT_CLASS} text-[14px]`}
                >
                  {PRACTICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Learned Year</label>
                <input
                  type="text"
                  value={form.learnedYear}
                  onChange={(e) => updateField('learnedYear', e.target.value)}
                  placeholder="2026"
                  maxLength={10}
                  className={`${INPUT_CLASS} font-mono text-[14px] tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>YouTube URL (optional)</label>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => updateField('youtubeUrl', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className={`${INPUT_CLASS} text-[13px]`}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Short Comment (optional)</label>
              <textarea
                rows={2}
                value={form.comment}
                onChange={(e) => updateField('comment', e.target.value)}
                placeholder="Bowing, shifting, or tone note…"
                className="mt-1 w-full resize-none border border-[#141413]/25 bg-[#FAF8F3] p-2.5 text-[13.5px] leading-relaxed focus:border-[#141413] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 cursor-pointer bg-[#141413] px-4 py-2 text-[13px] font-medium text-[#F4F2EC] transition-opacity hover:opacity-85"
              >
                {editingId ? 'Update Entry' : 'Add Entry to Preview'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer border border-[#141413]/30 px-3 py-2 text-[13px] hover:bg-[#141413]/5"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Existing Entries Quick Edit/Delete List */}
          <div className="mt-7 border-t border-[#141413] pt-4">
            <p className="mb-2 font-mono text-[11px] uppercase text-[#66635B]">
              Current Entries ({entries.length})
            </p>
            <ul className="divide-y divide-[#141413]/15">
              {entries.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2 text-[13px]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#141413]">{item.title}</p>
                    <p className="truncate text-[11px] text-[#66635B]">
                      {item.composer}
                      {item.learnedYear ? ` · ${item.learnedYear}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => loadForEdit(item)}
                      aria-label={`Edit ${item.title}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#55524B] hover:text-[#141413]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#55524B] hover:text-[#C93B2B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Export Footer */}
        <div className="border-t border-[#141413] bg-[#ECE9E0] px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyJson}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 bg-[#C93B2B] px-4 py-2.5 text-[13px] font-medium text-[#F4F2EC] transition-opacity hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied JSON!' : 'Copy JSON'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#141413] bg-[#F4F2EC] px-4 py-2.5 text-[13px] font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-[#F4F2EC]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download File</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
