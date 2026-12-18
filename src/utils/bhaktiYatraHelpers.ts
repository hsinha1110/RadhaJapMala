const SUPPORTED_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

export const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

export const getCurrentWeekKey = (date = new Date()): string => {
    const utcDate = new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
    const dayNum = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(
        ((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
    );
    return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

export const getTodayKey = (date = new Date()): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};