import { Link } from '@inertiajs/react';
import {
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Twitter,
} from 'lucide-react';
import AppLogo from './app-logo';

export default function FrontendFooter() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="mt-auto border-t bg-muted/30 dark:border-white/10 dark:bg-[#151515]">
            <div className="site-container py-12 md:py-16">
                <div className="mb-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-4">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2"
                        >
                            <AppLogo />
                        </Link>
                        <p className="text-sm leading-relaxed text-muted-foreground dark:text-white/70">
                            A welcoming place to build strength, move well, and
                            find your fitness community.
                        </p>
                        <div className="flex gap-4">
                            <a
                                href="#"
                                className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                            >
                                <Facebook className="h-5 w-5" />
                            </a>
                            <a
                                href="#"
                                className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                            >
                                <Twitter className="h-5 w-5" />
                            </a>
                            <a
                                href="#"
                                className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                            >
                                <Instagram className="h-5 w-5" />
                            </a>
                            <a
                                href="#"
                                className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                            >
                                <Linkedin className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold text-foreground dark:text-white">
                            Legal
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    href="/privacy-policy"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/terms-of-service"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/refund-policy"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    Refund Policy
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold text-foreground dark:text-white">
                            Company
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link
                                    href="/about"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/contact"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    Contact
                                </Link>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="text-muted-foreground transition-colors hover:text-primary dark:text-white/70 dark:hover:text-[#ff9a68]"
                                >
                                    Blog
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 font-semibold text-foreground dark:text-white">
                            Contact
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3">
                                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary dark:text-[#ff9a68]" />
                                <span className="text-muted-foreground dark:text-white/70">
                                    info@gympro.com
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary dark:text-[#ff9a68]" />
                                <span className="text-muted-foreground dark:text-white/70">
                                    +1 234 567 890
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary dark:text-[#ff9a68]" />
                                <span className="text-muted-foreground dark:text-white/70">
                                    123 Fitness Street, Gym City
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="my-8 border-t dark:border-white/10" />

                <div className="flex flex-col items-center justify-between gap-4 text-center text-sm text-muted-foreground dark:text-white/60 md:flex-row md:text-left">
                    <p>&copy; {currentYear} Gympro. All rights reserved.</p>
                    <p>Built with love for Indian gyms.</p>
                </div>
            </div>
        </footer>
    );
}
