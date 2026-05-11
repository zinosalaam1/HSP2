import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from '@/app/components/ui/sonner';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Navbar } from '@/app/components/Navbar';
import { Footer } from '@/app/components/Footer';
import { HomePage } from '@/app/components/HomePage';
import { ShopPage } from '@/app/components/ShopPage';
import { ProductDetailPage } from '@/app/components/ProductDetailPage';
import { CartPage } from '@/app/components/CartPage';
import { CheckoutPage } from '@/app/components/CheckoutPage';
import { AccountPage } from '@/app/components/AccountPage';
import { AdminDashboard } from '@/app/components/AdminDashboard';
import { ServicesPage } from '@/app/components/ServicesPage';
import { AboutPage } from '@/app/components/AboutPage';
import { LoginPage } from '@/app/components/LoginPage';
import { RegisterPage } from '@/app/components/RegisterPage';

// ── Guards ──────────────────────────────────────────────────
function RequireAuth({ children }: { children: JSX.Element }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function RequireAdmin({ children }: { children: JSX.Element }) {
  const { isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!isAdmin) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
      <div className="text-center">
        <p className="font-['Playfair_Display'] text-3xl text-[#1C1C1E] mb-4">HSP</p>
        <div className="w-6 h-6 border-2 border-[#C9A45C] border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    </div>
  );
}

// ── Layout shell ─────────────────────────────────────────────
function Shell({ children, hideFooter = false }: { children: React.ReactNode; hideFooter?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hideShell = ['/login', '/register'].includes(location.pathname);

  if (hideShell) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col">
      <Navbar
        onNavigate={(page) => navigate(page === 'home' ? '/' : `/${page}`)}
        currentPage={location.pathname.replace('/', '') || 'home'}
      />
      <main className="flex-1">{children}</main>
      {!hideFooter && (
        <Footer onNavigate={(page) => navigate(page === 'home' ? '/' : `/${page}`)} />
      )}
      <Toaster position="bottom-right" />
    </div>
  );
}

// ── Page wrappers (inject navigate as onNavigate prop) ────────
function HomePageWrapper() {
  const navigate = useNavigate();
  return (
    <Shell>
      <HomePage
        onNavigate={(p) => navigate(p === 'home' ? '/' : `/${p}`)}
        onProductClick={(product) => navigate(`/product/${product.id}`, { state: { product } })}
      />
    </Shell>
  );
}

function ShopPageWrapper() {
  const navigate = useNavigate();
  return (
    <Shell>
      <ShopPage
        onProductClick={(product) => navigate(`/product/${product.id}`, { state: { product } })}
      />
    </Shell>
  );
}

function ProductDetailWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const product = location.state?.product;

  // If navigated directly via URL with no state, redirect to shop
  if (!product) return <Navigate to="/shop" replace />;

  return (
    <Shell>
      <ProductDetailPage
        product={product}
        onBack={() => navigate('/shop')}
        onProductClick={(p) => navigate(`/product/${p.id}`, { state: { product: p } })}
      />
    </Shell>
  );
}

function CartPageWrapper() {
  const navigate = useNavigate();
  return (
    <Shell>
      <CartPage
        onNavigate={(p) => navigate(`/${p}`)}
        onCheckout={() => navigate('/checkout')}
      />
    </Shell>
  );
}

function CheckoutPageWrapper() {
  const navigate = useNavigate();
  return (
    <Shell hideFooter>
      <CheckoutPage onNavigate={(p) => navigate(p === 'home' ? '/' : `/${p}`)} />
    </Shell>
  );
}

function LoginPageWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();
  const from = (location.state as any)?.from?.pathname || '/';

  return (
    <Shell>
      <LoginPage
        onNavigate={(p) => navigate(p === 'home' ? '/' : `/${p}`)}
        onLoginSuccess={() => navigate(isAdmin ? '/admin' : from, { replace: true })}
      />
    </Shell>
  );
}

function RegisterPageWrapper() {
  const navigate = useNavigate();
  return (
    <Shell>
      <RegisterPage onNavigate={(p) => navigate(p === 'home' ? '/' : `/${p}`)} />
    </Shell>
  );
}

function ServicesWrapper() {
  return <Shell><ServicesPage /></Shell>;
}

function AboutWrapper() {
  return <Shell><AboutPage /></Shell>;
}

function AccountWrapper() {
  return (
    <RequireAuth>
      <Shell><AccountPage /></Shell>
    </RequireAuth>
  );
}

function AdminWrapper() {
  return (
    <RequireAdmin>
      <Shell><AdminDashboard /></Shell>
    </RequireAdmin>
  );
}

// ── Root ─────────────────────────────────────────────────────
function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      <Route path="/"           element={<HomePageWrapper />} />
      <Route path="/shop"       element={<ShopPageWrapper />} />
      <Route path="/product/:id" element={<ProductDetailWrapper />} />
      <Route path="/services"   element={<ServicesWrapper />} />
      <Route path="/about"      element={<AboutWrapper />} />
      <Route path="/cart"       element={<CartPageWrapper />} />
      <Route path="/checkout"   element={<CheckoutPageWrapper />} />
      <Route path="/login"      element={<LoginPageWrapper />} />
      <Route path="/register"   element={<RegisterPageWrapper />} />
      <Route path="/account"    element={<AccountWrapper />} />
      <Route path="/admin"      element={<AdminWrapper />} />
      <Route path="*"           element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
