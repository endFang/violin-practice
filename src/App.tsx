import { useMemo, useState } from 'react';
import { ExternalLink, Play, Square, X } from 'lucide-react';
import practiceJson from './data/practice.json';
import {
  FILTER_CATEGORIES,
  type FilterCategory,
  type PracticeEntry,
} from './types';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  getYouTubeWatchUrl,
} from './utils/youtube';
import FourStringsGraphic from './components/FourStringsGraphic';

const entries = practiceJson as PracticeEntry[];

interface GroupedSection {
  key: string;
  composer: string;
  bookTitle?: string;
  sortLabel: string;
  items: PracticeEntry[];
}

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function formatLearnedDate(value?: string | number): string {
  if (value === undefined || value === null) return '';
  const raw = String(value).trim();
  if (!raw) return '';

  const match = /^(\d{4})(?:[-/.](\d{1,2})(?:[-/.](\d{1,2}))?)?$/.exec(raw);
  if (!match) return `learned ${raw}`;

  const [, year, monthStr, dayStr] = match;
  if (!monthStr) return `learned ${year}`;

  const monthIdx = Number(monthStr) - 1;
  if (monthIdx < 0 || monthIdx > 11) return `learned ${raw}`;
  const monthName = SHORT_MONTHS[monthIdx];

  if (!dayStr) return `learned ${monthName} ${year}`;
  return `learned ${monthName} ${Number(dayStr)}, ${year}`;
}

