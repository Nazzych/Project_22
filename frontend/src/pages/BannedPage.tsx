import React from 'react';
import { ShieldX, Clock, Mail, Home, LogOut, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useProfile } from '../contexts/ProfileContext';
import { logOutApi, getCsrfToken } from '../api/auth';

export default function BannedPage() {
    const navigate = useNavigate();
    const { profile } = useProfile();

    const banInfo = profile?.ban_info;
    const userEmail = profile?.email || 'your account';

    const handleLogout = async () => {
        try {
            await getCsrfToken();
            await logOutApi();
            window.location.href = '/';
        } catch (err) {
            console.error(err);
            window.location.href = '/';
        }
    };

    return (
        <div className="min-h-screen nz-background-primary flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Головна картка */}
                <Card className="text-center overflow-hidden">
                    <div className="flex justify-center mt-10 mb-6">
                        <div className="relative">
                            {profile?.profile?.avatar_url ? (
                                <img 
                                    src={profile.profile.avatar_url} 
                                    alt="Avatar" 
                                    className="w-24 h-24 rounded-full border-4 border-red-500/30 object-cover"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center border-4 border-red-500/30">
                                    <ShieldX className="w-16 h-16 text-red-500" />
                                </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                BANNED
                            </div>
                        </div>
                    </div>

                    <h1 className="text-4xl font-bold text-red-500 mb-1">Your Account Has Been Banned</h1>
                    <p className="text-zinc-400 mb-2">{userEmail}</p>
                    <p className="text-zinc-500 mb-8 px-6">
                        Access to the platform has been restricted due to a violation of our rules.
                    </p>

                    {/* Інформація про бан */}
                    {banInfo && (
                        <div className="mx-6 bg-zinc-900 rounded-2xl p-6 mb-8 text-left border border-red-500/20">
                            <div className="flex items-start gap-3 mb-4">
                                <Clock className="w-5 h-5 text-amber-400 mt-0.5" />
                                <div>
                                    <p className="font-medium text-amber-400 mb-1">Ban Reason</p>
                                    <p className="text-zinc-300 leading-relaxed">
                                        {banInfo.reason || "Violation of community rules"}
                                    </p>
                                </div>
                            </div>

                            {banInfo.is_permanent ? (
                                <div className="mt-4 text-red-400 font-medium flex items-center gap-2">
                                    <ShieldX className="w-4 h-4" />
                                    Permanent Ban
                                </div>
                            ) : banInfo.banned_until && (
                                <p className="text-amber-400 text-sm mt-3">
                                    Ban ends: {new Date(banInfo.banned_until).toLocaleDateString('en-GB')}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Кнопки */}
                    <div className="px-6 pb-8 space-y-3">
                        {/* <Button 
                            onClick={() => navigate('/')}
                            className="w-full flex items-center justify-center gap-2 py-6 text-base"
                            variant="btn_primary"
                        >
                            <Home className="w-5 h-5" />
                            Go to Homepage
                        </Button> */}

                        <Button 
                            onClick={handleLogout}
                            variant="btn_secondary"
                            className="w-full flex items-center justify-center gap-2"
                        >
                            <LogOut className="w-5 h-5" />
                            Log Out
                        </Button>

                        <Button 
                            onClick={() => window.location.href = "mailto:support@codehub.nz?subject=Ban Appeal"}
                            variant="btn_secondary"
                            className="w-full flex items-center justify-center gap-2"
                        >
                            <Mail className="w-5 h-5" />
                            Contact Support
                        </Button>
                    </div>
                </Card>

                {/* Нижній блок з посиланнями */}
                <div className="text-center text-xs text-zinc-500 mt-8">
                    If you believe this ban was issued by mistake, please contact the administration.
                    <div className="flex justify-center gap-6 mt-4">
                        <a href="/terms" className="hover:nz-text-hover flex items-center gap-1">
                            Terms <ExternalLink className="w-3 h-3" />
                        </a>
                        <a href="/privacy" className="hover:nz-text-hover flex items-center gap-1">
                            Privacy <ExternalLink className="w-3 h-3" />
                        </a>
                        <a href="/rules" className="hover:nz-text-hover flex items-center gap-1">
                            Community Rules <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}