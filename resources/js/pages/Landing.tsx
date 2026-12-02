import FrontendFooter from '@/components/FrontendFooter';
import FrontendNav from '@/components/FrontendNav';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Award,
    Check,
    Clock3,
    Dumbbell,
    MapPin,
    MoveUpRight,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

const programs = [
    {
        number: '01',
        title: 'Strength',
        description:
            'Build confidence with coached sessions for beginners and experienced lifters.',
        image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=85',
    },
    {
        number: '02',
        title: 'Conditioning',
        description:
            'Energetic group classes that fit around work and keep you moving.',
        image: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=900&q=85',
    },
    {
        number: '03',
        title: 'Yoga & mobility',
        description:
            'Make space for flexibility, recovery, and a calmer kind of strength.',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85',
    },
    {
        number: '04',
        title: 'Personal training',
        description: 'One coach and one considered plan, built around you.',
        image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=85',
    },
];

const memberships = [
    {
        name: 'Monthly',
        description: 'A flexible way to get started.',
        detail: 'No long-term commitment',
    },
    {
        name: 'Quarterly',
        description: 'A little more time to build a routine.',
        detail: 'Great for finding your rhythm',
    },
    {
        name: 'Yearly',
        description: 'Make a lasting investment in yourself.',
        detail: 'Best value over time',
    },
];

const trainers = [
    {
        specialty: 'Strength & conditioning',
        image: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=700&q=85',
    },
    {
        specialty: 'Functional fitness',
        image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=85',
    },
    {
        specialty: 'Mobility & recovery',
        image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=85',
    },
];

const faqs = [
    {
        question: "I've never been to a gym. Is that okay?",
        answer: 'Absolutely. Your first visit includes a guided walkthrough and a coach to help you get started.',
    },
    {
        question: 'Can I freeze my plan?',
        answer: 'We offer flexible membership options. Talk with our team about the freeze policy that applies to your plan.',
    },
    {
        question: 'What should I bring?',
        answer: 'Bring comfortable training shoes, a towel, and a water bottle. Ask us about locker availability when you visit.',
    },
];

