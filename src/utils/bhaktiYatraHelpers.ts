
export type SupportedLanguage =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

const SUPPORTED_LANGS = new Set<SupportedLanguage>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

/**
 * Normalize language codes.
 * Examples:
 * hi-IN -> hi
 * en-US -> en
 * mr_IN -> mr
 */
export const normalizeLang = (
    lng?: string,
): SupportedLanguage => {
    const base = (lng || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    return SUPPORTED_LANGS.has(base as SupportedLanguage)
        ? (base as SupportedLanguage)
        : 'hi';
};

/**
 * Returns ISO week key.
 * Example: 2026-W51
 * Week starts on Monday.
 */
export const getCurrentWeekKey = (
    date: Date = new Date(),
): string => {
    const utcDate = new Date(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
        ),
    );

    const dayNum = utcDate.getUTCDay() || 7;

    utcDate.setUTCDate(
        utcDate.getUTCDate() + 4 - dayNum,
    );

    const year = utcDate.getUTCFullYear();

    const yearStart = new Date(
        Date.UTC(year, 0, 1),
    );

    const weekNo = Math.ceil(
        (
            (utcDate.getTime() - yearStart.getTime()) /
            86400000 +
            1
        ) / 7,
    );

    return `${year}-W${String(weekNo).padStart(2, '0')}`;
};

/**
 * Returns local date key.
 * Example: 2026-12-18
 *
 * Uses local date instead of UTC to avoid
 * timezone-related date changes.
 */
export const getTodayKey = (
    date: Date = new Date(),
): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};
