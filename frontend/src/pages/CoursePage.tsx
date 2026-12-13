// pages/CourseDetailPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, Plus, XCircle, Coins, PlayCircle, Lock, CheckCircle, ChevronUp, ChevronDown, Link as LINK, Play, MessageCirclePlusIcon, PlusCircle, Unlock, Edit, Trash2, CopyCheck } from 'lucide-react';
import { useProfile } from '../contexts/ProfileContext'
import { useToast } from '../providers/MessageProvider';
import { useModal } from '../hooks/useModal';
import { useShare } from '../providers/ShareProvider';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDateNumeric } from '../lib/formatDate';
import { cn } from '../lib/cn';
import axios from 'axios';
import { ImageFallback } from '../components/Image';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { UserProfileModal } from '../components/shared/modal/modals/profile/UserProfileModal';
import { LessonManage } from '../components/shared/modal/modals/admin/LesonManage';
import { CourseManage } from '../components/shared/modal/modals/admin/CourseManage';
import { ConfirmModal } from '../components/shared/modal/ConfirmModal';
import { LessonViewerModal } from '../components/shared/modal/modals/curses/LessonModal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { ActionsCell, ActionsCellInChannel } from '../components/ActionCell';
import { getCsrfToken } from '../api/auth';
import { deleteCourse, deleteLesson } from '../api/admin';
import { getCourse } from '../api/curses';
import { Course, Lesson } from '../types/curses';

