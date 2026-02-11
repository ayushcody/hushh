import React from 'react';
import {
    FaInstagram,
    FaTwitter,
    FaSpotify,
    FaAmazon,
    FaMapMarkerAlt,
    FaUniversity,
    FaLinkedin,
    FaMusic,
    FaRunning
} from 'react-icons/fa';
import { SiNetflix, SiNike, SiZomato, SiSamsung, SiFlipkart } from 'react-icons/si';
import { MdMovie, MdRestaurant, MdShoppingCart } from 'react-icons/md';

// Nav's Creator Dashboard Data Models

export interface DataSource {
    id: string;
    name: string;
    icon: React.ReactNode;
    category: 'social' | 'purchase' | 'location' | 'preferences' | 'financial';
    enabled: boolean;
    monthlyValue: number;
    usagePercent: number;
    accessingBrands: string[];
    description: string;
}

export interface BrandRequest {
    id: string;
    brandName: string;
    brandLogo: React.ReactNode;
    brandColor: string;
    dataRequested: string[];
    offerAmount: number;
    status: 'pending' | 'accepted' | 'declined' | 'countered';
    expiresAt: Date;
    message: string;
}

export interface EarningsRecord {
    month: string;
    amount: number;
    breakdown: { source: string; amount: number }[];
}

// Mock Data Sources
export const dataSources: DataSource[] = [
    {
        id: 'instagram',
        name: 'Instagram',
        icon: <FaInstagram className="text-pink-500" />,
        category: 'social',
        enabled: true,
        monthlyValue: 3500,
        usagePercent: 85,
        accessingBrands: ['Nike', 'Zara', 'H&M'],
        description: 'Followers, engagement, content preferences'
    },
    {
        id: 'twitter',
        name: 'Twitter / X',
        icon: <FaTwitter className="text-sky-500" />,
        category: 'social',
        enabled: true,
        monthlyValue: 1200,
        usagePercent: 60,
        accessingBrands: ['Tesla', 'OpenAI'],
        description: 'Tweets, interests, network graph'
    },
    {
        id: 'spotify',
        name: 'Spotify',
        icon: <FaSpotify className="text-green-500" />,
        category: 'preferences',
        enabled: true,
        monthlyValue: 800,
        usagePercent: 45,
        accessingBrands: ['Sony Music'],
        description: 'Music taste, listening habits, playlists'
    },
    {
        id: 'amazon',
        name: 'Amazon Purchase History',
        icon: <FaAmazon className="text-amber-500" />,
        category: 'purchase',
        enabled: true,
        monthlyValue: 2500,
        usagePercent: 70,
        accessingBrands: ['Samsung', 'Flipkart'],
        description: 'Orders, wishlists, browsing history'
    },
    {
        id: 'location',
        name: 'Location Data',
        icon: <FaMapMarkerAlt className="text-red-500" />,
        category: 'location',
        enabled: false,
        monthlyValue: 0,
        usagePercent: 0,
        accessingBrands: [],
        description: 'Places visited, travel patterns'
    },
    {
        id: 'netflix',
        name: 'Netflix',
        icon: <SiNetflix className="text-red-600" />,
        category: 'preferences',
        enabled: true,
        monthlyValue: 600,
        usagePercent: 55,
        accessingBrands: ['Disney+'],
        description: 'Watch history, genre preferences'
    },
    {
        id: 'bank',
        name: 'Bank Transactions',
        icon: <FaUniversity className="text-slate-400" />,
        category: 'financial',
        enabled: false,
        monthlyValue: 0,
        usagePercent: 0,
        accessingBrands: [],
        description: 'Spending patterns, income, investments'
    },
    {
        id: 'linkedin',
        name: 'LinkedIn',
        icon: <FaLinkedin className="text-blue-600" />,
        category: 'social',
        enabled: true,
        monthlyValue: 1800,
        usagePercent: 40,
        accessingBrands: ['Microsoft', 'Google'],
        description: 'Career history, skills, network'
    }
];

