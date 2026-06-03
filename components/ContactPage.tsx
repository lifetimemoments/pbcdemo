
import React, { useState, useMemo } from 'react';
import { BouncyCastle, CastleStatus } from '../types';
import { Icon } from './Icon';

interface ContactPageProps {
  castles: BouncyCastle[];
}

const FieldSet: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={className}>
        <h3 className="text-xl font-bangers font-normal tracking-wide text-brand-dark-blue mb-4 leading-tight">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

export const ContactPage: React.FC<ContactPageProps> = ({ castles }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        mainHireItemId: '',
        addOnHireItemIds: [] as number[],
        eventDate: '',
        deliveryTime: '09:00-11:00',
        collectionTime: '17:00-19:00',
        eventType: "Kid's Birthday Party",
        overnightHire: false,
        notes: '',
    });

    const mainHireOptions = useMemo(() => castles.filter(c => !c.isUpsell && c.status !== CastleStatus.Unavailable), [castles]);
    const addOnOptions = useMemo(() => castles.filter(c => c.isUpsell && c.status !== CastleStatus.Unavailable), [castles]);

    const ICONS = {
        user: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
        email: "M21.75 6.75v10.5a2.25 2.25 0 01-2.25-2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0a2.25 2.25 0 00-2.25-2.25h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75",
        phone: "M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.211-.996-.58-1.355l-3.976-3.976c-.364-.364-.84-.58-1.355-.58a1.99 1.99 0 00-1.414.58l-2.293 2.293a1.99 1.99 0 01-2.828 0l-4.243-4.243a1.99 1.99 0 010-2.828l2.293-2.293a1.99 1.99 0 00.58-1.414V4.5A2.25 2.25 0 0017.25 2.25H15M2.25 6.75v.003l.004-.003h-.004z",
    };
    
    const inputClasses = "w-full block border border-slate-300 rounded-xl bg-slate-50/50 shadow-sm transition-all duration-150 ease-in-out focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue py-3 px-4";
    const inputWithIconClasses = `${inputClasses} pl-11`;

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checked = isCheckbox ? (e.target as HTMLInputElement).checked : false;

        if (name === 'overnightHire') {
             setFormData(prev => ({ ...prev, overnightHire: checked }));
        } else {
             setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
     const handleAddOnToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
        const addOnId = parseInt(e.target.value, 10);
        const isChecked = e.target.checked;
        setFormData(prev => {
            const newAddOnIds = isChecked
                ? [...prev.addOnHireItemIds, addOnId]
                : prev.addOnHireItemIds.filter(id => id !== addOnId);
            return { ...prev, addOnHireItemIds: newAddOnIds };
        });
    };

    const { selectedMainHireItem, selectedAddOnItems, totalHireCost } = useMemo(() => {
        const mainItem = castles.find(c => c.id === Number(formData.mainHireItemId));
        const addOns = formData.addOnHireItemIds.map(id => castles.find(c => c.id === id)).filter((c): c is BouncyCastle => !!c);
        
        let total = mainItem?.pricePerHour || 0;
        addOns.forEach(addOn => {
            total += addOn.pricePerHour;
        });

        return {
            selectedMainHireItem: mainItem,
            selectedAddOnItems: addOns,
            totalHireCost: total,
        };
    }, [formData.mainHireItemId, formData.addOnHireItemIds, castles]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Booking Enquiry:", { ...formData, totalHireCost });
        alert(`Thank you for your enquiry, ${formData.name}. We will be in touch shortly to confirm your booking!`);
        // Reset form
        setFormData({
            name: '', phone: '', email: '', mainHireItemId: '', addOnHireItemIds: [],
            eventDate: '', deliveryTime: '09:00-11:00', collectionTime: '17:00-19:00',
            eventType: "Kid's Birthday Party", overnightHire: false, notes: '',
        });
    };

    return (
        <div className="bg-brand-background py-16 sm:py-24 animate-bounceIn">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h1 className="bubbly-hero-title text-4xl sm:text-5xl lg:text-6xl font-normal mb-4">
                        Contact & Bookings
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Ready to get the party started? Fill out the form below to check availability and make a booking enquiry.
                    </p>
                </div>

                <div className="max-w-5xl mx-auto">
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                            <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl shadow-medium space-y-8">
                                <FieldSet title="Your Details">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="relative">
                                            <Icon path={ICONS.user} className="w-5 h-5 text-slate-400 absolute top-3.5 left-4 pointer-events-none"/>
                                            <input type="text" name="name" placeholder="Full Name*" required value={formData.name} onChange={handleFormChange} className={inputWithIconClasses}/>
                                        </div>
                                        <div className="relative">
                                            <Icon path={ICONS.phone} className="w-5 h-5 text-slate-400 absolute top-3.5 left-4 pointer-events-none"/>
                                            <input type="tel" name="phone" placeholder="Phone Number*" required value={formData.phone} onChange={handleFormChange} className={inputWithIconClasses}/>
                                        </div>
                                    </div>
                                    <div className="relative">
                                        <Icon path={ICONS.email} className="w-5 h-5 text-slate-400 absolute top-3.5 left-4 pointer-events-none"/>
                                        <input type="email" name="email" placeholder="Email Address*" required value={formData.email} onChange={handleFormChange} className={inputWithIconClasses}/>
                                    </div>
                                </FieldSet>
                                
                                <FieldSet title="Event Details">
                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="eventDate" className="sr-only">Event Date</label>
                                            <input type="date" name="eventDate" id="eventDate" required value={formData.eventDate} onChange={handleFormChange} className={`${inputClasses} [color-scheme:light]`} />
                                        </div>
                                        <div>
                                            <label htmlFor="eventType" className="sr-only">Event Type</label>
                                            <input type="text" name="eventType" id="eventType" placeholder="Type of Event" value={formData.eventType} onChange={handleFormChange} className={inputClasses} />
                                        </div>
                                    </div>
                                </FieldSet>

                                <FieldSet title="Choose Your Items">
                                    <div>
                                        <label htmlFor="mainHireItemId" className="sr-only">Main Hire Item</label>
                                        <select id="mainHireItemId" name="mainHireItemId" value={formData.mainHireItemId} onChange={handleFormChange} className={inputClasses} required>
                                            <option value="">-- Select a main hire item* --</option>
                                            {mainHireOptions.map(castle => (
                                                <option key={castle.id} value={castle.id}>{castle.name} - From £{castle.pricePerHour}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {addOnOptions.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-slate-700 mb-2">Add-on Extras</h4>
                                            <div className="space-y-3 p-4 bg-slate-50/50 border rounded-lg">
                                                {addOnOptions.map(addOn => (
                                                    <div key={addOn.id} className="flex items-center">
                                                         <input
                                                            type="checkbox"
                                                            id={`addon-${addOn.id}`}
                                                            value={addOn.id}
                                                            checked={formData.addOnHireItemIds.includes(addOn.id)}
                                                            onChange={handleAddOnToggle}
                                                            className="h-5 w-5 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"
                                                        />
                                                        <label htmlFor={`addon-${addOn.id}`} className="ml-3 text-sm text-slate-800">
                                                            {addOn.name} (from £{addOn.pricePerHour})
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </FieldSet>
                            </div>

                            <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-28">
                                <div className="bg-white p-6 rounded-2xl shadow-medium">
                                    <h3 className="text-xl font-bangers font-normal tracking-wide text-brand-dark-blue mb-4 border-b pb-3 leading-tight">Booking Summary</h3>
                                    {selectedMainHireItem || selectedAddOnItems.length > 0 ? (
                                        <div className="space-y-2 text-sm">
                                            {selectedMainHireItem && (
                                                <div className="flex justify-between font-semibold">
                                                    <span>{selectedMainHireItem.name}</span>
                                                    <span>£{selectedMainHireItem.pricePerHour.toFixed(2)}</span>
                                                </div>
                                            )}
                                            {selectedAddOnItems.map(item => (
                                                 <div key={item.id} className="flex justify-between text-slate-600">
                                                    <span>{item.name}</span>
                                                    <span>£{item.pricePerHour.toFixed(2)}</span>
                                                </div>
                                            ))}
                                            <div className="border-t pt-3 mt-3">
                                                 <div className="flex justify-between font-bold text-lg text-brand-dark-blue">
                                                    <span>Hire Total</span>
                                                    <span>£{totalHireCost.toFixed(2)}</span>
                                                 </div>
                                                 <p className="text-xs text-slate-500 mt-1">Delivery fees may apply. Final price will be confirmed via email.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-500">Your summary will appear here once you select an item.</p>
                                    )}
                                </div>
                                
                                <button
                                    type="submit"
                                    className="w-full px-8 py-4 font-extrabold text-lg text-brand-dark-blue bg-gradient-to-r from-brand-yellow via-yellow-300 to-brand-yellow rounded-full border-[3px] border-white/80 shadow-[0_10px_0_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_0_rgba(15,23,42,0.45)] hover:brightness-110"
                                >
                                    Send Enquiry
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};