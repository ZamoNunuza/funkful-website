
import Link from "next/link";
import { palette } from "@/lib/brands";
import { HOLIDAY_CLOSED_LABEL, HOLIDAY_DETAIL_TEXT, HOLIDAY_RESUME_LABEL, isHolidayNoticeActive } from "@/lib/holiday-notice";

const shippingDetails = [
    {
        number: "01",
        title: "Delivery coverage",
        description:
            "We currently deliver throughout South Africa. Delivery availability and pricing are confirmed using your delivery address and the packaged items in your order.",
    },
    {
        number: "02",
        title: "Order preparation",
        description:
            "Ready-made products are prepared for dispatch after payment confirmation. Personalised products may require additional production time. We'll communicate any material delays.",
    },
    {
        number: "03",
        title: "Tracking your order",
        description:
            "Once your order has been handed over to the courier, your tracking details will be sent to you so you can follow your delivery.",
    },
];

export default function ShippingPage() {
    return (
        <main
            className="min-h-screen"
            style={{
                background: palette.cream,
                color: palette.black,
            }}
        >
            {/* Hero */}
            <section className="relative overflow-hidden border-b border-black/10">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-8 pb-16 md:pt-12 md:pb-24">

                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity"
                    >
                        <span aria-hidden="true">←</span>
                        Back to home
                    </Link>

                    <div className="mt-16 md:mt-24 max-w-3xl">
                        <p className="text-xs uppercase tracking-[0.3em] font-semibold mb-5 opacity-60">
                            The Funkful experience
                        </p>

                        <h1 className="text-5xl sm:text-6xl md:text-8xl font-black uppercase tracking-tight leading-[0.95]">
                            Delivery,
                            <br />
                            made simple.
                        </h1>

                        <p className="mt-8 max-w-xl text-base md:text-lg leading-relaxed opacity-70">
                            Good things are worth waiting for. Here&apos;s everything
                            you need to know about getting your Funkful favourites
                            delivered straight to your door.
                        </p>
                    </div>
                </div>

                <div className="absolute -right-15 -bottom-25 w-72 h-72 rounded-full border border-black/10 pointer-events-none hidden md:block" />
                <div className="absolute -right-6.25 -bottom-16.25 w-52 h-52 rounded-full border border-black/10 pointer-events-none hidden md:block" />
            </section>

            {/* Holiday closure notice (auto-hides after production resumes) */}
            {isHolidayNoticeActive() && (
                <section id="holiday" className="max-w-7xl mx-auto px-6 sm:px-8 pt-10">
                    <div className="border-2 border-black px-7 py-7 md:px-12 md:py-9" style={{ background: "var(--gold)" }}>
                        <p className="text-xs uppercase tracking-[0.3em] font-extrabold mb-3">
                            Holiday notice
                        </p>
                        <h2 className="text-2xl md:text-3xl font-black uppercase leading-tight">
                            Production paused {HOLIDAY_CLOSED_LABEL} – {HOLIDAY_RESUME_LABEL}
                        </h2>
                        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">
                            {HOLIDAY_DETAIL_TEXT}
                        </p>
                    </div>
                </section>
            )}

            {/* Free delivery highlight */}
            <section className="max-w-7xl mx-auto px-6 sm:px-8 -mt-1">
                <div
                    className="relative overflow-hidden bg-black text-white px-7 py-9 md:px-12 md:py-12"
                >
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <p className="text-xs uppercase tracking-[0.25em] text-white/60 font-semibold mb-3">
                                A little something extra
                            </p>

                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
                                Delivery on us.
                            </h2>

                            <p className="mt-3 text-sm md:text-base text-white/70 max-w-lg">
                                Spend R500 or more and enjoy free standard
                                delivery anywhere in our supported delivery areas.
                            </p>
                        </div>

                        <div className="shrink-0 md:text-right">
                            <span className="block text-5xl md:text-7xl font-black tracking-tight">
                                R500+
                            </span>
                            <span className="block mt-1 text-xs uppercase tracking-[0.2em] text-white/60">
                                Free standard delivery
                            </span>
                        </div>
                    </div>

                    <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full border border-white/10" />
                </div>
            </section>

            {/* Delivery pricing */}
            <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 md:py-28">
                <div className="max-w-2xl mb-12">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] opacity-50 mb-4">
                        Delivery costs
                    </p>

                    <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
                        What will delivery cost?
                    </h2>

                    <p className="mt-5 text-sm md:text-base leading-relaxed opacity-65">
                        We keep our delivery pricing straightforward and
                        transparent. Your delivery cost is calculated at checkout.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                    <div className="border border-black/10 p-7 md:p-10">
                        <p className="text-xs font-bold uppercase tracking-widest opacity-50">
                            Orders below R500
                        </p>

                        <h3 className="text-3xl md:text-4xl font-black mt-5 uppercase">
                            Live courier rate
                        </h3>

                        <p className="mt-5 text-sm leading-relaxed opacity-65">
                            A delivery fee calculated using The Courier Guy&apos;s
                            live delivery quote, based on your address and
                            packaged order.
                        </p>
                    </div>

                    <div className="bg-black text-white p-7 md:p-10">
                        <p className="text-xs font-bold uppercase tracking-widest text-white/50">
                            Orders of R500 or more
                        </p>

                        <h3 className="text-3xl md:text-4xl font-black mt-5 uppercase">
                            Free delivery
                        </h3>

                        <p className="mt-5 text-sm leading-relaxed text-white/65">
                            Enjoy free standard delivery when your qualifying
                            order reaches R500 or more after discounts.
                        </p>
                    </div>
                </div>

                <p className="mt-6 text-xs leading-relaxed opacity-50">
                    Delivery availability and pricing are confirmed at checkout
                    using your delivery address and the packaged items in your order.
                </p>
            </section>

            {/* How delivery works */}
            <section className="bg-white/50 border-y border-black/5">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 py-20 md:py-28">
                    <div className="max-w-2xl mb-14">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] opacity-50 mb-4">
                            From us to you
                        </p>

                        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
                            The journey to your door.
                        </h2>
                    </div>

                    <div className="divide-y divide-black/10">
                        {shippingDetails.map((item) => (
                            <div
                                key={item.number}
                                className="grid md:grid-cols-[100px_1fr_1.2fr] gap-5 md:gap-10 py-9"
                            >
                                <span className="text-sm font-bold opacity-35">
                                    {item.number}
                                </span>

                                <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                                    {item.title}
                                </h3>

                                <p className="text-sm leading-relaxed opacity-65 max-w-lg">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Important information */}
            <section className="max-w-7xl mx-auto px-6 sm:px-8 py-20 md:py-24">
                <div className="max-w-3xl mx-auto text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] opacity-50 mb-5">
                        Before you place your order
                    </p>

                    <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
                        Made with care.
                        <br />
                        Delivered with care.
                    </h2>

                    <p className="mt-7 text-sm md:text-base leading-relaxed opacity-65">
                        Please ensure that your delivery details and contact
                        information are correct when placing your order.
                        Personalised items may need additional preparation time,
                        so please keep this in mind when ordering.
                    </p>

                    <Link
                        href="/originals"
                        className="inline-flex items-center justify-center mt-10 bg-black text-white px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
                    >
                        Explore our collection
                        <span className="ml-4" aria-hidden="true">→</span>
                    </Link>
                </div>
            </section>

            {/* Footer note */}
            <footer className="border-t border-black/10">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 py-7 flex flex-col sm:flex-row justify-between gap-4">
                    <p className="text-xs opacity-50">
                        © {new Date().getFullYear()} Funkful. Made to make you smile.
                    </p>

                    <Link
                        href="/"
                        className="text-xs font-semibold uppercase tracking-widest hover:opacity-60 transition-opacity"
                    >
                        Back to Funkful ↑
                    </Link>
                </div>
            </footer>
        </main>
    );
}
