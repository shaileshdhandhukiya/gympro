import { Button } from '@/components/ui/button';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import AppLogo from '../components/app-logo';

interface FrontendNavProps {
    showAuthButtons?: boolean;
    variant?: 'default' | 'gym';
}

export default function FrontendNav({
    showAuthButtons = true,
    variant = 'default',
}: FrontendNavProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { auth } = usePage().props as any;
    const isAuthenticated = !!auth?.user;
    const gymSite = variant === 'gym';
    const navigation = [
        { label: 'Home', href: '/' },
        { label: 'About Us', href: '/about' },
        { label: 'Contact', href: '/contact' },
    ];

    return (
        <header
            className={`sticky top-0 z-50 border-b backdrop-blur-md ${gymSite ? 'border-[#111]/10 bg-[#faf9f5]/90' : 'bg-background/80 supports-[backdrop-filter]:bg-background/60'}`}
        >
            <div className="site-container py-3">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="flex min-w-0 flex-shrink items-center gap-2"
                    >
                        <AppLogo />
                    </Link>

                    <nav
                        aria-label="Main navigation"
                        className="hidden flex-1 items-center justify-center md:flex"
                    >
                        <div className="flex flex-wrap items-center justify-center gap-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${gymSite ? 'text-[#5f6368] hover:text-[#e8590c]' : 'hover:bg-accent hover:text-accent-foreground'}`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </nav>

                    {showAuthButtons && (
                        <div className="hidden flex-shrink-0 gap-2 md:flex">
                            {isAuthenticated ? (
                                <Link href="/dashboard">
                                    <Button
                                        size="sm"
                                        className={
                                            gymSite
                                                ? 'bg-[#e8590c] text-white hover:bg-[#ca4c0a]'
                                                : ''
                                        }
                                    >
                                        Dashboard
                                    </Button>
                                </Link>
                            ) : (
                                <>
                                    {!gymSite && (
                                        <Link href="/login">
                                            <Button variant="ghost" size="sm">
                                                Login
                                            </Button>
                                        </Link>
                                    )}
                                    <Link href="/register">
                                        <Button
                                            size="sm"
                                            className={
                                                gymSite
                                                    ? 'bg-[#e8590c] px-5 text-white hover:bg-[#ca4c0a]'
                                                    : ''
                                            }
                                        >
                                            {gymSite
                                                ? 'Get a free pass'
                                                : 'Get Started'}
                                        </Button>
                                    </Link>
                                </>
                            )}
                        </div>
                    )}

                    <button
                        className="flex-shrink-0 md:hidden"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-expanded={mobileMenuOpen}
                        aria-label={
                            mobileMenuOpen
                                ? 'Close navigation menu'
                                : 'Open navigation menu'
                        }
                    >
                        {mobileMenuOpen ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <Menu className="h-6 w-6" />
                        )}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="mt-4 space-y-2 border-t pt-4 pb-4 md:hidden">
                        {navigation.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block rounded-md px-4 py-2 text-sm transition-colors ${gymSite ? 'font-medium text-[#5f6368] hover:bg-black/5 hover:text-[#e8590c]' : 'hover:bg-accent hover:text-accent-foreground'}`}
                            >
                                {item.label}
                            </Link>
                        ))}
                        {showAuthButtons && (
                            <div className="flex flex-col gap-2 border-t pt-2">
                                {isAuthenticated ? (
                                    <Link href="/dashboard">
                                        <Button
                                            className={`w-full ${gymSite ? 'bg-[#e8590c] text-white hover:bg-[#ca4c0a]' : ''}`}
                                        >
                                            Dashboard
                                        </Button>
                                    </Link>
                                ) : (
                                    <>
                                        {!gymSite && (
                                            <Link href="/login">
                                                <Button
                                                    variant="ghost"
                                                    className="w-full"
                                                >
                                                    Login
                                                </Button>
                                            </Link>
                                        )}
                                        <Link href="/register">
                                            <Button
                                                className={`w-full ${gymSite ? 'bg-[#e8590c] text-white hover:bg-[#ca4c0a]' : ''}`}
                                            >
                                                {gymSite
                                                    ? 'Get a free pass'
                                                    : 'Get Started'}
                                            </Button>
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}
