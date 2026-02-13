// Main Components Barrel Export
export { AppLayout } from './AppLayout';
export { ErrorBoundary, ErrorFallback } from './ErrorBoundary';
export { PaymentConfirmationModal } from './PaymentConfirmationModal';
export { AgentHandoffMessage } from './AgentCommunication';

// Re-export UI components
export * from './ui';

// Chat components
export { ProductSearchCard, type Product } from './chat/ProductSearchCard';
export { CartPreviewCard, type CartItem } from './chat/CartPreviewCard';
