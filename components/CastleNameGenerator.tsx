import React, { useState, useCallback } from 'react';
import { generateCastleNames } from '../services/geminiService';
import { Icon } from './Icon';

const ICONS = {
    ai: "M11.492 3.513a1.5 1.5 0 00-1.042.825l-2.025 3.498-2.527.359a1.5 1.5 0 00-1.03 2.569l1.826 1.78-.43 2.518a1.5 1.5 0 002.176 1.583l2.26-1.188 2.26 1.188a1.5 1.5 0 002.177-1.583l-.43-2.518 1.827-1.78a1.5 1.5 0 00-1.03-2.569l-2.527-.359-2.025-3.498a1.5 1.5 0 00-1.45-.825zM18.84 17.15l.358 2.083a.5.5 0 01-.726.528l-1.87-1.01-.358-2.082a.5.5 0 01.726-.528l1.87 1.01zM7.172 6.172l1.01-1.87a.5.5 0 01.866 0l1.01 1.87-.866.5-1.01-1.87-.5.866-1.01 1.87-.866-.5.5-.866z",
    lightbulb: "M12 2a9 9 0 00-9 9c0 2.396 1.41 4.502 3.442 5.485.18.09.387.14.558.14.552 0 1-.448 1-1v-1.116c0-.552-.448-1-1-1H6.75a.75.75 0 010-1.5h.25a1 1 0 001-1V11c0-.552-.448-1-1-1H6.75a.75.75 0 010-1.5h.25a1 1 0 001-1V7c0-.552-.448-1-1-1H6.75a.75.75 0 010-1.5H7.5a1 1 0 001-1V3a1 1 0 00-1-1 .75.75 0 010-1.5h1.5a1 1 0 001 1V3a1 1 0 001 1h.25a.75.75 0 010 1.5h-.25a1 1 0 00-1 1v1.5a1 1 0 001 1h.25a.75.75 0 010 1.5h-.25a1 1 0 00-1 1v1.384c0 .552-.448 1-1 1h-.25a.75.75 0 010 1.5h.25a1 1 0 001 1V18c0 .552.448 1 1 1 .17 0 .378-.05.558-.14C19.59 15.502 21 13.396 21 11a9 9 0 00-9-9z",
};


export const CastleNameGenerator: React.FC = () => {
    const [theme, setTheme] = useState('');
    const [names, setNames] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        if (!theme.trim()) {
            setError('Please enter a theme.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setNames([]);
        try {
            const result = await generateCastleNames(theme);
            if (result.length === 0) {
                setError('Could not generate names. Try a different theme.');
            } else {
                setNames(result);
            }
        } catch (err) {
            setError('An error occurred while generating names.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [theme]);

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-lg">
                <div className="text-center mb-6">
                    <Icon path={ICONS.ai} className="w-12 h-12 text-brand-purple mx-auto mb-2" />
                    <h2 className="text-2xl font-medium tracking-tight leading-tight">Generate Castle Names with AI</h2>
                    <p className="text-slate-600 mt-2">Enter a theme below and let our Gemini-powered AI suggest some fun and creative names for your new hire item!</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                    <input 
                        type="text"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder="e.g., Pirate, Dinosaur, Fairy Tale"
                        className="flex-grow w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-brand-pink rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating...
                            </>
                        ) : (
                           <>
                             <Icon path={ICONS.lightbulb} className="w-5 h-5"/>
                             <span>Generate</span>
                           </>
                        )}
                    </button>
                </div>
                
                {error && <p className="text-red-600 text-center text-sm mt-4">{error}</p>}
            </div>

            {names.length > 0 && (
                <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg animate-bounceIn">
                    <h3 className="text-xl font-titan font-medium text-brand-dark mb-4 text-center tracking-tight leading-tight">Suggested Names for "{theme}"</h3>
                    <ul className="space-y-3">
                        {names.map((name, index) => (
                            <li 
                                key={index}
                                className="p-4 bg-brand-green/20 rounded-lg text-brand-dark font-semibold text-center shadow-sm"
                            >
                                {name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
