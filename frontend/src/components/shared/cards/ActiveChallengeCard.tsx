import React from 'react';
import { Trophy, Code2, Play, AlertCircle, Grid2X2Check, CodeSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../ui/Card';
import { slugify } from '../../../lib/slugify';
import { cn } from '../../../lib/cn';
import { LANGUAGE_LABELS } from '../../../types/tasks';

interface ActiveChallengeCardProps {
    challenge: {
        id: string;
        title: string;
        description: string;
        language: string;
        points?: number;
        c_type?: string;
        status?: string;
    };
}

export const ActiveChallengeCard = ({ challenge }: ActiveChallengeCardProps) => {
    const navigate = useNavigate();

    const handleView = () => {
        const slug = slugify(challenge.title);
        navigate(`/challenges/${challenge.id}/${slug}`);
    };

    const isQuiz = challenge.c_type === "quiz";
    const TypeIcon = isQuiz ? Grid2X2Check : CodeSquare;

    return (
        <Card
            onDoubleClick={handleView}
            className="group relative overflow-hidden border hover:border-violet-600/50 hover:bg-white/15 transition-all duration-300 cursor-pointer flex flex-row items-center p-4 gap-4 h-[100px] w-full"
        >
            {/* Ліва міні-іконка типу */}
            <div className='flex flex-col items-center gap-2'>
                <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br opacity-80 group-hover:opacity-100 transition-opacity",
                    isQuiz ? "from-purple-600/20 to-pink-600/20 text-pink-400" : "from-cyan-600/20 to-blue-600/20 text-cyan-400"
                )}>
                    <TypeIcon className="w-6 h-6" />
                </div>
                <span className={cn('h-1.5 w-8 rounded-full', challenge.status === "failed" ? "bg-red-500" : "bg-yellow-500")}></span>
            </div>

            {/* Основний текст */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold text-sm nz-foreground truncate group-hover:text-violet-400 transition-colors line-clamp-1">
                        {challenge.title}
                    </h3>
                </div>
                
                <p className="text-xs nz-text-muted line-clamp-2 pr-4 leading-relaxed">
                    {challenge.description || 'No description available...'}
                </p>
            </div>

            {/* Права мета-інформація та кнопка дії */}
            <div className="flex items-center gap-6 shrink-0 border-l pl-4 h-full">
                <div className="flex flex-col justify-center items-end text-right space-y-1">
                    <div className="flex items-center justify-center gap-1 text-xs text-amber-400 font-medium">
                        <Trophy className="w-3.5 h-3.5" />
                        <span>+{challenge.points || 100}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs nz-text-muted">
                        <Code2 className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[60px]">{LANGUAGE_LABELS[challenge.language] || challenge.language}</span>
                    </div>
                </div>

                {/* Елемент стрілочки/плей при ховері */}
                <div className="w-8 h-8 rounded-full nz-background-accent group-hover:bg-violet-600 nz-foreground group-hover:text-white flex items-center justify-center transition-all duration-300">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
            </div>
            <span className='absolute bottom-2 right-[3.5rem] font-bold text-[8px]'>Double Click</span>
        </Card>
    );
};