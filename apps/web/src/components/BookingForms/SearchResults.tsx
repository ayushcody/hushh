import React from 'react';
import { ExternalLink, Star } from 'lucide-react';
import './BookingForms.css';

export interface BookingResult {
    id: string;
    name: string;
    provider: string;
    price: number;
    currency: string;
    rating?: number;
    image?: string;
    bookingUrl: string;
    details: Record<string, string>;
}

interface SearchResultsProps {
    bookingType: string;
    results: BookingResult[];
    onSelect?: (result: BookingResult) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
    bookingType,
    results,
    onSelect
}) => {
    const handleClick = (result: BookingResult) => {
        if (onSelect) {
            onSelect(result);
        } else {
            window.open(result.bookingUrl, '_blank');
        }
    };

    return (
        <div className="search-results-container">
            <div className="search-results-header">
                <h3>🔍 {results.length} {bookingType} options found</h3>
            </div>
            <div className="search-results-list">
                {results.map(result => (
                    <div
                        key={result.id}
                        className="search-result-card"
                        onClick={() => handleClick(result)}
                    >
                        <img
                            src={result.image || `https://placehold.co/80x60?text=${result.provider}`}
                            alt={result.name}
                            className="result-image"
                        />
                        <div className="result-info">
                            <span className="result-name">{result.name}</span>
                            <span className="result-details">
                                {Object.entries(result.details).map(([k, v]) => `${k}: ${v}`).join(' • ')}
                            </span>
                        </div>
                        <div className="result-meta">
                            <span className="result-price">
                                ${result.price}
                            </span>
                            {result.rating && (
                                <span className="result-rating">
                                    <Star className="w-3 h-3 inline" /> {result.rating}
                                </span>
                            )}
                        </div>
                        <ExternalLink className="w-4 h-4 text-text-secondary" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SearchResults;
