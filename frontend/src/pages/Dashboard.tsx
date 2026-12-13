import React, { useEffect, useState } from 'react'
import { ArrowRight, Crown, Code2, Trophy, Flame, Target, LayoutDashboard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/Image'
import { Skeleton } from '../components/LoadingSpinner'
import { useProfile } from '../contexts/ProfileContext';
import { useToast } from '../providers/MessageProvider';
import { Profile } from '../types/profile'
import { getUserDashboard } from '../api/dashboard'
import { getLanguageDisplayName } from '../lib/language'
import { ActiveChallengeCard } from '../components/shared/cards/ActiveChallengeCard'

interface LanguageProgress {
    language: string;
    value: number;
}

interface ChallangeProgress {
    id: number;
    title: string;
    description: string;
}

interface DashboardData {
    id: number;
    user: Profile;
    top_users: Profile[];
    top_languages: LanguageProgress[];
    active_challenges: ChallangeProgress[];
}

export function Dashboard() {
    const { profile } = useProfile();
    const { showToast } = useToast();
    const [data, setData] = useState<DashboardData>();
    const [loading, setLoading] = useState(true);

    const colorClasses = ['nz-bg-primary', 'nz-bg-secondary', 'nz-bg-accent'];

    const getData = async () => {
        try {
            const res = await getUserDashboard();
            console.info(res);
            setData(res);
        } catch (error) {
            showToast("error", "Error", "Can\"t get the data. Try again later.")
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getData();
    }, []);

    if (loading) {
        return (
            <div className="space-y-8">
                {/* Header Skeleton */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-2">
                        <Skeleton className="h-10 w-48" />
                        <Skeleton className="h-5 w-64" />
                    </div>
                </div>

                {/* 3 Stats Cards Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} size='wf' className="h-full">
                            <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
                                <div className="flex items-center justify-between w-full">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-10 w-10 rounded-md" />
                                </div>
                                <Skeleton className="h-8 w-20" />
                                <Skeleton className="h-3 w-40" />
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Main Content Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Section (2/3) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Top Players Section */}
                        <div>
                            <Skeleton className="h-6 w-32 mb-4" />
                            <Card size='wf'>
                                <CardContent className="space-y-6 mt-6">
                                    {/* Player cards skeleton */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="text-center p-4 border rounded-lg">
                                                <Skeleton className="h-4 w-20 mx-auto mb-2" />
                                                <Skeleton className="h-4 w-24 mx-auto" />
                                            </div>
                                        ))}
                                    </div>
                                    {/* Your rank skeleton */}
                                    <div className="w-full p-4 border rounded-lg space-y-3">
                                        <Skeleton className="h-5 w-32" />
                                        <Skeleton className="h-4 w-40" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Active Challenges Section */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <Skeleton className="h-6 w-40" />
                                <Skeleton className="h-8 w-20" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[1, 2].map((i) => (
                                    <Card key={i} size='wf'>
                                        <CardContent className="pt-6 space-y-4">
                                            <Skeleton className="h-4 w-4" />
                                            <Skeleton className="h-12 w-full" />
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Section (1/3) */}
                    <div className="space-y-3.5">
                        {/* Skills Section */}
                        <Skeleton className="h-6 w-16 mb-4" />
                        <Card size='wf'>
                            <CardContent className="space-y-6 pt-7">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="space-y-2">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-2 w-full" />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Weekly Goal Section */}
                        <Card size='wf'>
                            <CardContent className="pt-6 space-y-4">
                                <Skeleton className="h-5 w-28" />
                                <div className="flex justify-center">
                                    <Skeleton className="h-28 w-28 rounded-full" />
                                </div>
                                <Skeleton className="h-4 w-32 mx-auto" />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold nz-foreground flex items-center gap-3">
                        <LayoutDashboard className="h-8 w-8" />
                        Dashboard
                    </h1>
                    <p className="nz-foreground mt-1">
                        Short information about your progress
                    </p>
                </div>
            </div>

            {/* 3 картки статистики — захардкоджені значення dark:bg-zinc-900 dark:text-cyan-400 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card size='wf' className="h-full">
                    <CardContent className="p-4 flex flex-col justify-between h-full">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-sm font-semibold nz-foreground">Total Points</span>
                            <div className="p-2 rounded-md nz-bg-primary nz-text-primary">
                                <Trophy className="h-6 w-6" />
                            </div>
                        </div>
                        <div className="text-3xl font-bold nz-text-primary flex items-center">
                            {profile?.profile.total_points ?? 0}
                            {Number(profile?.profile.total_points) <= 10 && (
                                <span className="ml-2 text-lg">😭</span>
                            )}
                        </div>
                        <p className="text-sm nz-foreground mt-2">Keep solving to earn more!</p>
                    </CardContent>
                </Card>

                {/* Current Streak */}
                <Card size='wf' className="h-full">
                    <CardContent className="p-4 flex flex-col justify-between h-full">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-sm font-semibold nz-foreground">Current Streak</span>
                            <div className="p-2 rounded-md nz-bg-secondary nz-text-secondary">
                                <Flame className="h-6 w-6" />
                            </div>
                        </div>
                        <span className="text-3xl font-bold nz-text-secondary">7 Days</span>
                        <p className="text-sm nz-foreground mt-2">Keep it up!</p>
                    </CardContent>
                </Card>

                {/* Weekly Goal */}
                <Card size='wf' className="h-full">
                    <CardContent className="p-4 flex flex-col justify-between h-full">
                        <div className="flex items-center justify-between w-full">
                            <span className="text-sm font-semibold nz-foreground">Challenges Solved</span>
                            <div className="p-2 rounded-md nz-bg-accent nz-text-accent">
                                <Target className="h-6 w-6" />
                            </div>
                        </div>
                        <span className="text-3xl font-bold nz-text-accent">{profile?.profile.problems_solved ?? 0}</span>
                        <p className="text-sm nz-foreground mt-2">3 / 5 this week</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Ліва частина — 2/3 екрану */}
                <div className="lg:col-span-2">
                    <h1 className='flex flex-row items-center nz-text-primary gap-2 ml-1 mb-4 text-xl font-bold'>
                        <Crown className="h-5 w-5" />
                        Top customers
                    </h1>
                    <Card size='wf'>
                        <CardContent className="space-y-6 mt-6">
                            {data?.top_users ? (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    {data?.top_users.map((i, index) => (
                                        <div key={i.id} className="relative flex items-center justify-center gap-2 text-right p-4 border rounded-lg nz-background-primary nz-text-primary">
                                            <Avatar className="border border-2" src={i.profile.avatar_url}/>
                                            <div>
                                                <div className="font-medium line-clamp-1">@{i.username}</div>
                                                <div className="text-sm nz-foreground line-clamp-1">{i.profile.total_points} points</div>
                                            </div>
                                            <span className='absolute top-1 left-1 px-3 nz-bg-info nz-text-info rounded-full'>
                                                {index + 2}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="w-full nz-text-muted text-sm text-center">No users found! Maybe here you are only one?</p>
                            )}
                            {/* Ти сам */}
                            <div className="w-full p-4 border rounded-lg flex items-center justify-between nz-background-accent nz-text-accent">
                                <div className="flex items-center gap-4">
                                    <div className="text-center">
                                        <div className="text-sm nz-foreground">Rank</div>
                                        <div className="text-2xl font-bold">{profile?.profile.global_rank?? 'N/A'}</div>
                                    </div>
                                    <Avatar className='border border-2' src={profile?.profile.avatar_url} size='lg' />
                                    <div>
                                        <div className="font-medium line-clamp-1">You (@{profile?.username}) - {profile?.first_name} {profile?.last_name}</div>
                                        <div className="text-sm nz-foreground">Keep it up</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xl font-bold">{profile?.profile.total_points}</div>
                                    <div className="text-sm nz-foreground">points</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Активні задачі — заглушки */}
                    <div className='mt-8'>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold flex items-center gap-2 nz-text-primary ml-1 text-xl font-bold">
                                <Code2 className="h-5 w-5" />
                                Active challenges
                            </h2>
                            <Link to="/challenges" className='flex flex-row items-center gap-2'>
                                <Button variant="btn_glass" size="sm">
                                    All <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 w-full">
                            {data?.active_challenges && data.active_challenges.length > 0 ? (
                                data.active_challenges.map((challenge: any) => (
                                    <ActiveChallengeCard
                                        key={challenge.id}
                                        challenge={challenge} 
                                    />
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-6 col-span-full border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20">
                                    <p className="text-zinc-500 text-sm">
                                        No active challenges. Take some from the list!
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Права колонка — віджети */}
                <div className="space-y-3.5 lg:col-span-1">
                    {/* Навички */}
                    <h1 className='flex flex-row items-center nz-text-primary ml-1 text-xl font-bold'>
                        Skills
                    </h1>
                    <Card size='wf' variant='card_primary'>
                        <CardContent className="space-y-10 pt-7">
                            {data?.top_languages && data.top_languages.length > 0 ? (
                                data.top_languages.map((lang, index) => (
                                    <ProgressBar
                                        key={lang.language}
                                        colorClass={colorClasses[index % colorClasses.length]}
                                        label={getLanguageDisplayName(lang.language)}
                                        value={lang.value}
                                    />
                                ))
                            ) : (
                                <p className="nz-text-muted text-sm">No language data</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Тижневий прогрес — круглий індикатор захардкоджений */}
                    <Card size='wf' variant='card_primary'>
                        <CardContent className="pt-6 text-center">
                            <h3 className="font-semibold mb-4">Weekly Goal</h3>
                            <div className='flex flex-row'>
                                <div className="mx-auto w-28 h-28 rounded-full border-8 nz-border"></div>
                                <div>
                                    <div className='flex items-center justify-center'>
                                        <div className="text-3xl font-bold nz-text-accent">3</div>
                                        <div className="text-md nz-foreground">
                                            of 5
                                        </div>
                                    </div>
                                    <p className="mt-8 text-sm nz-foreground">
                                        Remaining <span className='font-bold nz-text-secondary'>2</span> challenges
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}