
import React from 'react';
import { Icon } from './Icon';

interface Feature {
    iconPath: string;
    title: string;
    description: string;
}

const ICONS = {
    location: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
    star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    shield: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z",
};

const features: Feature[] = [
    {
        iconPath: ICONS.location,
        title: 'Local Delivery',
        description: 'Covering Horsham, Crawley, Haywards Heath, Burgess Hill and the surrounding West Sussex area.'
    },
    {
        iconPath: ICONS.star,
        title: '5-Star Rated Service',
        description: 'Spotless inflatables, punctual setups, and a friendly team—take a peek at our glowing reviews!'
    },
    {
        iconPath: ICONS.shield,
        title: 'Safety is Our Priority',
        description: 'PIPA tested yearly, fully insured, and sanitised before every hire so you can relax.'
    }
]

export const WhyChooseUs: React.FC = () => {
    return (
        <section className="relative overflow-hidden py-5 sm:py-14">
            <div className="absolute inset-0 bg-gradient-to-b from-[#e6f2ff] via-[#fef9ff] to-[#fff7ed]" aria-hidden="true" />
            <span className="absolute -top-24 left-[6%] h-40 w-40 rounded-[2.5rem] bg-brand-pink/40 ring-4 ring-white/80 blur-2xl" aria-hidden="true" />
            <span className="absolute bottom-[-120px] right-[8%] h-56 w-56 rounded-[3rem] bg-brand-blue/40 ring-4 ring-white/80 blur-3xl" aria-hidden="true" />
            <span className="absolute top-[38%] right-[55%] hidden h-32 w-32 rounded-[2rem] border-[3px] border-white/80 bg-white/20 shadow-[0_10px_0_rgba(15,23,42,0.15)] md:block" aria-hidden="true" />
            <span className="balloon animate-float-slow absolute -right-10 top-[18%] hidden opacity-70 sm:block" aria-hidden="true" />
            <span className="balloon animate-float-slow absolute -left-10 bottom-[-40px] hidden opacity-60 sm:block" aria-hidden="true" />
            <div className="confetti-overlay hidden sm:block" aria-hidden="true" style={{ opacity: 0.16 }} />
            <div className="container relative z-10 mx-auto px-4">
                <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/60 bg-white/85 px-3 py-4 shadow-[0_30px_70px_-40px_rgba(30,64,175,0.35)] backdrop-blur-sm sm:rounded-[2rem] sm:px-10 sm:py-12">
                    <div className="absolute -top-20 right-12 hidden h-40 w-40 rounded-full bg-gradient-to-br from-brand-yellow/40 via-white/30 to-brand-pink/35 blur-[90px] opacity-70 md:block" aria-hidden="true" />
                    <div className="max-w-3xl mx-auto text-center relative">
                        <span className="inline-flex items-center justify-center rounded-full border border-brand-blue/20 bg-brand-blue/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.32em] text-brand-blue/80">Why families choose us</span>
                        <h2 className="mt-2 text-xl font-medium tracking-tight leading-tight sm:mt-4 sm:text-[2.15rem]">
                            Families trust us to make every event feel effortless
                        </h2>
                        <p className="mt-1 text-xs text-slate-600 sm:mt-2 sm:text-base">
                            We bring the fun, handle the hard work, and leave your space looking party-ready.
                        </p>
                    </div>
                    <div className="relative mt-4 sm:mt-8">
                        <div className="pointer-events-none absolute inset-x-10 top-1/2 hidden h-px bg-gradient-to-r from-transparent via-brand-blue/20 to-transparent md:block" aria-hidden="true" />
                        <div className="pointer-events-none absolute left-1/2 top-4 hidden h-[calc(100%-2rem)] -translate-x-1/2 border-l border-dashed border-brand-blue/15 md:block" aria-hidden="true" />
                        <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-3 md:gap-5">
                            {features.map((feature, index) => (
                                <article
                                    key={index}
                                    className="group relative flex flex-row items-center gap-3 rounded-xl border border-white/70 bg-white/90 p-3 text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-brand-glow-blue sm:flex-col sm:gap-3 sm:rounded-2xl sm:p-6 sm:text-center"
                                >
                                    <span className="absolute inset-x-0 top-0 mx-auto h-[3px] w-14 rounded-full bg-gradient-to-r from-brand-blue/40 via-brand-yellow/50 to-brand-pink/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-blue/10 bg-gradient-to-br from-brand-blue/20 via-brand-yellow/25 to-brand-pink/35 text-brand-blue transition-transform duration-300 group-hover:scale-105 sm:mx-auto sm:h-14 sm:w-14">
                                        <Icon path={feature.iconPath} className="h-5 w-5 text-brand-blue sm:h-8 sm:w-8" />
                                    </div>
                                    <div className="space-y-0 sm:space-y-2">
                                        <h3 className="text-sm font-titan font-medium text-brand-dark-blue tracking-tight leading-tight sm:text-base">
                                            {feature.title}
                                        </h3>
                                        <p className="hidden text-sm leading-relaxed text-slate-600 sm:block">
                                            {feature.description}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}