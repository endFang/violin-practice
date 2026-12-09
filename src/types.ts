export type PracticeCategory = 'Repertoire' | 'Etude' | 'Scales';

export type FilterCategory = 'All' | PracticeCategory;

export interface PracticeEntry {
  id: string;
  /** Required: composer or author name */
  composer: string;
  /** Required: piece or study title */
  title: string;
  /** Optional: book or collection title (omit for standalone single pieces) */
  bookTitle?: string;
  /** Practice category for filtering */
  category: PracticeCategory;
  /** Optional: date learned — YYYY, YYYY-MM, or YYYY-MM-DD */
  learnedDate?: string | number;
  /** Optional: short practice comment shown beneath the piece */
  comment?: string;
  /** Optional: YouTube link to enable the Play button */
  youtubeUrl?: string;
}

export const PRACTICE_CATEGORIES: PracticeCategory[] = ['Repertoire', 'Etude', 'Scales'];

export const FILTER_CATEGORIES: FilterCategory[] = ['All', ...PRACTICE_CATEGORIES];
