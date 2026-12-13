import { getLanguageDisplayName } from '../lib/language';


export type FileExplorerProps = {
    node: FileNode;
    onFileOpen: (file: FileNode) => void;
};

export type ProjectCardProps = {
    id: number;
    proj: any,
    title: string;
    description: string;
    technologies: string[];
    status: string;
    image?: string;
    isGithubRepo?: boolean;
    owner: {
        id: string;
        username: string;
        profile: {
            avatar_url: string;
        };
    };
    canEdit?: boolean;
    onEdit?: (projectId: number) => void;
    loadProjs: any;
};

export interface ProjectFormProps {
    onSuccess: () => void;
    onDelete?: () => void;
    isAdminMode?: boolean;
    project?: Project;
}

export type EditableProject = {
    title: string;
    description: string;
    readme: string;
    technologies: string;
    status: string;
    github_url?: string;
    live_url?: string;
    image?: string;
};

export type ProjectEditFormProps = {
    project: Project;
    onSave: (updated: EditableProject) => void;
    onDelete: () => void;
    onCancel: () => void;
};

export type Project = {
    id: number;
    owner: {
        id: string;
        username: string;
        email: string;
        profile: {
            avatar_url: string;
        }
    };
    title: string;
    description: string;
    readme: string;
    github_url?: string;
    live_url?: string;
    technologies: string;
    status: string;
    stars: number;
    image?: string;
    created_at: string;
};

export type FileNode = {
    name: string;
    path: string;
    type: 'file' | 'folder';
    uploaded_at?: string;
    file_id?: number;
    content?: string;
    children?: FileNode[];
};

export interface ActionsCellPropsProj {
    entry: FileNode;
    startRename: (entry: FileNode) => void;
    onDelete: () => void;
    onShare: () => void;
}

export type FullscreenFileViewProps = {
    fileContent: string;
    editContent: string;
    file: FileNode | null;
    project: Project;
    onDownload: () => void;
    onSave: () => void;
    onDelete: () => void;
    onClose: () => void;
    setEditContent: React.Dispatch<React.SetStateAction<string>>;
};

export const extensionToLanguage: Record<string, string> = {
    js: getLanguageDisplayName('js'),
    ts: getLanguageDisplayName('ts'),
    tsx: getLanguageDisplayName('tsx'),
    py: getLanguageDisplayName('py'),
    pyc: getLanguageDisplayName('pyc'),
    json: getLanguageDisplayName('json'),
    html: getLanguageDisplayName('html'),
    css: getLanguageDisplayName('css'),
    scss: getLanguageDisplayName('scss'),
    md: getLanguageDisplayName('md'),
    ini: getLanguageDisplayName('ini'),
    yml: getLanguageDisplayName('yml'),
    yaml: getLanguageDisplayName('yaml'),
    pem: getLanguageDisplayName('pem'),
    txt: getLanguageDisplayName('txt'),
    pdf: getLanguageDisplayName('pdf'),
    csv: getLanguageDisplayName('csv'),
    sqlite3: getLanguageDisplayName('sqlite3'),
    xml: getLanguageDisplayName('xml'),
    c: getLanguageDisplayName('c'),
    cpp: getLanguageDisplayName('cpp'),
    cs: getLanguageDisplayName('cs'),
    go: getLanguageDisplayName('go'),
    java: getLanguageDisplayName('java'),
    dart: getLanguageDisplayName('dart'),
    rust: getLanguageDisplayName('rust'),
    swift: getLanguageDisplayName('swift'),
    bath: 'Bath',
    shadowroot: 'ShadowRoot',
};

export const languageColors: Record<string, string> = {
    TXT: 'bg-gradient-to-r from-gray-400 to-gray-600',
    PDF: 'bg-gradient-to-r from-red-400 to-red-600',
    Markdown: 'bg-gradient-to-r from-green-400 to-green-600',
    INI: 'bg-gradient-to-r from-pink-400 to-pink-600',
    Bath: 'bg-gradient-to-r from-blue-400 to-blue-600',
    ShadowRoot: 'bg-gradient-to-r from-gray-400 to-gray-600',
    JSON: 'bg-gradient-to-r from-gray-400 to-gray-600',
    Csv: 'bg-gradient-to-r from-green-400 to-green-600',
    Sqlite3: 'bg-gradient-to-r from-green-400 to-green-600',
    XML: 'bg-gradient-to-r from-gray-400 to-gray-600',
    PEM: 'bg-gradient-to-r from-violet-400 to-violet-600',
    YAML: 'bg-gradient-to-r from-yellow-400 to-yellow-600',
    YML: 'bg-gradient-to-r from-yellow-400 to-yellow-600',
    Python: 'bg-gradient-to-r from-yellow-400 to-orange-500',
    JavaScript: 'bg-gradient-to-r from-yellow-300 to-yellow-600',
    TypeScript: 'bg-gradient-to-r from-blue-500 to-indigo-500',
    HTML: 'bg-gradient-to-r from-red-400 to-red-600',
    HTM: 'bg-gradient-to-r from-red-400 to-red-600',
    CSS: 'bg-gradient-to-r from-blue-400 to-blue-600',
    PHP: 'bg-gradient-to-r from-purple-400 to-purple-600',
    Go: 'bg-gradient-to-r from-cyan-400 to-cyan-600',
    Java: 'bg-gradient-to-r from-red-400 to-red-600',
    C: 'bg-gradient-to-r from-blue-400 to-blue-600',
    CPP: 'bg-gradient-to-r from-blue-400 to-blue-600',
    CSharp: 'bg-gradient-to-r from-green-400 to-green-600',
    'C++': 'bg-gradient-to-r from-blue-400 to-blue-600',
    Dart: 'bg-gradient-to-r from-blue-400 to-blue-600',
    Rust: 'bg-gradient-to-r from-orange-400 to-orange-600',
    Swift: 'bg-gradient-to-r from-orange-400 to-orange-600',
};