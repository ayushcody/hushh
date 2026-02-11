import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiUrl } from '../config/api';

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface Order {
    id: string;
    items: OrderItem[];
    total: number;
    status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
    paymentMethod: string;
    createdAt: Date;
    stripePaymentId?: string;
    userId?: string;
}

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
    address?: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
    };
    createdAt: Date;
}

interface UserContextType {
    user: UserProfile | null;
    orders: Order[];
    setUser: (user: UserProfile) => void;
    updateUser: (updates: Partial<UserProfile>) => void;
    addOrder: (order: Order) => void;
    getOrderById: (id: string) => Order | undefined;
    getTotalSpent: () => number;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Default demo user
const defaultUser: UserProfile = {
    id: 'user-001',
    name: 'Nav Sharma',
    email: 'nav@hushh.ai',
    avatar: '',
    phone: '+91 98765 43210',
    address: {
        line1: '123 MG Road',
        line2: 'Koramangala',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001',
        country: 'India'
    },
    createdAt: new Date('2024-01-15')
};

// Demo order history
const demoOrders: Order[] = [
    {
        id: 'ORD-M5FK2HP',
        items: [
            { productId: 'iphone-15-pro', name: 'Apple iPhone 15 Pro', price: 134900, quantity: 1, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400' }
        ],
        total: 134900,
        status: 'delivered',
        paymentMethod: 'Stripe',
        createdAt: new Date('2025-12-20'),
        stripePaymentId: 'pi_3abc123'
    },
    {
        id: 'ORD-K7GH3JL',
        items: [
            { productId: 'airpods-pro', name: 'Apple AirPods Pro 2', price: 24900, quantity: 1, image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400' },
            { productId: 'magsafe-charger', name: 'MagSafe Charger', price: 4500, quantity: 2, image: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400' }
        ],
        total: 33900,
        status: 'shipped',
        paymentMethod: 'Stripe',
        createdAt: new Date('2026-01-05'),
        stripePaymentId: 'pi_4def456'
    },
    {
        id: 'ORD-P9MN4QR',
        items: [
            { productId: 'macbook-air', name: 'MacBook Air M3', price: 114900, quantity: 1, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400' }
        ],
        total: 114900,
        status: 'paid',
        paymentMethod: 'Stripe',
        createdAt: new Date('2026-01-18'),
        stripePaymentId: 'pi_5ghi789'
    }
];

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUserState] = useState<UserProfile | null>(() => {
        const saved = localStorage.getItem('hushh_user');
        return saved ? JSON.parse(saved) : defaultUser;
    });

    const [orders, setOrders] = useState<Order[]>(() => {
        const saved = localStorage.getItem('hushh_orders');
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed.map((o: any) => ({ ...o, createdAt: new Date(o.createdAt) }));
        }
        return demoOrders;
    });

    // Fetch orders from backend on mount
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(apiUrl('/api/orders'));
                if (response.ok) {
                    const data = await response.json();
                    if (Array.isArray(data) && data.length > 0) {
                        const parsedOrders = data.map((o: any) => ({
                            ...o,
                            createdAt: new Date(o.createdAt)
                        }));
                        setOrders(parsedOrders);
                    }
                }
            } catch (err) {
                console.error('Failed to fetch orders:', err);
            }
        };
        fetchOrders();
    }, []);

    // Fetch user from backend on mount
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch(apiUrl('/api/user'));
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.createdAt) {
                        setUserState({
                            ...data,
                            createdAt: new Date(data.createdAt)
                        });
                    }
                }
            } catch (err) {
                console.error('Failed to fetch user:', err);
            }
        };
        fetchUser();
    }, []);

    // Persist to localStorage
    useEffect(() => {
        if (user) {
            localStorage.setItem('hushh_user', JSON.stringify(user));
        }
    }, [user]);

    useEffect(() => {
        localStorage.setItem('hushh_orders', JSON.stringify(orders));
    }, [orders]);

    const setUser = (newUser: UserProfile) => {
        setUserState(newUser);
    };

    const updateUser = async (updates: Partial<UserProfile>) => {
        // Optimistic update
        setUserState(prev => prev ? { ...prev, ...updates } : null);

        // Sync to backend
        try {
            await fetch(apiUrl('/api/user'), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
        } catch (err) {
            console.error('Failed to sync user updates:', err);
        }
    };

    const addOrder = (order: Order) => {
        setOrders(prev => [order, ...prev]);
    };

    const getOrderById = (id: string) => {
        return orders.find(o => o.id === id);
    };

    const getTotalSpent = () => {
        return orders
            .filter(o => o.status !== 'cancelled')
            .reduce((sum, o) => sum + o.total, 0);
    };

    return (
        <UserContext.Provider value={{
            user,
            orders,
            setUser,
            updateUser,
            addOrder,
            getOrderById,
            getTotalSpent
        }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within UserProvider');
    }
    return context;
}
