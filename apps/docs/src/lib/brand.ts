/**
 * The site's name, the same in every language.
 *
 * One constant rather than the word typed into every surface that shows it —
 * the masthead, the footer, the title, the share card, the manifest and the
 * agent index — because a name typed six times is renamed five times.
 *
 * Self-contained on purpose. The browser suite imports it, and that suite runs
 * against a downloaded export without the generator — anything this file pulls
 * in at runtime would have to exist there too.
 */
export const BRAND_NAME = 'Folio'