export default function Landing() {
    const pageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const elements =
            pageRef.current?.querySelectorAll<HTMLElement>('.gym-reveal');
        if (!elements) return;

        if (!('IntersectionObserver' in window)) {
            elements.forEach((element) => element.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: '0px 0px -32px 0px' },
        );

        elements.forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={pageRef}
            className="flex min-h-screen flex-col overflow-x-clip bg-[#faf9f5] text-[#111]"
        >
            <FrontendNav variant="gym" />

            <main>
                <section className="relative overflow-hidden border-b border-black/5">
                    <div className="site-container grid min-h-[620px] items-center gap-10 py-10 md:grid-cols-[0.88fr_1.12fr] md:gap-8 md:py-14">
                        <div className="gym-hero-copy relative z-10 py-8 md:py-12">
                            <div className="gym-hero-item mb-7 inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                <span className="h-px w-8 bg-[#e8590c]" />
                                Your neighborhood gym
                            </div>
                            <h1 className="gym-hero-item max-w-xl text-[52px] leading-[0.98] font-semibold tracking-[-0.06em] sm:text-6xl lg:text-[76px]">
                                Train with
                                <span className="block text-[#e8590c]">
                                    intent.
                                </span>
                            </h1>
                            <p className="gym-hero-item mt-6 max-w-md text-base leading-7 text-[#5f6368] sm:text-lg">
                                Coaches who know your name, and a floor that
                                never feels crowded. A welcoming space to get
                                stronger, at your pace.
                            </p>
                            <div className="gym-hero-item mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link href="/register">
                                    <Button
                                        size="lg"
                                        className="h-12 w-full rounded-md bg-[#e8590c] px-6 text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#ca4c0a] sm:w-auto"
                                    >
                                        Claim your free pass{' '}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </Link>
                                <a
                                    href="#programs"
                                    className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#111]/15 px-6 text-sm font-semibold transition-colors hover:border-[#e8590c] hover:text-[#e8590c]"
                                >
                                    See our programs{' '}
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                            </div>
                            <div className="gym-hero-item mt-8 flex items-center gap-3 text-sm text-[#5f6368]">
                                <div className="flex -space-x-2">
                                    {trainers.map((trainer, index) => (
                                        <img
                                            key={trainer.specialty}
                                            src={trainer.image}
                                            alt=""
                                            className="h-8 w-8 rounded-full border-2 border-[#faf9f5] object-cover"
                                            style={{
                                                zIndex: trainers.length - index,
                                            }}
                                        />
                                    ))}
                                </div>
                                <span>
                                    Friendly coaches. Every fitness level.
                                </span>
                            </div>
                        </div>

                        <div className="gym-hero-photo relative min-h-[340px] overflow-hidden rounded-xl bg-[#e8e8ed] md:min-h-[500px]">
                            <img
                                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1500&q=90"
                                alt="Bright, welcoming gym floor with training equipment"
                                className="h-full min-h-[340px] w-full object-cover md:absolute md:inset-0 md:min-h-0"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                            <div className="absolute inset-x-4 bottom-4 rounded-lg border border-white/30 bg-white/90 p-4 shadow-lg backdrop-blur-sm sm:inset-x-6 sm:bottom-6 sm:max-w-[330px]">
                                <p className="text-sm font-semibold">
                                    Small batches. More support.
                                </p>
                                <p className="mt-1 text-sm leading-5 text-[#5f6368]">
                                    Just 12 members per coached session, so your
                                    form never gets missed.
                                </p>
                            </div>
                            <div className="absolute top-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8590c] text-white shadow-lg sm:top-6 sm:right-6 sm:h-16 sm:w-16">
                                <Dumbbell className="h-6 w-6" />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="site-container border-b border-black/10 py-8">
                    <div className="gym-stagger grid gap-6 sm:grid-cols-3 sm:gap-8">
                        {[
                            [
                                '01',
                                'Beginner friendly',
                                'Your first week is guided. No guessing which machine to use.',
                            ],
                            [
                                '02',
                                'Open when you are',
                                'Early and late batches make room for real life.',
                            ],
                            [
                                '03',
                                'Coaching that cares',
                                'Small sessions mean more attention to your form and goals.',
                            ],
                        ].map(([number, title, description]) => (
                            <article
                                key={number}
                                className="gym-reveal flex gap-4"
                            >
                                <span className="pt-1 text-xs font-bold tracking-widest text-[#e8590c]">
                                    {number}
                                </span>
                                <div>
                                    <h2 className="font-semibold">{title}</h2>
                                    <p className="mt-2 text-sm leading-6 text-[#5f6368]">
                                        {description}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section
                    id="programs"
                    className="site-container site-section scroll-mt-24"
                >
                    <div className="gym-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Move your way
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Find your kind of strong.
                            </h2>
                        </div>
                        <p className="max-w-sm text-sm leading-6 text-[#5f6368]">
                            A thoughtful mix of coached sessions and open-floor
                            training, built for where you are now.
                        </p>
                    </div>
                    <div className="gym-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {programs.map((program) => (
                            <article
                                key={program.number}
                                className="gym-reveal group overflow-hidden rounded-xl border border-black/5 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-[#e8e8ed]">
                                    <img
                                        src={program.image}
                                        alt=""
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    />
                                    <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#e8590c]">
                                        {program.number}
                                    </span>
                                </div>
                                <div className="p-5">
                                    <h3 className="text-lg font-semibold">
                                        {program.title}
                                    </h3>
                                    <p className="mt-2 min-h-[72px] text-sm leading-6 text-[#5f6368]">
                                        {program.description}
                                    </p>
                                    <a
                                        href="#trial"
                                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#e8590c]"
                                    >
                                        Find your session{' '}
                                        <MoveUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="plans" className="scroll-mt-24 bg-[#f1f1ef]">
                    <div className="site-container site-section">
                        <div className="gym-reveal mb-10 text-center">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Membership
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Simple plans. No surprises.
                            </h2>
                            <p className="mt-3 text-sm text-[#5f6368]">
                                No joining-fee surprises. Ask us about the plan
                                that suits your routine.
                            </p>
                        </div>
                        <div className="gym-stagger mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
                            {memberships.map((plan, index) => (
                                <article
                                    key={plan.name}
                                    className={`gym-reveal rounded-xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${index === 1 ? 'border-[#e8590c]/40 bg-white shadow-md' : 'border-black/10 bg-[#faf9f5]'}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-xl font-semibold">
                                                {plan.name}
                                            </h3>
                                            <p className="mt-2 text-sm text-[#5f6368]">
                                                {plan.description}
                                            </p>
                                        </div>
                                        {index === 1 && (
                                            <span className="rounded-full bg-[#fff0e8] px-3 py-1 text-xs font-semibold text-[#e8590c]">
                                                Popular
                                            </span>
                                        )}
                                    </div>
                                    <div className="my-6 border-t border-black/10" />
                                    <p className="flex items-center gap-2 text-sm text-[#5f6368]">
                                        <Check className="h-4 w-4 text-[#e8590c]" />
                                        {plan.detail}
                                    </p>
                                    <p className="mt-3 flex items-center gap-2 text-sm text-[#5f6368]">
                                        <Check className="h-4 w-4 text-[#e8590c]" />
                                        Coach-led first visit
                                    </p>
                                    <Link
                                        href="/contact"
                                        className="mt-7 block"
                                    >
                                        <Button
                                            variant={
                                                index === 1
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            className={`w-full ${index === 1 ? 'bg-[#e8590c] text-white hover:bg-[#ca4c0a]' : 'border-[#111]/15 bg-white text-[#111] shadow-sm hover:border-[#e8590c] hover:bg-[#f5f5f5] hover:text-[#e8590c] dark:border-[#111]/15 dark:bg-white dark:text-[#111] dark:hover:bg-[#f5f5f5] dark:hover:text-[#e8590c]'}`}
                                        >
                                            Ask about this plan
                                        </Button>
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="trainers"
                    className="site-container site-section scroll-mt-24"
                >
                    <div className="gym-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Good people, great coaching
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Meet your coaches.
                            </h2>
                        </div>
                        <p className="max-w-sm text-sm leading-6 text-[#5f6368]">
                            Real guidance without the ego. Our team is here to
                            make the gym feel like your place.
                        </p>
                    </div>
                    <div className="gym-stagger grid gap-5 sm:grid-cols-3">
                        {trainers.map((trainer, index) => (
                            <article
                                key={trainer.specialty}
                                className="gym-reveal group"
                            >
                                <div className="aspect-[4/4.5] overflow-hidden rounded-xl bg-[#e8e8ed]">
                                    <img
                                        src={trainer.image}
                                        alt={`Gym coach specializing in ${trainer.specialty}`}
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                                    />
                                </div>
                                <div className="flex items-center justify-between pt-4">
                                    <div>
                                        <p className="font-semibold">
                                            {
                                                [
                                                    'Strength coach',
                                                    'Group coach',
                                                    'Mobility coach',
                                                ][index]
                                            }
                                        </p>
                                        <p className="mt-1 text-sm text-[#5f6368]">
                                            {trainer.specialty}
                                        </p>
                                    </div>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-[#e8590c]">
                                        <Award className="h-4 w-4" />
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="visit" className="scroll-mt-24 bg-[#f1f1ef]">
                    <div className="site-container site-section grid gap-8 lg:grid-cols-2">
                        <div className="gym-reveal rounded-xl bg-white p-7 sm:p-9">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Come say hello
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Find your way in.
                            </h2>
                            <div className="mt-7 space-y-5">
                                <div className="flex gap-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c]">
                                        <MapPin className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            Gym City, Fitness Street
                                        </p>
                                        <p className="mt-1 text-sm text-[#5f6368]">
                                            Contact us for directions and
                                            parking details.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c]">
                                        <Clock3 className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="font-semibold">
                                            Early and late batches
                                        </p>
                                        <p className="mt-1 text-sm text-[#5f6368]">
                                            Ask our team about today's opening
                                            hours.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <Link href="/contact" className="mt-8 inline-flex">
                                <Button
                                    variant="outline"
                                    className="border-[#111]/15 bg-white text-[#111] hover:border-[#e8590c] hover:bg-[#f5f5f5] hover:text-[#e8590c] dark:border-[#111]/15 dark:bg-white dark:text-[#111] dark:hover:bg-[#f5f5f5] dark:hover:text-[#e8590c]"
                                >
                                    Get directions{' '}
                                    <ArrowUpRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                        <div className="gym-reveal relative min-h-[320px] overflow-hidden rounded-xl bg-[#deded9]">
                            <img
                                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85"
                                alt="View inside the gym"
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-[#111]/20" />
                            <div className="absolute bottom-5 left-5 rounded-lg bg-white/95 p-4 shadow-lg backdrop-blur">
                                <p className="flex items-center gap-2 font-semibold">
                                    <MapPin className="h-4 w-4 text-[#e8590c]" />{' '}
                                    Your local training space
                                </p>
                                <p className="mt-1 text-sm text-[#5f6368]">
                                    A warm welcome, from your first visit.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="site-container site-section">
                    <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
                        <div className="gym-reveal">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Good to know
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Questions? We've got you.
                            </h2>
                            <p className="mt-4 text-sm leading-6 text-[#5f6368]">
                                Still wondering if this is the right fit? Come
                                in and have a look around.
                            </p>
                        </div>
                        <div className="gym-reveal divide-y divide-black/10 border-y border-black/10">
                            {faqs.map((faq) => (
                                <details
                                    key={faq.question}
                                    className="group py-5"
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none">
                                        {faq.question}
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 text-[#e8590c] transition-transform group-open:rotate-45">
                                            +
                                        </span>
                                    </summary>
                                    <p className="max-w-2xl pt-3 pr-10 text-sm leading-6 text-[#5f6368]">
                                        {faq.answer}
                                    </p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="trial" className="site-container pb-16 md:pb-24">
                    <div className="gym-reveal overflow-hidden rounded-2xl bg-[#111] px-6 py-10 text-white sm:px-10 md:flex md:items-center md:justify-between md:gap-8 md:px-14 md:py-14">
                        <div className="max-w-2xl">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#ff9a68] uppercase">
                                First session is on us
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Try a day on us.
                            </h2>
                            <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">
                                Come see the space, meet a coach, and find out
                                if it feels right. No pressure, just a good
                                first session.
                            </p>
                        </div>
                        <Link
                            href="/register"
                            className="mt-7 inline-flex shrink-0 md:mt-0"
                        >
                            <Button
                                size="lg"
                                className="h-12 rounded-md bg-[#e8590c] px-6 text-white hover:bg-[#ca4c0a]"
                            >
                                Get your free pass{' '}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </section>
            </main>

            <FrontendFooter />
        </div>
    );
}
