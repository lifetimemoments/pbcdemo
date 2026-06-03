import React from 'react';
import { Icon } from './Icon';

const PHOTO_BOOTH_IMAGE = 'https://images.unsplash.com/photo-1523824921871-d6f1a15151f1?auto=format&fit=crop&w=900&q=80';

export const PhotoBoothSection: React.FC = () => {
    const partnerLogo = '/lifetime-moments-photography-logo.png';
    const partnerName = 'Lifetime Moments Photography';

    return (
        <section className="relative overflow-hidden bg-linear-to-br from-[#e8f0fe] via-[#d4e4fc] to-[#c8dcf8] py-10 sm:py-14 text-gray-900">
            <span className="absolute -top-16 left-16 h-40 w-40 rounded-full bg-brand-pink/50 blur-[120px] opacity-60" aria-hidden="true" />
            <span className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-brand-yellow/60 blur-[140px] opacity-70" aria-hidden="true" />
            <div className="confetti-overlay" aria-hidden="true" style={{ opacity: 0.18 }} />
            <div className="container relative z-10 mx-auto px-4">
                <div className="grid items-center gap-8 lg:grid-cols-2">
                    <div className="space-y-4">
                        <span className="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.35em] text-gray-900">
                            Photo Booth Hire
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-medium tracking-tight leading-tight">
                            Capture every giggle with our immersive photo booth experience
                        </h2>
                        <p className="text-base text-gray-700">
                            Perfect for weddings, milestone birthdays, and garden gatherings. Partnering with <a href="https://www.lifetimemoments.co.uk/photo-booth" target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline" style={{ color: '#1a1a1a' }}>{partnerName}</a>, our booth arrives with unlimited prints, fun props, and a friendly attendant to keep the snapshots rolling all night.
                        </p>
                        <ul className="grid gap-3 text-sm text-gray-700 sm:grid-cols-2">
                            {['Prints & instant sharing options', 'Choice of backdrops & props', 'Custom print templates', 'Set up, attendant & pack down included'].map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                    <span className="mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-brand-yellow" aria-hidden="true" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap items-center gap-4">
                            <a
                                href="#contact"
                                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-dark-blue transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                            >
                                Check availability
                            </a>
                            <span className="text-sm text-gray-600">From £250 for 2 hours</span>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-3 text-gray-600">
                            <span className="text-xs uppercase tracking-[0.35em]">In partnership with</span>
                            <img
                                src={partnerLogo}
                                alt={`${partnerName} logo`}
                                className="h-9 w-auto"
                            />
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute -inset-4 rounded-[2.5rem] bg-white/10 blur-2xl opacity-70" aria-hidden="true" />
                        <div className="relative mx-auto w-full max-w-[720px] overflow-hidden rounded-4xl border border-white/20 shadow-[0_35px_80px_-30px_rgba(15,23,42,0.65)]">
                            <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
                                <iframe
                                    src="https://player.vimeo.com/video/1051499272?autoplay=1&loop=1&muted=1&background=1"
                                    title="Lifetime Moments Photo Booth highlight"
                                    className="absolute inset-0 h-full w-full"
                                    allow="autoplay; fullscreen; picture-in-picture"
                                />
                            </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-white/90 via-white/60 to-transparent p-6">
                            <p className="text-sm font-medium text-gray-900">
                                Includes social sharing booth, DSLR camera, and instant prints for guests.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
