import React, { useState } from 'react';
import { Search, Plane, Hotel, Utensils, Car, Film, Sparkles, X } from 'lucide-react';
import './BookingForms.css';

interface FormField {
    name: string;
    label: string;
    type: 'text' | 'date' | 'time' | 'number' | 'select';
    placeholder?: string;
    options?: { value: string; label: string }[];
    required?: boolean;
    defaultValue?: string | number;
}

interface BookingFormWrapperProps {
    bookingType: 'flight' | 'hotel' | 'restaurant' | 'cab' | 'movie' | 'spa';
    schema: FormField[];
    prefilled: Record<string, any>;
    onSubmit: (bookingType: string, details: Record<string, any>) => void;
    onCancel: () => void;
}

const BOOKING_ICONS: Record<string, React.ReactNode> = {
    flight: <Plane className="w-5 h-5" />,
    hotel: <Hotel className="w-5 h-5" />,
    restaurant: <Utensils className="w-5 h-5" />,
    cab: <Car className="w-5 h-5" />,
    movie: <Film className="w-5 h-5" />,
    spa: <Sparkles className="w-5 h-5" />
};

const BOOKING_COLORS: Record<string, string> = {
    flight: 'from-blue-500 to-cyan-500',
    hotel: 'from-purple-500 to-violet-500',
    restaurant: 'from-orange-500 to-red-500',
    cab: 'from-yellow-500 to-amber-500',
    movie: 'from-pink-500 to-rose-500',
    spa: 'from-teal-500 to-emerald-500'
};

export const BookingFormWrapper: React.FC<BookingFormWrapperProps> = ({
    bookingType,
    schema,
    prefilled,
    onSubmit,
    onCancel
}) => {
    const [formData, setFormData] = useState<Record<string, any>>(() => {
        const initial: Record<string, any> = {};
        schema.forEach(field => {
            initial[field.name] = prefilled[field.name] ?? field.defaultValue ?? '';
        });
        return initial;
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (name: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onSubmit(bookingType, formData);
        setIsSubmitting(false);
    };

    const renderField = (field: FormField) => {
        const value = formData[field.name];

        const baseInputClass = "booking-form-input";

        switch (field.type) {
            case 'select':
                return (
                    <select
                        value={value}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className={baseInputClass}
                        required={field.required}
                    >
                        {field.options?.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                );
            case 'number':
                return (
                    <input
                        type="number"
                        value={value}
                        onChange={(e) => handleChange(field.name, parseInt(e.target.value) || 0)}
                        className={baseInputClass}
                        min={1}
                        required={field.required}
                    />
                );
            case 'date':
                return (
                    <input
                        type="date"
                        value={value}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className={baseInputClass}
                        required={field.required}
                    />
                );
            case 'time':
                return (
                    <input
                        type="time"
                        value={value}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className={baseInputClass}
                        required={field.required}
                    />
                );
            default:
                return (
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        placeholder={field.placeholder}
                        className={baseInputClass}
                        required={field.required}
                    />
                );
        }
    };

    return (
        <div className="booking-form-container">
            <div className="booking-form-header">
                <div className={`booking-form-icon bg-gradient-to-br ${BOOKING_COLORS[bookingType]}`}>
                    {BOOKING_ICONS[bookingType]}
                </div>
                <div className="booking-form-title">
                    <h3>{bookingType.charAt(0).toUpperCase() + bookingType.slice(1)} Booking</h3>
                    <span>Fill in the details below</span>
                </div>
                <button className="booking-form-close" onClick={onCancel}>
                    <X className="w-4 h-4" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="booking-form-fields">
                {schema.map(field => (
                    <div key={field.name} className="booking-form-field">
                        <label>{field.label} {field.required && <span className="required">*</span>}</label>
                        {renderField(field)}
                    </div>
                ))}

                <div className="booking-form-actions">
                    <button type="button" className="btn-cancel" onClick={onCancel}>
                        Cancel
                    </button>
                    <button type="submit" className="btn-search" disabled={isSubmitting}>
                        <Search className="w-4 h-4" />
                        {isSubmitting ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default BookingFormWrapper;
