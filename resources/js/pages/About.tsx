import FrontendFooter from '@/components/FrontendFooter';
import FrontendNav from '@/components/FrontendNav';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Dumbbell,
    HeartPulse,
    MoveUpRight,
    Sparkles,
    Users,
} from 'lucide-react';

const values = [
    {
        icon: Users,
        title: 'A place for everyone',
        description:
            'Whether you are new to training or returning to it, you deserve to feel comfortable from day one.',
    },
    {
        icon: Dumbbell,
        title: 'Coaching that meets you here',
        description:
            'Good guidance starts with listening. Our coaches help you find a pace and plan that fit your goals.',
    },
    {
        icon: HeartPulse,
        title: 'Progress beyond the numbers',
        description:
            'Getting stronger can mean more energy, better movement, and feeling more at home in your body.',
    },
];

export default function About() {
    return (
        <div className="flex min-h-screen flex-col bg-[#faf9f5] text-[#111] dark:bg-[#111] dark:text-white">
            <FrontendNav variant="gym" />

            <main>
                <section className="relative overflow-hidden border-b border-black/5 dark:border-white/10">
                    <div className="site-container grid min-h-[520px] items-center gap-10 py-12 md:grid-cols-[0.9fr_1.1fr] md:py-16">
                        <div className="relative z-10 py-5">
                            <p className="gym-hero-item mb-5 flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                <span className="h-px w-8 bg-[#e8590c]" />
                                A little about us
                            </p>
                            <h1 className="gym-hero-item text-4xl leading-[1.02] font-semibold tracking-tight sm:text-5xl md:text-6xl">
                                Stronger feels
                                <span className="block text-[#e8590c]">
                                    better together.
                                </span>
                            </h1>
                            <p className="gym-hero-item mt-6 max-w-lg text-base leading-7 text-[#5f6368] sm:text-lg dark:text-white/65">
                                Gympro is a neighborhood gym built around good
                                coaching, thoughtful training, and a community
                                that makes showing up feel easier.
                            </p>
                            <Link href="/contact" className="gym-hero-item mt-8 inline-flex">
                                <Button className="h-11 bg-[#e8590c] px-5 text-white hover:bg-[#ca4c0a]">
                                    Come meet us <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </div>

                        <div className="gym-hero-photo relative min-h-[340px] overflow-hidden rounded-xl bg-[#e8e8ed] md:min-h-[440px]">
                            <img
                                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=85"
                                alt="Members training together in a welcoming gym"
                                className="h-full min-h-[340px] w-full object-cover md:absolute md:inset-0 md:min-h-0"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                            <div className="absolute inset-x-4 bottom-4 rounded-lg border border-white/30 bg-white/90 p-4 shadow-lg backdrop-blur-sm sm:inset-x-6 sm:bottom-6 sm:max-w-sm">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c]">
                                        <Sparkles className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-[#111]">
                                            Your pace. Your goals.
                                        </p>
                                        <p className="mt-1 text-sm text-[#5f6368]">
                                            We&apos;ll help you find your way.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="site-container site-section">
                    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                        <div className="relative overflow-hidden rounded-xl bg-[#e8e8ed]">
                            <img
                                src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1100&q=85"
                                alt="Gym equipment ready for a training session"
                                className="aspect-[4/3] h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
                            />
                        </div>
                        <div>
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Our approach
                            </p>
                            <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                                Fitness should fit your life.
                            </h2>
                            <p className="mt-5 leading-7 text-[#5f6368] dark:text-white/65">
                                We believe the best training space is one you
                                want to return to. That means clear guidance,
                                room to learn, and people who celebrate the
                                effort behind every small win.
                            </p>
                            <p className="mt-4 leading-7 text-[#5f6368] dark:text-white/65">
                                Come in for a coached session, explore the
                                equipment, or take a moment to ask questions.
                                We&apos;ll help you get started without the
                                pressure.
                            </p>
                            <Link
                                href="/contact"
                                className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#e8590c]"
                            >
                                Plan your first visit
                                <MoveUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="bg-[#f1f1ef] dark:bg-[#181818]">
                    <div className="site-container site-section">
                        <div className="mb-10 max-w-2xl">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                What matters to us
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                A better kind of gym experience.
                            </h2>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {values.map((value, index) => {
                                const Icon = value.icon;
                                return (
                                    <article
                                        key={value.title}
                                        className="group rounded-xl border border-black/5 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#1f1f1f]"
                                    >
                                        <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c] transition-colors group-hover:bg-[#e8590c] group-hover:text-white dark:bg-[#e8590c]/15">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <p className="mb-2 text-xs font-bold tracking-widest text-[#e8590c]">
                                            0{index + 1}
                                        </p>
                                        <h3 className="text-lg font-semibold">
                                            {value.title}
                                        </h3>
                                        <p className="mt-3 text-sm leading-6 text-[#5f6368] dark:text-white/65">
                                            {value.description}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <section className="site-container py-14 md:py-20">
                    <div className="flex flex-col gap-6 rounded-2xl bg-[#111] px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between md:px-14 md:py-12">
                        <div className="max-w-2xl">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#ff9a68] uppercase">
                                Your next chapter starts here
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Come as you are. We&apos;ll take it from there.
                            </h2>
                        </div>
                        <Link href="/contact" className="inline-flex shrink-0">
                            <Button className="h-11 bg-[#e8590c] px-5 text-white hover:bg-[#ca4c0a]">
                                Visit the gym <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </section>
            </main>

            <FrontendFooter />
        </div>
    );
}
