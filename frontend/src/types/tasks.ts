import { getLanguageDisplayName } from '../lib/language';

export type Tasks = {
    id: number;
    title: string;
    description: string;
    tags: string;
    status: string;
    c_type: string;
    questions: [question_text: string, answers: []];
    difficulty: string;
    language: string;
    points: number;
    created_at: string;
    updated_at: string;
    user_progress?: {
        status: string;
        submitted_code?: string;
        submitted_at?: string;
        mentor_feedback?: string;
        mentor_score?: number;
        completed_at?: string;
        attempts?: number;
    } | null;
};

export interface ChallengeViewProps {
    challenge: any;
}


export interface ChallengeCardProps {
    challenge: any;
    loadChallenges?: () => void;
    is_staff: boolean;
}

export const LANGUAGE_LABELS: Record<string, string> = {
    py: getLanguageDisplayName('py'),
    go: getLanguageDisplayName('go'),
    dart: getLanguageDisplayName('dart'),
    rs: getLanguageDisplayName('rs'),
    kt: getLanguageDisplayName('kt'),
    swift: getLanguageDisplayName('swift'),
    java: getLanguageDisplayName('java'),
    js: getLanguageDisplayName('js'),
    ts: getLanguageDisplayName('ts'),
    jsx: getLanguageDisplayName('jsx'),
    tsx: getLanguageDisplayName('tsx'),
    html: getLanguageDisplayName('html'),
    css: getLanguageDisplayName('css'),
    c: getLanguageDisplayName('c'),
    cpp: getLanguageDisplayName('cpp'),
    md: getLanguageDisplayName('md'),
    json: getLanguageDisplayName('json'),
    xml: getLanguageDisplayName('xml'),
    csv: getLanguageDisplayName('csv'),
    yaml: getLanguageDisplayName('yaml'),
    yml: getLanguageDisplayName('yml'),
    pem: getLanguageDisplayName('pem'),
    env: getLanguageDisplayName('env'),
    sqlite3: getLanguageDisplayName('sqlite3'),
    db: getLanguageDisplayName('db'),
    sh: getLanguageDisplayName('sh'),
    bat: getLanguageDisplayName('bat'),
    ini: getLanguageDisplayName('ini'),
};
