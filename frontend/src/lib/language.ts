export interface LanguageOption {
    value: string;
    label: string;
}

const LANGUAGE_LABELS: Record<string, string> = {
    py: 'Python',
    pyc: 'Python',
    js: 'JavaScript',
    jsx: 'JavaScript',
    ts: 'TypeScript',
    tsx: 'TypeScript',
    java: 'Java',
    cpp: 'C++',
    c: 'C',
    cs: 'C#',
    go: 'Go',
    rs: 'Rust',
    rust: 'Rust',
    kt: 'Kotlin',
    swift: 'Swift',
    html: 'HTML',
    css: 'CSS',
    scss: 'SCSS',
    md: 'Markdown',
    json: 'JSON',
    yaml: 'YAML',
    yml: 'YAML',
    xml: 'XML',
    csv: 'CSV',
    ini: 'INI',
    pem: 'PEM',
    env: 'Env',
    txt: 'TXT',
    pdf: 'PDF',
    sqlite3: 'SQLite3',
    db: 'Database',
    sh: 'Shell Script',
    bat: 'Batch',
};

export function getLanguageDisplayName(value?: string | null): string {
    if (!value) return 'Unknown';

    const normalized = value.trim().toLowerCase();
    return LANGUAGE_LABELS[normalized] || value.trim();
}

export function getLanguageOptions(values: string[]): LanguageOption[] {
    return values.map((value) => ({
        value,
        label: getLanguageDisplayName(value),
    }));
}
