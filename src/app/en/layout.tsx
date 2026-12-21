/*
 * The English pages (src/config/english.ts).
 *
 * The root layout prints <html lang="nl"> for the whole site and cannot see
 * the URL without turning every page dynamic, so lang="en" is set here on the
 * page content, and by Navigation, Footer and the cookie banner on their own
 * elements when they render in English. A second root layout (a route group
 * per language) would put "en" on <html> itself, but only by moving every
 * existing route into a group.
 */
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <div lang="en">{children}</div>;
}
