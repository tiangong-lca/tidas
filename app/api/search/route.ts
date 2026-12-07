import { isCategoryIndex } from '@/lib/ia';
import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;

const searchableSource: typeof source = {
  ...source,
  getPages: (language) => source.getPages(language).filter((page) => !isCategoryIndex(page.slugs)),
};

// zero config: the default `multilingual` mode works for every language
export const { staticGET: GET } = createFromSource(searchableSource);
