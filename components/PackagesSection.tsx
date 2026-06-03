import React, { useState, useEffect } from 'react';

interface Package {
    id?: number;
    name: string;
    description: string;
    price: string;
    highlight: string;
    includes: string[];
    active: boolean;
}

const defaultPackages: Package[] = [
    {
        name: 'Party Starter Bundle',
        description: 'Perfect for back garden birthdays with everything you need to keep the kids smiling.',
        price: '£145',
        highlight: 'Most booked',
        includes: ['12ft x 15ft Celebration Castle', 'Giant Garden Games add-on', 'Set up & pack down included'],
        active: true
    },
    {
        name: 'Mega Celebration Combo',
        description: 'Slide, bounce, and play with a combo castle plus fun extras for all-day excitement.',
        price: '£195',
        highlight: 'Best value',
        includes: ['Princess Slide Combo or Superhero Slide Combo', 'Bubble machine hire', 'Bluetooth party speaker'],
        active: true
    },
    {
        name: 'Ultimate Garden Party',
        description: 'Transform your space into a mini-festival with extras for guests of every age.',
        price: '£285',
        highlight: 'All-in experience',
        includes: ['Disco Dome or Luxury Hot Tub', 'Adult Sumo Suits', 'Evening collection upgrade'],
        active: true
    },
];

export const PackagesSection: React.FC = () => {
    const [packages, setPackages] = useState<Package[]>(defaultPackages);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            const response = await fetch('/.netlify/functions/packages');
            if (response.ok) {
                const data = await response.json();
                if (data.length > 0) {
                    const fetchedPackages = data.map((row: any) => ({
                        id: row.id as number,
                        name: row.name as string,
                        description: row.description as string,
                        price: row.price as string,
                        highlight: row.highlight as string,
                        includes: JSON.parse(row.includes as string),
                        active: Boolean(row.active)
                    }));
                    setPackages(fetchedPackages);
                }
            }
        } catch (error) {
            console.error('Error fetching packages:', error);
            // Keep using default packages if database fails
        } finally {
            setLoading(false);
        }
    };
    return (
        <section className="relative overflow-hidden py-16 sm:py-24">
            <div className="absolute inset-0 bg-gradient-to-br from-[#e7f1ff] via-white to-[#ffe8f6]" aria-hidden="true" />
            <div className="absolute -top-28 left-[12%] h-64 w-64 rounded-full bg-brand-blue/20 blur-[120px]" aria-hidden="true" />
            <div className="absolute -bottom-36 right-[10%] h-72 w-72 rounded-full bg-brand-pink/25 blur-[140px]" aria-hidden="true" />
            <div className="confetti-overlay" aria-hidden="true" style={{ opacity: 0.12 }} />
            
            {/* Additional decorative balloons for the packages section */}
            <span
                className="balloon animate-float-slow"
                style={{
                    top: '15%',
                    left: '-80px',
                    '--balloon-size': '180px',
                    '--balloon-color-light': '#fca5a5',
                    '--balloon-color-dark': '#dc2626',
                    '--balloon-duration': '22s',
                } as React.CSSProperties}
                aria-hidden="true"
            />
            <span
                className="balloon animate-float-slow"
                style={{
                    top: '65%',
                    left: '8%',
                    '--balloon-size': '120px',
                    '--balloon-color-light': '#fbbf24',
                    '--balloon-color-dark': '#f59e0b',
                    '--balloon-duration': '18s',
                } as React.CSSProperties}
                aria-hidden="true"
            />
            <span
                className="balloon animate-float-slow"
                style={{
                    top: '25%',
                    right: '-70px',
                    '--balloon-size': '160px',
                    '--balloon-color-light': '#a78bfa',
                    '--balloon-color-dark': '#7c3aed',
                    '--balloon-duration': '25s',
                } as React.CSSProperties}
                aria-hidden="true"
            />
            <span
                className="balloon animate-float-slow"
                style={{
                    bottom: '-30px',
                    right: '15%',
                    '--balloon-size': '140px',
                    '--balloon-color-light': '#86efac',
                    '--balloon-color-dark': '#22c55e',
                    '--balloon-duration': '20s',
                } as React.CSSProperties}
                aria-hidden="true"
            />
            
            {/* Floating party circles */}
            <span
                className="absolute left-[12%] top-[15%] h-8 w-8 rounded-full bg-brand-pink/30 animate-pulse"
                aria-hidden="true"
            />
            <span
                className="absolute right-[15%] top-[40%] h-6 w-6 rounded-full bg-brand-yellow/30 animate-pulse"
                style={{ animationDelay: '1s' }}
                aria-hidden="true"
            />
            <span
                className="absolute left-[20%] bottom-[30%] h-10 w-10 rounded-full bg-brand-blue/30 animate-pulse"
                style={{ animationDelay: '2s' }}
                aria-hidden="true"
            />
            <span
                className="absolute right-[25%] bottom-[20%] h-7 w-7 rounded-full bg-brand-pink/30 animate-pulse"
                style={{ animationDelay: '1.5s' }}
                aria-hidden="true"
            />
            
            {/* Existing decorative elements */}
            <span
                className="pointer-events-none absolute right-[6%] bottom-[18%] h-28 w-28 rounded-full bg-brand-pink/55 ring-4 ring-white/80 shadow-[0_12px_0_rgba(15,23,42,0.18)]"
                aria-hidden="true"
            />
            <div className="container relative z-10 mx-auto px-4">
                <div className="mx-auto max-w-3xl text-center mb-12">
                    <span className="inline-flex items-center justify-center rounded-full border border-brand-blue/20 bg-brand-blue/10 px-5 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-blue/80">
                        Packages
                    </span>
                    <h2 className="mt-5 text-3xl sm:text-4xl font-medium tracking-tight leading-tight">
                        Bundles that make planning a breeze
                    </h2>
                    <p className="mt-4 text-base text-slate-600">
                        Choose a curated package designed to pair our most-loved inflatables with party-perfect extras.
                    </p>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {packages.map((pkg) => (
                        <article
                            key={pkg.name}
                            className="group relative flex h-full flex-col rounded-3xl border border-white/70 bg-white/90 p-6 shadow-[0_28px_60px_-32px_rgba(30,64,175,0.35)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-brand-glow-blue"
                        >
                            <span className="absolute right-6 top-6 rounded-full bg-gradient-to-r from-brand-pink to-brand-yellow px-4 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-md">
                                {pkg.highlight}
                            </span>
                            <div className="mt-10 text-left">
                                <h3 className="text-xl font-titan font-medium text-brand-dark-blue tracking-tight leading-tight">
                                    {pkg.name}
                                </h3>
                                <p className="mt-3 text-sm text-slate-600">
                                    {pkg.description}
                                </p>
                                <ul className="mt-6 space-y-3 text-sm text-brand-dark-blue">
                                    {pkg.includes.map((item) => (
                                        <li key={item} className="flex items-start gap-2">
                                            <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-brand-blue/70" aria-hidden="true" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="mt-auto pt-6">
                                <div className="flex items-baseline justify-center text-brand-dark-blue">
                                    <span className="text-3xl font-display font-bold">{pkg.price}</span>
                                </div>
                                <a
                                    href="#contact"
                                    className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-brand-dark-blue/90 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-brand-dark-blue hover:shadow-brand-glow-blue"
                                >
                                    Enquire now
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};