export function CoursePage() {
    const { courseId } = useParams<{ courseId: string }>();
    const { showToast } = useToast();
    const { profile } = useProfile();
    const { openModal, closeModal } = useModal();
    const navigate = useNavigate();

    const [course, setCourse] = useState<Course | null>(null);
    const [lessons, setLessons] = useState<any>([]);
    const [loading, setLoading] = useState(true);
    const [loadingLink, setLoadingLink] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const toggleExpande = () => setIsExpanded(!isExpanded);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const { copyShareLink } = useShare();
    const [copiedLink, setCopiedLink] = useState(false);
    const copyTimeoutRef = useRef<number | null>(null);

    const handleShare = (curse: any) => {
        try {
            copyShareLink('course', curse.id, "", curse.title);
            setLoadingLink(true);
        } finally {
            setLoadingLink(false);
            setCopiedLink(true);
            if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
            copyTimeoutRef.current = window.setTimeout(() => {
                setCopiedLink(false);
                copyTimeoutRef.current = null;
            }, 2000);
        }
    };

    const OpenUserProfile = (user: any) => {
        setSelectedUser(user);
        setIsProfileOpen(true);
    };
    const CloseUserProfile = () => {
        setIsProfileOpen(false);
        setSelectedUser(null);
    };

    const loadCourseData = async () => {
        if (!courseId) return;
        try {
            const courseData = await getCourse(Number(courseId))
            setCourse(courseData.course);
            setLessons(courseData.lessons || []);
        } catch (err) {
            console.error ("Error geting current curse with lessons: ", err)
            showToast('error', 'Error', 'Not can load the courses');
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        loadCourseData();
    }, [courseId]);

// Розрахунок прогресу.
    const completedLessonsCount = lessons.filter((lesson: any) => lesson.is_completed).length;
    const totalLessons = lessons.length;
    const progressPercentage = totalLessons > 0 
        ? Math.round((completedLessonsCount / totalLessons) * 100) 
        : 0;

    const OpenEditCourse = (course: Course) => {
        openModal({
            id: 'forum-course',
            width: "lg",
            x: false,
        title: (
            <span className="flex items-center gap-2">
                <div className="w-fit nz-background-accent rounded-lg py-1 px-4 flex flex-row justify-center items-center gap-2">
                    <MessageCirclePlusIcon className="w-5 h-5" />
                    <span className="nz-foreground">Edit course</span>
                </div>
            </span>
        ),
        content: (
            <CourseManage
                course={course}
                onSuccess={loadCourseData}
                onDelete={() => {clickDeleteCourse(course.id)}}
                />
            ),
        });
    }

    const handleDeleteCourse = async (course_id: string) => {
        try {
            if (course_id) {
                await getCsrfToken();
                await deleteCourse (course_id);
                document.location.href = '/forum';
                showToast('success', 'Course deleted', 'Your course has been successfully deleted.');
            }
        } catch (err) {
            console.error('Error deleting Course:', err);
            if (axios.isAxiosError(err) && err.response?.data) {
                const { type, message } = err.response.data;
                showToast(type || 'error', 'Deleting failed', message || 'Unknown error');
            } else {
                showToast('error', 'Deleting failed', 'Something went wrong while deleting your Course.');
            }
        }
    }

    const clickDeleteCourse = async (course_id: string) => {
        openModal({
            id: 'confirm-delete-course',
            width: "md",
            content: (
                <ConfirmModal
                    message= {
                        <div className="flex items-center gap-2 relative">
                            <div className="nz-background-secondary absolute left-1 top-0 h-full w-1.5 rounded-full"></div>
                            <p className="text-sm pl-4">You really want to delete your course? This action cannot be undone.</p>
                        </div>
                    }
                    onConfirm={() => {handleDeleteCourse(course_id); closeModal()}}
                    onCancel={closeModal}
                    confirmText="Yes, delete"
                    cancelText="Cancel"
                    />
                ),
            });
        }

    const OpenAddLesson = () => {
        openModal({
            id: 'course-add-lessons',
            width: "xl",
            x: false,
            title: (
                <span className="flex items-center gap-2">
                <div className="w-fit nz-background-accent rounded-lg py-1 px-4 flex flex-row justify-center items-center gap-2">
                    <PlusCircle className="w-5 h-5" />
                    <span className="nz-foreground">Add lesson for curse</span>
                </div>
            </span>
        ),
        content: (
            <LessonManage
                courseId={Number(course?.id)}
                initialLessons={null}
                lessonsLength={lessons.length}
                onSuccess={() => {loadCourseData(); closeModal()}}
            />
        ),
    });}

    const OpenEditLessons = (lessons: Lesson[]) => {
        openModal({
            id: 'course-edit-lesson',
            width: "xl",
            x: false,
            title: (
                <span className="flex items-center gap-2">
                <div className="w-fit nz-background-accent rounded-lg py-1 px-4 flex flex-row justify-center items-center gap-2">
                    <Edit className="w-5 h-5" />
                    <span className="nz-foreground">Edit lessons</span>
                </div>
            </span>
        ),
        content: (
            <LessonManage
                courseId={Number(course?.id)}
                initialLessons={lessons}
                lessonsLength={lessons.length}
                onSuccess={() => {loadCourseData(); closeModal()}}
            />
        ),
    })};

    const handleDeleteLesson = async (lesson_id: string) => {
        try {
            if (courseId && lesson_id) {
                await getCsrfToken();
                await deleteLesson(Number(courseId), Number(lesson_id));
                showToast('info', 'Lesson deleted', 'Your lesson has been successfully deleted.');
                setLessons(lessons.filter((lesson: Lesson) => lesson.id !== lesson_id));
            }
        } catch (err) {
            console.error('Error deleting lesson:', err);
            if (axios.isAxiosError(err) && err.response?.data) {
                const { type, message } = err.response.data;
                showToast(type || 'error', 'Deleting failed', message || 'Unknown error');
            } else {
                showToast('error', 'Deleting failed', 'Something went wrong while deleting your lesson.');
            }
        }
    }

// Перший розблокований урок.
    const firstUnlocked = lessons.findIndex((lesson: Lesson) => lesson.is_unlocked);
    const initialId = firstUnlocked !== -1 && lessons[firstUnlocked].id;
    const beginStudy = () => {
        if (lessons.length === 0) {
            return showToast ("warning", "No lessons in course [1]", "You can't begin study!");
        }

        const coursePoints = course?.points ?? 0;
        const userPoints = profile?.profile?.total_points ?? 0;
        if (coursePoints > userPoints) {
            return showToast ("info", "You not have points for it course", `Need points - ${coursePoints - userPoints}`);
        }

        showToast("info", "Good luck in study");
        openModal({
            id: 'course-begin-lesson',
            content: (
                <LessonViewerModal
                    courseId={Number(course?.id)}
                    lessons={lessons}
                    initialLessonId={initialId}
                    onClose={closeModal}
                    onLessonComplete={() => {
                        loadCourseData();
                    }}
                />
            ),
        })
    };

    const tags = course?.tags
        ? course.tags
            .split(',')
            .map((tag: string) => tag.trim())
            .filter((tag: string) => tag.length > 0)
        : [];


    const difficultyLower = (course?.level || 'medium').toLowerCase();

    const difficultyColor = {
        beginner: 'text-green-500',
        intermediate: 'text-yellow-500',
        advanced: 'text-red-500',
    } as const;

    const colorClass = difficultyColor[difficultyLower as keyof typeof difficultyColor] || 'text-gray-500';

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Course Loading ...</div>;
    }

    if (!course) {
        return <div className="text-center py-20 text-red-400">Course not found</div>;
    }

    return (
        <div className="space-y-8">
            <UserProfileModal 
                user={selectedUser} 
                isOpen={isProfileOpen} 
                onClose={CloseUserProfile} 
            />
            {/* Шапка курсу */}
            <div className="relative rounded-3xl overflow-hidden border border-border">
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70" />
                <div className="relative p-4 pt-12 sm:p-6 sm:pt-14 h-full flex flex-col">
                    <div className="flex flex-col sm:flex-row flex-wrap items-start gap-4 sm:gap-8 flex-1 w-full">
                        <div className="flex flex-col items-center gap-2 w-full sm:w-auto">
                            {/* Аватар */}
                            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl border-4 overflow-hidden flex-shrink-0">
                                <ImageFallback src={course?.image} alt={course.title} title={course.title} />
                            </div>
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.45 }}
                                        className="overflow-hidden md:max-w-[125px] w-full"
                                    >
                                        <div className="w-full grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2 text-xs nz-text-muted cursor-default">
                                            <div className='flex justify-between flex-wrap'>
                                                <span className="block">Created</span>
                                                <span className="font-medium text-white">
                                                    {formatDateNumeric(course.created_at)}
                                                </span>
                                            </div>
                                            {course.updated_at && (
                                                <div className='flex justify-between flex-wrap'>
                                                    <span className="block">Updated</span>
                                                    <span className="font-medium nz-text-secondary">
                                                        {formatDateNumeric(course.updated_at)}
                                                    </span>
                                                </div>
                                            )}
                                            <div className='flex justify-between flex-wrap'>
                                                <span className="block">Students</span>
                                                <span className="font-medium text-white">0</span>
                                            </div>
                                            <div className='flex justify-between flex-wrap'>
                                                <span className="block">Points</span>
                                                <span className="flex items-center gap-1 font-medium text-white">
                                                    <Coins className="w-4 h-4 text-amber-400" />
                                                    {course.points ? course.points : "Free"}
                                                </span>
                                            </div>
                                            <div className='flex flex-wrap justify-between'>
                                                <span className="block">Category</span>
                                                <span className="flex items-center gap-1 font-medium nz-text-accent capitalize">
                                                    {course.category ? course.category : "other"}
                                                </span>
                                            </div>
                                            <div className='flex flex-wrap justify-between'>
                                                <span className="block">Level</span>
                                                <span className={cn("font-medium text-white", colorClass)}>
                                                    {course.level.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        {/* Назва + кнопка */}
                        <div className="flex-1 min-w-0 w-full sm:w-auto">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <h1 className={`font-bold text-white leading-tight transition-all duration-300 ${
                                    isExpanded ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-3xl line-clamp-2'
                                }`}>
                                    {course.title}
                                </h1>
                            </div>
                            <p className="flex flex-wrap items-center text-zinc-300 text-xs sm:text-sm gap-2 mt-1">
                                <span className="hover:underline cursor-pointer" onClick={() => OpenUserProfile(course.author)}>@{course.author?.username}</span> {lessons.length !== 0 && (<span className={cn("flex items-center gap-2 " + (isExpanded ? "opacity-0" : "opacity-100"))}>• <Button size="sm" variant='btn_glass' className="flex items-center gap-2 mt-1" onClick={beginStudy} disabled={isExpanded}><Play className="w-4 h-5" />{lessons[0].is_unlocked ? "Countinue" : "Begin"}</Button></span>)}
                            </p>
                            {/* Розгорнутий опис */}
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.45 }}
                                        className="mt-4 overflow-hidden"
                                    >
                                        <span className="text-xs nz-text-muted block mb-2">Description</span>
                                        <p className="max-h-[100px] nz-background-accent nz-foreground p-2 leading-relaxed font-medium rounded-xl overflow-y-auto text-xs sm:text-base whitespace-pre-wrap">
                                            {course.description || "No description available."}
                                        </p>
                                        <div className='my-4 p-2 nz-background-accent rounded-lg'>
                                            {tags && tags.length > 0 ? (
                                                <div>
                                                    <div className="flex flex-wrap gap-2 pl-4">
                                                        {tags.map((tag: string, index: number) => (
                                                            <span
                                                                key={`${tag}-${index}`}
                                                                className="nz-background-primary text-sm font-medium px-3 py-1 rounded-full"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className='flex items-center pl-4 gap-2 nz-text-muted'><XCircle className='w-4 h-4' />No tags</p>
                                            )}
                                        </div>
                                        <div className="mt-4 flex flex-wrap gap-x-2 gap-y-3 text-xs sm:text-sm nz-text-muted">
                                            {lessons.length !== 0 && (
                                                <Button size="sm" variant='btn_glass' className="flex items-center gap-2" onClick={beginStudy}><Play className="w-4 h-5" />{lessons[0].is_unlocked ? "Countinue" : "Begin"}</Button>
                                            )}
                                            <Button disabled={copiedLink} isLoading={loadingLink} size="sm" variant='btn_glass' className="flex items-center gap-2" onClick={() => handleShare(course)}>
                                                {copiedLink ? (
                                                    <>
                                                        <CopyCheck className="h-4 w-4" />Link copied!
                                                    </>
                                                ) : (
                                                    <>
                                                        <LINK className="w-4 h-5" />Share
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                    {progressPercentage !== 0 && (
                        <div className="mt-3 px-2">
                            <ProgressBar
                                value={completedLessonsCount}
                                max={totalLessons}
                                label="Curse progress"
                                showValue={true}
                                colorClass="bg-gradient-to-r from-emerald-500 to-teal-500"
                            />
                            <p className="text-xs text-center nz-text-muted mt-2">
                                {completedLessonsCount} of {totalLessons} lessons completed
                            </p>
                        </div>
                    )}
                </div>
                {/* Кнопки керування */}
                <Button size='sm'
                    variant="btn_glass" 
                    onClick={() => navigate(-1)}
                    className="absolute top-4 left-4"
                >
                    <ChevronLeft className="w-4 h-4" />
                </Button>
                <Link to="/courses">
                    <Button variant="btn_glass" size="sm" className="absolute top-4 left-16">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Courses
                    </Button>
                </Link>
                {profile?.is_staff && (
                    <ActionsCellInChannel onEdit={() => OpenEditCourse(course)} onDelete={() => {clickDeleteCourse (course.id)}} onShare={() => {}} />
                )}
                <Button 
                    variant="btn_glass" 
                    size="icon"
                    onClick={() => toggleExpande()}
                    className="absolute top-4 right-4"
                >
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </Button>
            </div>
{/* Полоса курсу */}
            <div className="flex items-center justify-between flex-wrap gap-2 border p-2 px-6 nz-background-primary rounded-3xl md:rounded-full">
                <h2 className="text-2xl font-semibold flex items-center gap-3">
                    <PlayCircle className="w-6 h-6 nz-text-primary" />
                    Curse Lessons
                </h2>
                {profile?.is_staff && (
                    <div className="flex gap-3">
                        {/* Кнопка створення нових уроків */}
                        <Button 
                            variant='btn_glass' 
                            className='flex items-center gap-2'
                            onClick={() => OpenAddLesson()}   // створення
                        >
                            <Plus className="w-4 h-4" />
                            Add Lesson
                        </Button>

                        {/* Кнопка редагування всіх уроків (якщо вони є) */}
                        {lessons && lessons.length > 0 && (
                            <Button 
                                variant='btn_glass' 
                                className='flex items-center gap-2'
                                onClick={() => OpenEditLessons(lessons)}   // редагування
                            >
                                <Edit className="w-4 h-4" />
                                Edit Lessons
                            </Button>
                        )}
                    </div>
                )}
            </div>
{/* Список уроків */}
            <div>
                <div className="space-y-4">
                    {lessons?.length === 0 ? (
                        <Card variant='card_primary' size="wf">
                            <CardContent className="py-10 text-center">
                                <p>In this course not lessons</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className='max-h-[40vh] p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 nz-background-primary border overflow-y-auto rounded-3xl'>
                            {
                                lessons
                                .sort((a: any, b: any) => a.order - b.order)
                                .map((lesson: Lesson, index: number) => (
                                    <div className='relative'>
                                        <Card variant='card_accent' size='wf'
                                            key={lesson.id}
                                            className="h-fit overflow-hidden transition-all"
                                        >
                                            <CardHeader className="flex flex-row items-center justify-between py-5">
                                                <div className="w-full flex items-center gap-4">
                                                    <div className="min-w-8 min-h-8 rounded-xl nz-background-secondary border flex items-center justify-center text-sm font-mono">
                                                        {index + 1}
                                                    </div>
                                                    <div className='w-full flex justify-between items-center gap-2'>
                                                        <h3 className="font-medium line-clamp-1">{lesson.title}</h3>
                                                        {lesson.is_completed ? (
                                                            <CheckCircle className='min-w-4 min-h-4 text-emerald-400' />
                                                        ) : lesson.is_unlocked ? (
                                                            <Unlock className='min-w-4 min-h-4 text-indigo-400' />
                                                        ) : (
                                                            <Lock className="min-w-4 min-h-4 text-zinc-500" />
                                                        )}
                                                    </div>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                        {profile?.is_staff && (
                                            <div className='absolute top-5 -right-3.5'>
                                                <ActionsCell className='border rounded-full'
                                                    actions={[
                                                        { label: "Delete", icon: <Trash2 className="w-4 h-4" />, onClick: () => handleDeleteLesson(lesson.id), variant: 'danger' },
                                                    ]}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))
                            }
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}