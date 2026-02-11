import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Go up from src/services -> src -> api root -> data
const DATA_FILE = path.join(__dirname, '../../data', 'orders.json');

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

export interface Order {
    id: string;
    userId: string;
    items: OrderItem[];
    total: number;
    status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
    paymentMethod: string;
    createdAt: string; // JSON stores dates as strings
    stripePaymentId?: string;
}

export class OrderService {
    private async readOrders(): Promise<Order[]> {
        try {
            const data = await fs.readFile(DATA_FILE, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            // If file doesn't exist, return empty array
            return [];
        }
    }

    private async writeOrders(orders: Order[]): Promise<void> {
        await fs.writeFile(DATA_FILE, JSON.stringify(orders, null, 2), 'utf-8');
    }

    async getOrdersByUserId(userId: string): Promise<Order[]> {
        const orders = await this.readOrders();
        return orders.filter(order => order.userId === userId);
    }

    async createOrder(order: Order): Promise<Order> {
        const orders = await this.readOrders();
        orders.unshift(order); // Add new order to top
        await this.writeOrders(orders);
        return order;
    }

    async getOrderById(orderId: string): Promise<Order | undefined> {
        const orders = await this.readOrders();
        return orders.find(order => order.id === orderId);
    }
}

export const orderService = new OrderService();