// Mock Brand Requests
export const brandRequests: BrandRequest[] = [
    {
        id: 'req-1',
        brandName: 'Nike',
        brandLogo: <SiNike />,
        brandColor: '#F97316',
        dataRequested: ['instagram', 'amazon'],
        offerAmount: 800,
        status: 'pending',
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        message: 'We want to personalize ads based on your fitness interests and purchase history.'
    },
    {
        id: 'req-2',
        brandName: 'Spotify',
        brandLogo: <FaSpotify />,
        brandColor: '#22C55E',
        dataRequested: ['spotify'],
        offerAmount: 400,
        status: 'pending',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        message: 'Help us improve music recommendations for users like you.'
    },
    {
        id: 'req-3',
        brandName: 'Zomato',
        brandLogo: <SiZomato />,
        brandColor: '#EF4444',
        dataRequested: ['location', 'amazon'],
        offerAmount: 600,
        status: 'pending',
        expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        message: 'Personalize restaurant recommendations in your area.'
    },
    {
        id: 'req-4',
        brandName: 'Amazon',
        brandLogo: <FaAmazon />,
        brandColor: '#F59E0B',
        dataRequested: ['amazon', 'netflix'],
        offerAmount: 1200,
        status: 'pending',
        expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        message: 'Improve product recommendations across entertainment and shopping.'
    }
];

// Mock Earnings History
export const earningsHistory: EarningsRecord[] = [
    {
        month: 'Aug 2025',
        amount: 8200,
        breakdown: [
            { source: 'Instagram', amount: 3200 },
            { source: 'Amazon', amount: 2400 },
            { source: 'LinkedIn', amount: 1600 },
            { source: 'Spotify', amount: 600 },
            { source: 'Netflix', amount: 400 }
        ]
    },
    {
        month: 'Sep 2025',
        amount: 9100,
        breakdown: [
            { source: 'Instagram', amount: 3400 },
            { source: 'Amazon', amount: 2500 },
            { source: 'LinkedIn', amount: 1800 },
            { source: 'Twitter', amount: 800 },
            { source: 'Spotify', amount: 600 }
        ]
    },
    {
        month: 'Oct 2025',
        amount: 9800,
        breakdown: [
            { source: 'Instagram', amount: 3500 },
            { source: 'Amazon', amount: 2600 },
            { source: 'LinkedIn', amount: 1900 },
            { source: 'Twitter', amount: 1000 },
            { source: 'Spotify', amount: 800 }
        ]
    },
    {
        month: 'Nov 2025',
        amount: 10200,
        breakdown: [
            { source: 'Instagram', amount: 3600 },
            { source: 'Amazon', amount: 2700 },
            { source: 'LinkedIn', amount: 2000 },
            { source: 'Twitter', amount: 1100 },
            { source: 'Spotify', amount: 800 }
        ]
    },
    {
        month: 'Dec 2025',
        amount: 10450,
        breakdown: [
            { source: 'Instagram', amount: 3500 },
            { source: 'Amazon', amount: 2500 },
            { source: 'LinkedIn', amount: 1800 },
            { source: 'Twitter', amount: 1200 },
            { source: 'Netflix', amount: 650 },
            { source: 'Spotify', amount: 800 }
        ]
    },
    {
        month: 'Jan 2026',
        amount: 10400,
        breakdown: [
            { source: 'Instagram', amount: 3500 },
            { source: 'Amazon', amount: 2500 },
            { source: 'LinkedIn', amount: 1800 },
            { source: 'Twitter', amount: 1200 },
            { source: 'Netflix', amount: 600 },
            { source: 'Spotify', amount: 800 }
        ]
    }
];

// Calculate totals
export function getTotalEarnings(): number {
    return earningsHistory.reduce((sum, record) => sum + record.amount, 0);
}

export function getCurrentMonthEarnings(): number {
    return earningsHistory[earningsHistory.length - 1]?.amount || 0;
}

export function getPreviousMonthEarnings(): number {
    return earningsHistory[earningsHistory.length - 2]?.amount || 0;
}

export function getActiveDataSources(): DataSource[] {
    return dataSources.filter(ds => ds.enabled);
}

export function getPendingRequests(): BrandRequest[] {
    return brandRequests.filter(r => r.status === 'pending');
}
