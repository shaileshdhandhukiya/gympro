import FrontendFooter from '@/components/FrontendFooter';
import FrontendNav from '@/components/FrontendNav';
import { RotateCcw } from 'lucide-react';

const sections = [
    {
        title: 'Refund Eligibility',
        body: 'Refunds are available within 7 days of purchase for unused memberships only.',
    },
    {
        title: 'Processing Time',
        body: 'Approved refunds will be processed within 7–10 business days to the original payment method.',
    },
    {
        title: 'Non-Refundable Items',
        body: 'Admission fees, personal training sessions, and promotional memberships are non-refundable.',
    },
    {
        title: 'How to Request',
        body: 'Contact our support team at info@gympro.com with your membership details to request a refund.',
    },
];

export default function RefundPolicy() {
    return (
        <div className="flex min-h-screen flex-col overflow-x-clip bg-[#faf9f5] text-[#111]">
            <FrontendNav variant="gym" />

            <section className="border-b border-black/5 bg-[#f1f1ef]">
                <div className="site-container py-14 md:py-20">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff0e8] text-[#e8590c]">
                            <RotateCcw className="h-5 w-5" />
                        </span>
                        <p className="text-xs font-bold tracking-[0.2em] text-[#e8590c] uppercase">Legal</p>
                    </div>
                    <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Refund Policy</h1>
                    <p className="mt-4 max-w-xl text-base leading-7 text-[#5f6368]">
                        Understand our refund process and eligibility requirements.
                    </p>
                    <p className="mt-3 text-sm text-[#5f6368]">Last updated: {new Date().toLocaleDateString()}</p>
                </div>
            </section>

            <main className="site-container site-section flex-1">
                <div className="mx-auto max-w-3xl divide-y divide-black/10 border-y border-black/10">
                    {sections.map((s, i) => (
                        <div key={i} className="py-8">
                            <div className="flex items-start gap-4">
                                <span className="pt-0.5 text-xs font-bold tracking-widest text-[#e8590c]">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <div>
                                    <h2 className="text-xl font-semibold">{s.title}</h2>
                                    <p className="mt-3 text-sm leading-7 text-[#5f6368]">{s.body}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            <FrontendFooter />
        </div>
    );
}
