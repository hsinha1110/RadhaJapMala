
import type { ThemeType } from '@/styles/colors';

export type AartiLangCode =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

export type LocalizedAartiText =
    Record<AartiLangCode, string>;

export interface AartiDataItem {
    id: string;
    title: LocalizedAartiText;
    subtitle: LocalizedAartiText;
    summary: LocalizedAartiText;
    lyrics: LocalizedAartiText;
}

export interface AartiLyricsModalProps {
    visible: boolean;
    aarti: AartiDataItem | null;
    lang?: AartiLangCode | string;
    language?: AartiLangCode | string;
    theme: ThemeType;
    closeLabel: string;
    onClose: () => void;
}