function NowPlayingPanel({
  entry,
  videoId,
  onClose,
}: {
  entry: PracticeEntry;
  videoId: string;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="font-poster text-[14px] italic tracking-[0.03em] text-[#C43728]">
          Now Playing
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video and return to strings graphic"
          className="inline-flex cursor-pointer items-center gap-1 text-[14px] text-[#55524B] transition-colors hover:text-[#181715]"
        >
          <span>Close</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="aspect-video w-full overflow-hidden border border-[#181715] bg-[#181715]">
        <iframe
          src={getYouTubeEmbedUrl(videoId)}
          title={`${entry.composer} — ${entry.title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <div className="mt-4 border-t border-[#181715]/20 pt-3.5">
        <p className="font-poster text-[15px] tracking-[0.04em] uppercase text-[#181715]">
          {entry.composer}
          {entry.bookTitle ? (
            <span className="font-sans text-[15px] italic normal-case tracking-normal text-[#55524B]">
              {' '}
              — {entry.bookTitle}
            </span>
          ) : null}
        </p>
        <p className="mt-1 text-[19px] font-medium leading-snug text-[#181715]">
          {entry.title}
        </p>
        {entry.comment && (
          <p className="font-note mt-2 text-[19px] leading-[1.32] text-[#4E4A43]">
            {entry.comment}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between text-[14px] text-[#635F56]">
          <span className="font-note text-[17px] text-[#6F6A61]">
            {formatLearnedDate(entry.learnedDate)}
          </span>
          <a
            href={getYouTubeWatchUrl(videoId)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[14px] text-[#181715] underline underline-offset-4 transition-colors hover:text-[#C43728]"
          >
            <span>YouTube</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [playingEntryId, setPlayingEntryId] = useState<string | null>(null);

  const filteredEntries = useMemo(
    () =>
      activeCategory === 'All'
        ? entries
        : entries.filter((entry) => entry.category === activeCategory),
    [activeCategory]
  );

  const recordedCount = useMemo(
    () => filteredEntries.filter((e) => Boolean(extractYouTubeId(e.youtubeUrl))).length,
    [filteredEntries]
  );

  const summaryText = `${filteredEntries.length} ${
    filteredEntries.length === 1 ? 'piece' : 'pieces'
  } · ${recordedCount} recorded`;

  // Group entries by "composer — bookTitle" (or just "composer" for standalone pieces) and sort A–Z
  const alphabeticalSections = useMemo<GroupedSection[]>(() => {
    const map = new Map<string, GroupedSection>();

    for (const entry of filteredEntries) {
      const composer = entry.composer.trim();
      const bookTitle = entry.bookTitle?.trim() || undefined;
      const key = `${composer.toLowerCase()}::${(bookTitle ?? '').toLowerCase()}`;
      const existing = map.get(key);

      if (existing) {
        existing.items.push(entry);
      } else {
        map.set(key, {
          key,
          composer,
          bookTitle,
          sortLabel: bookTitle ? `${composer} — ${bookTitle}` : composer,
          items: [entry],
        });
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.sortLabel.localeCompare(b.sortLabel, undefined, { sensitivity: 'base' })
    );
  }, [filteredEntries]);

  const playingEntry = useMemo(
    () => entries.find((e) => e.id === playingEntryId) ?? null,
    [playingEntryId]
  );
  const playingVideoId = extractYouTubeId(playingEntry?.youtubeUrl);

  return (
    <div className="min-h-screen w-full bg-[#F4F1E8] p-3 text-[#181715] sm:p-5 lg:h-screen lg:overflow-hidden lg:p-7">
      {/* Crisp Architectural Concert Poster Outer Frame */}
      <div className="mx-auto flex min-h-[calc(100vh-1.5rem)] max-w-[1440px] flex-col border border-[#181715] bg-[#F4F1E8] sm:min-h-[calc(100vh-2.5rem)] lg:h-full lg:min-h-0">
        {/* Top Structural Grid Strip */}
        <header className="flex shrink-0 flex-col border-b border-[#181715] lg:h-13 lg:flex-row">
          <div className="hidden items-center px-7 lg:flex lg:w-[37%] lg:border-r lg:border-[#181715]">
            <span className="printed-num text-[14px] italic text-[#635F56]">{summaryText}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:w-[63%] lg:justify-end lg:py-0">
            <span className="printed-num text-[14px] italic text-[#635F56] lg:hidden">
              {summaryText}
            </span>

            <nav aria-label="Category filter" className="flex items-center gap-5 sm:gap-7">
              {FILTER_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`font-poster cursor-pointer whitespace-nowrap text-[17px] tracking-[0.015em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#181715] ${
                      isActive
                        ? 'text-[#C43728] underline decoration-[#C43728] decoration-[1.25px] underline-offset-[6px]'
                        : 'text-[#181715]/75 hover:text-[#181715]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Main Split Poster Grid: Static Left Column + Independently Scrollable Right List */}
        <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
          {/* STATIC LEFT COLUMN: Practice Masthead + Four Strings & Bow (or Active YouTube Stage) */}
          <aside className="flex shrink-0 flex-col border-b border-[#181715] lg:min-h-0 lg:w-[37%] lg:overflow-hidden lg:border-r lg:border-b-0">
            <div className="shrink-0 border-b border-[#181715] px-5 py-5 text-center sm:px-8 sm:py-6">
              <h1 className="font-poster text-[clamp(3.35rem,5.6vw,5.4rem)] font-normal leading-[0.95] tracking-[0.02em] text-[#181715]">
                Practice
              </h1>
            </div>

            <div className="swiss-scroll flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
              {playingEntry && playingVideoId ? (
                <NowPlayingPanel
                  entry={playingEntry}
                  videoId={playingVideoId}
                  onClose={() => setPlayingEntryId(null)}
                />
              ) : (
                <FourStringsGraphic />
              )}
            </div>
          </aside>

          {/* INDEPENDENTLY SCROLLABLE RIGHT COLUMN: Alphabetical Concert Programme */}
          <main className="swiss-scroll flex-1 lg:min-h-0 lg:overflow-y-auto">
            {alphabeticalSections.length === 0 ? (
              <div className="flex h-full items-center justify-center px-8 py-20">
                <p className="text-[18px] italic text-[#635F56]">
                  {activeCategory === 'All'
                    ? 'No pieces recorded yet.'
                    : 'No pieces recorded in this category.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#181715]">
                {alphabeticalSections.map((section) => (
                  <section
                    key={section.key}
                    aria-label={section.sortLabel}
                    className="px-5 py-7 sm:px-10 sm:py-9"
                  >
                    {/* Alphabetical Printed "COMPOSER — Book Title" (or just "COMPOSER") */}
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h2 className="leading-snug text-[#181715]">
                        <span className="font-poster text-[19px] tracking-[0.04em] uppercase sm:text-[21px]">
                          {section.composer}
                        </span>
                        {section.bookTitle && (
                          <>
                            <span className="mx-2 text-[#181715]/45" aria-hidden="true">
                              —
                            </span>
                            <span className="text-[18px] italic text-[#423F39] sm:text-[19px]">
                              {section.bookTitle}
                            </span>
                          </>
                        )}
                      </h2>
                      <span className="printed-num text-[14px] italic text-[#69655C]">
                        {section.items.length}{' '}
                        {section.items.length === 1 ? 'piece' : 'pieces'}
                      </span>
                    </div>

                    {/* Spacious Single-Column Printed Piece Rows */}
                    <ul className="border-t border-[#181715]">
                      {section.items.map((entry, idx) => {
                        const videoId = extractYouTubeId(entry.youtubeUrl);
                        const isPlaying = playingEntryId === entry.id && Boolean(videoId);
                        const learnedLabel = formatLearnedDate(entry.learnedDate);

                        return (
                          <li
                            key={entry.id}
                            className={`border-b border-[#181715]/15 py-4.5 transition-colors last:border-b-0 sm:py-5 ${
                              isPlaying ? 'bg-[#C43728]/[0.045] -mx-4 px-4' : ''
                            }`}
                          >
                            <div className="flex items-start gap-4 sm:gap-5">
                              {/* Printed Sequential Entry Number */}
                              <span className="font-poster printed-num w-6 shrink-0 pt-0.5 text-[16px] text-[#69655C]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>

                              {/* Piece Title + Handwritten Penciled Note & Learned Year Below */}
                              <div className="min-w-0 flex-1">
                                <p className="text-[20px] font-medium leading-snug text-[#181715] sm:text-[21px]">
                                  {entry.title}
                                </p>

                                {(entry.comment || learnedLabel) && (
                                  <p className="font-note mt-1.5 max-w-[58ch] text-[18.5px] leading-[1.45] text-[#4E4A43] sm:text-[19.5px]">
                                    {entry.comment && <span>{entry.comment}</span>}
                                    {learnedLabel && (
                                      <span
                                        className={`whitespace-nowrap text-[#767168] ${
                                          entry.comment ? 'ml-2' : ''
                                        }`}
                                      >
                                        {entry.comment ? `— ${learnedLabel}` : learnedLabel}
                                      </span>
                                    )}
                                  </p>
                                )}
                              </div>

                              {/* Optional Vermilion Play Button */}
                              <div className="flex w-9 shrink-0 items-center justify-end">
                                {videoId ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPlayingEntryId(isPlaying ? null : entry.id)
                                    }
                                    aria-label={
                                      isPlaying
                                        ? `Stop ${entry.title}`
                                        : `Play recording of ${entry.title}`
                                    }
                                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-[#181715] ${
                                      isPlaying
                                        ? 'border-[#C43728] bg-[#C43728] text-[#F4F1E8]'
                                        : 'border-transparent text-[#C43728] hover:border-[#C43728]/40 hover:bg-[#C43728]/[0.06]'
                                    }`}
                                  >
                                    {isPlaying ? (
                                      <Square className="h-3 w-3 fill-current" />
                                    ) : (
                                      <Play className="h-3.5 w-3.5 translate-x-[1px] stroke-[2]" />
                                    )}
                                  </button>
                                ) : (
                                  <span className="h-9 w-9" aria-hidden="true" />
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </main>
        </div>

        {/* Bottom Poster Footnote Strip */}
        <footer className="flex shrink-0 flex-col border-t border-[#181715] text-[13.5px] italic text-[#635F56] lg:h-10 lg:flex-row">
          <div className="flex items-center px-5 py-2 sm:px-8 lg:w-[37%] lg:border-r lg:border-[#181715] lg:px-7 lg:py-0">
            <span>A personal log of violin study &amp; recordings.</span>
          </div>
          <div className="flex items-center justify-between border-t border-[#181715]/15 px-5 py-2 sm:px-8 lg:w-[63%] lg:justify-end lg:border-t-0 lg:py-0">
            <span className="printed-num">
              Copyright © {new Date().getFullYear()} Practice. All rights reserved.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
