import ProblemPage, { problemPageMetadata } from '@/components/ProblemPage/ProblemPage';

/*
 * English version of /contactslot-draait-niet, for English-language ads.
 * Content: src/config/problemPages.en.ts (a translation of the Dutch entry).
 */
const SLUG = 'contactslot-draait-niet';

export const metadata = problemPageMetadata(SLUG, 'en');

export default function Page() {
  return <ProblemPage slug={SLUG} lang="en" />;
}
