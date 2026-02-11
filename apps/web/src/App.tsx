import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { CartProvider } from './context/CartContext';
import { DataModeProvider } from './context/DataModeContext';
import { UserProvider } from './context/UserContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

import LandingPage from './pages/landing/LandingPage';
import AgentPage from './pages/agent/AgentPage';
import AuditPage from './pages/audit/AuditPage';
import AboutPage from './pages/about/AboutPage';
import MarketplacePage from './pages/marketplace/MarketplacePage';
import ProductDetailPage from './pages/marketplace/ProductDetailPage';
import CartPage from './pages/cart/CartPage';
import CheckoutPage from './pages/checkout/CheckoutPage';
import CreatorDashboard from './pages/creator/CreatorDashboard';
import TrustScorePage from './pages/trust/TrustScorePage';
import VaultPage from './pages/vault/VaultPage';
import ProfilePage from './pages/profile/ProfilePage';
import FinancePage from './pages/finance/FinancePage';
import ConsentPage from './pages/consent/ConsentPage';

function App() {
    return (
        <UserProvider>
            <ThemeProvider>
                <ToastProvider>
                    <DataModeProvider>
                        <CartProvider>
                            <AppLayout>
                                <Routes>
                                    <Route path="/" element={<LandingPage />} />
                                    <Route path="/agent" element={<AgentPage />} />
                                    <Route path="/marketplace" element={<MarketplacePage />} />
                                    <Route path="/marketplace/:productId" element={<ProductDetailPage />} />
                                    <Route path="/cart" element={<CartPage />} />
                                    <Route path="/checkout" element={<CheckoutPage />} />
                                    <Route path="/creator" element={<CreatorDashboard />} />
                                    <Route path="/finance" element={<FinancePage />} />
                                    <Route path="/trust" element={<TrustScorePage />} />
                                    <Route path="/consent" element={<ConsentPage />} />
                                    <Route path="/vault" element={<VaultPage />} />
                                    <Route path="/profile" element={<ProfilePage />} />
                                    <Route path="/profile/orders" element={<ProfilePage />} />
                                    <Route path="/audit" element={<AuditPage />} />
                                    <Route path="/about" element={<AboutPage />} />
                                </Routes>
                            </AppLayout>
                        </CartProvider>
                    </DataModeProvider>
                </ToastProvider>
            </ThemeProvider>
        </UserProvider>
    );
}

export default App;
