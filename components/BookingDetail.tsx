
import React, { useState, useEffect, useMemo } from 'react';
import { Booking, BouncyCastle, PaymentStatus, BookingStatus } from '../types';
import { Icon } from './Icon';

interface BookingDetailProps {
  booking: Booking | null; // Null for creating a new booking
  castles: BouncyCastle[];
  onSave: (booking: Booking) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

const ICONS = {
  delete: "M19,4h-3.5l-1-1h-5l-1,1H5v2h14V4z M6,19c0,1.1,0.9,2,2,2h8c1.1,0,2-0.9,2-2V7H6V19z",
};

const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['Pending', 'Deposit Paid', 'Paid in Full'];
const BOOKING_STATUS_OPTIONS: BookingStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const FieldSet: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <fieldset className="p-5 border rounded-xl bg-slate-50/50">
        <legend className="px-2 font-display text-lg font-bold text-slate-700">{title}</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            {children}
        </div>
    </fieldset>
);

export const BookingDetail: React.FC<BookingDetailProps> = ({ booking, castles, onSave, onDelete, onBack }) => {
  const mainHireOptions = useMemo(() => castles.filter(c => !c.isUpsell), [castles]);
  const addOnOptions = useMemo(() => castles.filter(c => c.isUpsell), [castles]);

  const getInitialFormData = (): Booking => {
      if (booking) {
          const localDate = new Date(booking.bookingDate);
          const correctedDate = new Date(localDate.getTime() - (localDate.getTimezoneOffset() * 60000));
          return { ...booking, bookingDate: correctedDate };
      }
      const defaultCastle = mainHireOptions.length > 0 ? mainHireOptions[0] : null;
      return {
        id: `b${Date.now()}`,
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        deliveryAddress: '',
        mainHireItemId: defaultCastle?.id ?? 0,
        addOnHireItemIds: [],
        bookingDate: new Date(),
        durationHours: 8,
        eventType: "Kid's Birthday Party",
        deliveryTime: '09:00-11:00',
        collectionTime: '17:00-19:00',
        overnightHire: false,
        setupSurface: 'Outdoors on Grass',
        accessDetails: '',
        hasSteps: false,
        powerDistance: 'Within 10m',
        hireCost: defaultCastle?.pricePerHour ?? 0,
        deliveryFee: 0,
        overnightFee: 0,
        depositPaid: 0,
        paymentStatus: 'Pending',
        bookingStatus: 'Pending',
        internalNotes: '',
      };
  };
  
  const [formData, setFormData] = useState<Booking>(getInitialFormData());

  const inputClasses = "block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue";

  useEffect(() => {
    setFormData(getInitialFormData());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking, castles]);
  
  const toInputDateValue = (date: Date) => {
    return date.toISOString().split('T')[0];
  }
  
  const recalculateHireCost = (mainItemId: number, addOnIds: number[]): number => {
    const mainItem = castles.find(c => c.id === mainItemId);
    let total = mainItem?.pricePerHour || 0;
    addOnIds.forEach(id => {
      const addOn = castles.find(c => c.id === id);
      if (addOn) total += addOn.pricePerHour;
    });
    return total;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = isCheckbox ? (e.target as HTMLInputElement).checked : undefined;
    
    setFormData(prev => {
        const newFormData = {
            ...prev,
            [name]: isCheckbox ? checked : (name === 'mainHireItemId' || name.toLowerCase().includes('cost') || name.toLowerCase().includes('fee') || name.toLowerCase().includes('paid')) ? Number(value) : value
        };

        if (name === 'mainHireItemId') {
            newFormData.hireCost = recalculateHireCost(Number(value), newFormData.addOnHireItemIds);
        }

        if (name === 'overnightHire') {
            newFormData.overnightFee = checked ? 30 : 0;
        }
        
        return newFormData;
    });
  };
  
   const handleAddOnToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const addOnId = parseInt(e.target.value, 10);
    const isChecked = e.target.checked;

    setFormData(prev => {
        const newAddOnIds = isChecked
            ? [...prev.addOnHireItemIds, addOnId]
            : prev.addOnHireItemIds.filter(id => id !== addOnId);
        
        const newHireCost = recalculateHireCost(prev.mainHireItemId, newAddOnIds);

        return {
            ...prev,
            addOnHireItemIds: newAddOnIds,
            hireCost: newHireCost
        };
    });
  };

  const { totalCost, remainingBalance } = useMemo(() => {
    const total = (formData.hireCost || 0) + (formData.deliveryFee || 0) + (formData.overnightFee || 0);
    const remaining = total - (formData.depositPaid || 0);
    return { totalCost: total, remainingBalance: remaining };
  }, [formData.hireCost, formData.deliveryFee, formData.overnightFee, formData.depositPaid]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.mainHireItemId || !formData.bookingDate) {
        alert('Please fill in all required fields.');
        return;
    }
    const localDate = new Date(formData.bookingDate);
    const correctedDate = new Date(localDate.getTime() + (localDate.getTimezoneOffset() * 60000));

    onSave({ ...formData, bookingDate: correctedDate });
  };

  const handleDelete = () => {
    if (booking && window.confirm(`Are you sure you want to delete the booking for "${booking.customerName}"?`)) {
        onDelete(booking.id);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-medium space-y-6">
        <FieldSet title="Booking & Customer Details">
            <div className="sm:col-span-2">
                <label htmlFor="mainHireItemId" className="block text-sm font-bold text-slate-700 mb-1">Hire Item*</label>
                <select id="mainHireItemId" name="mainHireItemId" value={formData.mainHireItemId} onChange={handleChange} className={inputClasses} required>
                    {mainHireOptions.map(castle => (<option key={castle.id} value={castle.id}>{castle.name}</option>))}
                </select>
            </div>
            <div className="sm:col-span-2">
                <label htmlFor="customerName" className="block text-sm font-bold text-slate-700 mb-1">Customer Name*</label>
                <input type="text" id="customerName" name="customerName" value={formData.customerName} onChange={handleChange} className={inputClasses} required/>
            </div>
            <div>
                <label htmlFor="customerEmail" className="block text-sm font-bold text-slate-700 mb-1">Email</label>
                <input type="email" id="customerEmail" name="customerEmail" value={formData.customerEmail} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
                <label htmlFor="customerPhone" className="block text-sm font-bold text-slate-700 mb-1">Phone*</label>
                <input type="tel" id="customerPhone" name="customerPhone" value={formData.customerPhone} onChange={handleChange} className={inputClasses} required/>
            </div>
             <div>
                <label htmlFor="bookingDate" className="block text-sm font-bold text-slate-700 mb-1">Event Date*</label>
                <input type="date" id="bookingDate" name="bookingDate" value={toInputDateValue(formData.bookingDate)} onChange={handleChange} className={`${inputClasses} [color-scheme:light]`} required/>
            </div>
             <div>
                <label htmlFor="eventType" className="block text-sm font-bold text-slate-700 mb-1">Event Type</label>
                <input type="text" id="eventType" name="eventType" value={formData.eventType} onChange={handleChange} className={inputClasses} />
            </div>
        </FieldSet>

        <FieldSet title="Add-on Items">
          {addOnOptions.map(addOn => (
            <div key={addOn.id} className="flex items-center">
              <input
                type="checkbox"
                id={`addon-${addOn.id}`}
                value={addOn.id}
                checked={formData.addOnHireItemIds.includes(addOn.id)}
                onChange={handleAddOnToggle}
                className="h-4 w-4 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"
              />
              <label htmlFor={`addon-${addOn.id}`} className="ml-3 text-sm text-slate-800">
                {addOn.name} (from £{addOn.pricePerHour})
              </label>
            </div>
          ))}
          {addOnOptions.length === 0 && <p className="text-sm text-slate-500 sm:col-span-2">No add-on items available.</p>}
        </FieldSet>

        <FieldSet title="Hire Details & Timings">
            <div>
                <label htmlFor="deliveryTime" className="block text-sm font-bold text-slate-700 mb-1">Delivery Time Slot</label>
                <input type="text" id="deliveryTime" name="deliveryTime" value={formData.deliveryTime} onChange={handleChange} className={inputClasses} placeholder="e.g., 09:00-11:00" />
            </div>
            <div>
                <label htmlFor="collectionTime" className="block text-sm font-bold text-slate-700 mb-1">Collection Time Slot</label>
                <input type="text" id="collectionTime" name="collectionTime" value={formData.collectionTime} onChange={handleChange} className={inputClasses} placeholder="e.g., 17:00-19:00" />
            </div>
             <div className="sm:col-span-2 flex items-center justify-center bg-white border border-slate-300 rounded-md p-2">
                <label htmlFor="overnightHire" className="flex items-center gap-3 cursor-pointer">
                    <input id="overnightHire" name="overnightHire" type="checkbox" checked={formData.overnightHire} onChange={handleChange} className="h-5 w-5 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                    <span className="font-semibold text-slate-700">Overnight Hire?</span>
                </label>
            </div>
        </FieldSet>

        <FieldSet title="Setup & Logistics">
            <div className="sm:col-span-2">
                <label htmlFor="deliveryAddress" className="block text-sm font-bold text-slate-700 mb-1">Delivery Address*</label>
                <textarea id="deliveryAddress" name="deliveryAddress" rows={3} value={formData.deliveryAddress} onChange={handleChange} className={inputClasses} required />
            </div>
            <div>
                <label htmlFor="setupSurface" className="block text-sm font-bold text-slate-700 mb-1">Setup Surface</label>
                <input type="text" id="setupSurface" name="setupSurface" value={formData.setupSurface} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
                <label htmlFor="powerDistance" className="block text-sm font-bold text-slate-700 mb-1">Power Distance</label>
                <input type="text" id="powerDistance" name="powerDistance" value={formData.powerDistance} onChange={handleChange} className={inputClasses} />
            </div>
            <div className="sm:col-span-2">
                 <label htmlFor="accessDetails" className="block text-sm font-bold text-slate-700 mb-1">Delivery Access Details</label>
                <input type="text" id="accessDetails" name="accessDetails" value={formData.accessDetails} onChange={handleChange} className={inputClasses} />
            </div>
            <div className="flex items-center justify-center bg-white border border-slate-300 rounded-md p-2">
                <label htmlFor="hasSteps" className="flex items-center gap-3 cursor-pointer">
                    <input id="hasSteps" name="hasSteps" type="checkbox" checked={formData.hasSteps} onChange={handleChange} className="h-5 w-5 rounded border-gray-300 text-brand-pink focus:ring-brand-pink"/>
                    <span className="font-semibold text-slate-700">Steps to navigate?</span>
                </label>
            </div>
        </FieldSet>

        <FieldSet title="Financials">
            <div>
                <label htmlFor="hireCost" className="block text-sm font-bold text-slate-700 mb-1">Hire Cost (£)</label>
                <input type="number" id="hireCost" name="hireCost" min="0" step="0.01" value={formData.hireCost} onChange={handleChange} className={inputClasses} />
            </div>
             <div>
                <label htmlFor="deliveryFee" className="block text-sm font-bold text-slate-700 mb-1">Delivery Fee (£)</label>
                <input type="number" id="deliveryFee" name="deliveryFee" min="0" step="0.01" value={formData.deliveryFee} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
                <label htmlFor="overnightFee" className="block text-sm font-bold text-slate-700 mb-1">Overnight Fee (£)</label>
                <input type="number" id="overnightFee" name="overnightFee" min="0" step="0.01" value={formData.overnightFee} onChange={handleChange} className={inputClasses} />
            </div>
             <div>
                <label htmlFor="depositPaid" className="block text-sm font-bold text-slate-700 mb-1">Deposit / Amount Paid (£)</label>
                <input type="number" id="depositPaid" name="depositPaid" min="0" step="0.01" value={formData.depositPaid} onChange={handleChange} className={inputClasses} />
            </div>
             <div className="sm:col-span-2 p-4 bg-white border-2 border-brand-dark-blue rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-center sm:text-left">
                    <p className="text-sm font-bold text-slate-600 uppercase">Total Cost</p>
                    <p className="text-3xl font-display font-bold text-brand-dark-blue">£{totalCost.toFixed(2)}</p>
                </div>
                <div className="text-center sm:text-left">
                    <p className="text-sm font-bold text-slate-600 uppercase">Remaining Balance</p>
                    <p className={`text-3xl font-display font-bold ${remainingBalance > 0 ? 'text-red-500' : 'text-brand-green'}`}>£{remainingBalance.toFixed(2)}</p>
                </div>
            </div>
             <div>
                <label htmlFor="paymentStatus" className="block text-sm font-bold text-slate-700 mb-1">Payment Status</label>
                <select id="paymentStatus" name="paymentStatus" value={formData.paymentStatus} onChange={handleChange} className={inputClasses}>
                    {PAYMENT_STATUS_OPTIONS.map(status => (<option key={status} value={status}>{status}</option>))}
                </select>
            </div>
        </FieldSet>

        <FieldSet title="Admin">
             <div className="sm:col-span-2">
                <label htmlFor="internalNotes" className="block text-sm font-bold text-slate-700 mb-1">Internal Notes</label>
                <textarea id="internalNotes" name="internalNotes" rows={3} value={formData.internalNotes} onChange={handleChange} className={inputClasses} placeholder="Add any private notes for this booking..." />
            </div>
            <div>
                <label htmlFor="bookingStatus" className="block text-sm font-bold text-slate-700 mb-1">Booking Status</label>
                <select id="bookingStatus" name="bookingStatus" value={formData.bookingStatus} onChange={handleChange} className={inputClasses}>
                    {BOOKING_STATUS_OPTIONS.map(status => (<option key={status} value={status}>{status}</option>))}
                </select>
            </div>
        </FieldSet>
      </div>
      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
        {booking ? (
          <button type="button" onClick={handleDelete} className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 font-semibold text-red-600 bg-red-100 rounded-full hover:bg-red-200 transition-colors">
            <Icon path={ICONS.delete} className="w-5 h-5"/>
            <span>Delete Booking</span>
          </button>
        ) : <div />}
        <button type="submit" className="w-full sm:w-auto px-8 py-3 font-semibold text-white bg-brand-pink rounded-full shadow-lg hover:bg-opacity-90 transform hover:-translate-y-0.5 transition duration-300">
          {booking ? 'Save Changes' : 'Create Booking'}
        </button>
      </div>
    </form>
  );
};