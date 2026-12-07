'use client';

import { useDocsSearch } from 'fumadocs-core/search/client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import {
  SearchDialog as SearchDialogPrimitive,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { useMemo } from 'react';

/**
 * Locale-scoped static documentation search over the exported `/api/search` index.
 */
const RESULT_LIMIT = 50;
const searchCopy: Record<string, { prompt: string; limited: (count: number) => string }> = {
  zh: { prompt: '输入关键词，搜索标题、章节与正文。', limited: (count) => `共 ${count} 条结果，仅显示前 ${RESULT_LIMIT} 条。` },
  en: { prompt: 'Search titles, sections, and page content.', limited: (count) => `${count} results; showing the first ${RESULT_LIMIT}.` },
  de: { prompt: 'Titel, Abschnitte und Seiteninhalte durchsuchen.', limited: (count) => `${count} Treffer; die ersten ${RESULT_LIMIT} werden angezeigt.` },
  fr: { prompt: 'Recherchez dans les titres, sections et contenus.', limited: (count) => `${count} résultats ; les ${RESULT_LIMIT} premiers sont affichés.` },
};

export default function SearchDialog(props: SharedProps) {
  const { locale } = useI18n();

  // Memoize the client so re-renders do not trigger infinite useDocsSearch updates.
  const client = useMemo(() => staticClient({ locale }), [locale]);

  const { search, setSearch, query } = useDocsSearch({ client });
  const copy = searchCopy[locale ?? 'en'] ?? searchCopy.en;
  const items = Array.isArray(query.data) ? query.data : [];
  const visibleItems = items.slice(0, RESULT_LIMIT);

  return (
    <SearchDialogPrimitive
      search={search}
      onSearchChange={setSearch}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        {search.trim().length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-fd-muted-foreground">{copy.prompt}</p>
        ) : (
          <SearchDialogList items={visibleItems} />
        )}
        {items.length > RESULT_LIMIT && (
          <SearchDialogFooter>
            <span className="text-xs text-fd-muted-foreground">{copy.limited(items.length)}</span>
          </SearchDialogFooter>
        )}
      </SearchDialogContent>
    </SearchDialogPrimitive>
  );
}
