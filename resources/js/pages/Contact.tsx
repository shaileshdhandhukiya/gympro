import FrontendFooter from '@/components/FrontendFooter';
import FrontendNav from '@/components/FrontendNav';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SharedData } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';

export default function Contact() {
    const { settings, flash } = usePage<SharedData & { flash: { success?: string; error?: string } }>().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact', { onSuccess: () => reset() });
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#faf9f5] text-[#111] dark:bg-[#111] dark:text-white">
            <FrontendNav variant="gym" />

            <section className="relative isolate overflow-hidden border-b border-[#111]/10 bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]">
                <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 h-[420px] w-[420px] rounded-full border-[72px] border-[#e8590c]/10 dark:border-[#e8590c]/15" />
                <div className="site-container relative grid items-center gap-10 py-14 md:grid-cols-[1fr_0.8fr] md:py-20">
                    <div className="max-w-2xl">
                        <p className="gym-hero-item mb-5 flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                            <span className="h-px w-8 bg-[#e8590c]" />
                            We would love to hear from you
                        </p>
                        <h1 className="gym-hero-item text-4xl leading-[1.05] font-semibold tracking-tight text-[#111] sm:text-5xl md:text-6xl dark:text-white">
                            Let&apos;s talk about
                            <span className="block text-[#e8590c]">your next move.</span>
                        </h1>
                        <p className="gym-hero-item mt-5 max-w-xl text-base leading-7 text-[#5f6368] sm:text-lg dark:text-white/65">
                            New to training or ready for a change? Tell us what you are looking for and we will help you find a good place to start.
                        </p>
                    </div>

                    <div className="gym-hero-item rounded-xl border border-black/5 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#1b1b1b]">
                        <p className="text-xs font-bold tracking-[0.18em] text-[#e8590c] uppercase">First time here?</p>
                        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#111] dark:text-white">Your first visit is on us.</h2>
                        <p className="mt-3 text-sm leading-6 text-[#5f6368] dark:text-white/65">
                            Come see the gym, meet a coach, and ask us anything. No pressure, just a friendly introduction.
                        </p>
                        <a
                            href="#contact-form"
                            className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-[#e8590c] px-4 text-sm font-medium text-white transition-colors hover:bg-[#ca4c0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8590c]"
                        >
                            Send us a message <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                    </div>
                </div>
            </section>

            <main className="site-container flex-1 py-14 md:py-20">
                <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
                    <section>
                        <div className="mb-7">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">
                                Contact information
                            </p>
                            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                We&apos;re easy to reach.
                            </h2>
                            <p className="mt-3 max-w-md text-sm leading-6 text-[#5f6368] dark:text-white/65">
                                Ask about memberships, training, or your first visit. Our team will help you find the right next step.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start gap-4 rounded-xl border border-black/5 bg-white p-5 transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1b1b1b]">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c] dark:bg-[#e8590c]/15">
                                    <Mail className="h-5 w-5" />
                                </span>
                                <div>
                                    <h3 className="font-semibold">Email us</h3>
                                    {settings.business_email ? (
                                        <a href={`mailto:${settings.business_email}`} className="mt-1 inline-block text-sm text-[#5f6368] transition-colors hover:text-[#e8590c] dark:text-white/70 dark:hover:text-[#ff9a68]">
                                            {settings.business_email}
                                        </a>
                                    ) : (
                                        <p className="mt-1 text-sm text-[#5f6368] dark:text-white/70">Not set</p>
                                    )}
                                    <p className="mt-1 text-xs text-[#7b8085] dark:text-white/50">We&apos;ll respond within 24 hours</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4 rounded-xl border border-black/5 bg-white p-5 transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1b1b1b]">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c] dark:bg-[#e8590c]/15">
                                    <Phone className="h-5 w-5" />
                                </span>
                                <div>
                                    <h3 className="font-semibold">Call us</h3>
                                    {settings.business_phone ? (
                                        <a href={`tel:${settings.business_phone}`} className="mt-1 inline-block text-sm text-[#5f6368] transition-colors hover:text-[#e8590c] dark:text-white/70 dark:hover:text-[#ff9a68]">
                                            {settings.business_phone}
                                        </a>
                                    ) : (
                                        <p className="mt-1 text-sm text-[#5f6368] dark:text-white/70">Not set</p>
                                    )}
                                    <p className="mt-1 text-xs text-[#7b8085] dark:text-white/50">Mon–Fri, 9 AM–6 PM</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4 rounded-xl border border-black/5 bg-white p-5 transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1b1b1b]">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c] dark:bg-[#e8590c]/15">
                                    <MapPin className="h-5 w-5" />
                                </span>
                                <div>
                                    <h3 className="font-semibold">Visit the gym</h3>
                                    {settings.business_address ? (
                                        <p className="mt-1 text-sm text-[#5f6368] dark:text-white/70">{settings.business_address}</p>
                                    ) : (
                                        <p className="mt-1 text-sm text-[#5f6368] dark:text-white/70">Not set</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <Card id="contact-form" className="scroll-mt-24 overflow-hidden rounded-xl border-black/5 bg-white shadow-sm dark:border-white/10 dark:bg-[#1b1b1b]">
                            <CardHeader className="border-b border-black/5 px-6 py-6 sm:px-8 dark:border-white/10">
                                <p className="text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">We&apos;re listening</p>
                                <CardTitle className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                                    Send us a message
                                </CardTitle>
                                <CardDescription className="text-[#5f6368] dark:text-white/60">
                                    Share a few details and we&apos;ll get back to you soon.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-6 py-6 sm:px-8">
                                {flash?.success && (
                                    <div className="mb-5 flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800/40 dark:bg-green-900/20 dark:text-green-400">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                                        {flash.success}
                                    </div>
                                )}
                                {flash?.error && (
                                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/40 dark:bg-red-900/20 dark:text-red-400">
                                        {flash.error}
                                    </div>
                                )}
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <label className="block text-sm font-medium">
                                            Your name
                                            <Input
                                                placeholder="Name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="mt-2 bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]"
                                                required
                                            />
                                            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                                        </label>
                                        <label className="block text-sm font-medium">
                                            Email address
                                            <Input
                                                type="email"
                                                placeholder="you@example.com"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="mt-2 bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]"
                                                required
                                            />
                                            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                                        </label>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <label className="block text-sm font-medium">
                                            Phone number <span className="font-normal text-[#7b8085]">(optional)</span>
                                            <Input
                                                type="tel"
                                                placeholder="+91 98765 43210"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className="mt-2 bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]"
                                            />
                                            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                                        </label>
                                        <label className="block text-sm font-medium">
                                            What can we help with?
                                            <Input
                                                placeholder="Membership, classes, your first visit..."
                                                value={data.subject}
                                                onChange={(e) => setData('subject', e.target.value)}
                                                className="mt-2 bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]"
                                                required
                                            />
                                            {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
                                        </label>
                                    </div>
                                    <label className="block text-sm font-medium">
                                        Your message
                                        <Textarea
                                            placeholder="Tell us a little about what you're looking for"
                                            value={data.message}
                                            onChange={(e) => setData('message', e.target.value)}
                                            rows={5}
                                            className="mt-2 resize-y bg-[#faf9f5] dark:border-white/10 dark:bg-[#111]"
                                            required
                                        />
                                        {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message}</p>}
                                    </label>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="h-11 w-full bg-[#e8590c] text-white transition-colors hover:bg-[#ca4c0a] disabled:opacity-60"
                                    >
                                        {processing ? 'Sending…' : <>Send message <ArrowRight className="ml-2 h-4 w-4" /></>}
                                    </Button>
                                    <p className="text-center text-xs text-[#7b8085] dark:text-white/50">
                                        We&apos;ll only use your details to respond to your inquiry.
                                    </p>
                                </form>
                            </CardContent>
                        </Card>
                    </section>
                </div>
            </main>

            {settings.google_maps_embed && (
                <section className="border-t border-black/5 dark:border-white/10">
                    <div className="site-container py-14 md:py-20">
                        <div className="mb-8">
                            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">Find us</p>
                            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">We&apos;re on the map.</h2>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-black/5 shadow-sm dark:border-white/10">
                            <iframe
                                src={settings.google_maps_embed}
                                width="100%"
                                height="420"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Gym location"
                            />
                        </div>
                    </div>
                </section>
            )}

            <FrontendFooter />
        </div>
    );
}
