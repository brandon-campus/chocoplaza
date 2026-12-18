import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import RequireRole from './auth/RequireRole';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import NewPassword from './pages/auth/NewPassword';
import Layout from './components/Layout';
import Home from './pages/Home';
import Category from './pages/Category';
import SearchPage from './pages/SearchPage';
import Business from './pages/Business';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmed from './pages/OrderConfirmed';
import { OrderDetail, OrderList } from './pages/Orders';
import { ChatList, Conversation } from './pages/Chat';
import Jobs from './pages/Jobs';
import Account from './pages/Account';
import DemoRoles from './pages/DemoRoles';
import ProviderRoot from './panels/provider/ProviderRoot';
import ProviderHome from './panels/provider/ProviderHome';
import { ProviderOrderDetail, ProviderOrderList } from './panels/provider/ProviderOrders';
import { ProviderCatalog, ProviderProductEditor } from './panels/provider/ProviderCatalog';
import { ProviderJobs, ProviderStories } from './panels/provider/ProviderContent';
import { ProviderChatList, ProviderConversation } from './panels/provider/ProviderChat';
import {
  ProviderBusiness,
  ProviderMore,
  ProviderPayments,
  ProviderPlan,
  ProviderSettings,
} from './panels/provider/ProviderAccount';
import { CourierDelivery, CourierHistory, CourierHome, CourierOffer, CourierRoot } from './panels/courier/Courier';
import {
  AdminAppearance,
  AdminBusinessDetail,
  AdminBusinesses,
  AdminBuyerDetail,
  AdminCourierDetail,
  AdminStats,
  AdminContent,
  AdminHome,
  AdminOrders,
  AdminPayments,
  AdminRoot,
  AdminUsers,
} from './panels/admin/Admin';

export default function App() {
  return (
    <Routes>
      {/* Comprador */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="buscar" element={<SearchPage />} />
        <Route path="categoria/:slug" element={<Category />} />
        <Route path="negocio/:id" element={<Business />} />
        <Route path="producto/:id" element={<Product />} />
        <Route path="carrito" element={<Cart />} />
        {/* Requieren cuenta de comprador */}
        <Route
          element={
            <RequireRole role="comprador">
              <Outlet />
            </RequireRole>
          }
        >
          <Route path="checkout" element={<Checkout />} />
          <Route path="pedido-confirmado" element={<OrderConfirmed />} />
          <Route path="pedidos" element={<OrderList />} />
          <Route path="pedidos/:id" element={<OrderDetail />} />
          <Route path="chat" element={<ChatList />} />
          <Route path="chat/:id" element={<Conversation />} />
          <Route path="empleos" element={<Jobs />} />
          <Route path="cuenta" element={<Account />} />
        </Route>
      </Route>

      {/* Cuentas */}
      <Route path="ingresar" element={<Login />} />
      <Route path="registro" element={<Register />} />
      <Route path="recuperar" element={<ForgotPassword />} />
      <Route path="nueva-clave" element={<NewPassword />} />

      {/* Negocio (proveedor) */}
      <Route
        path="proveedor"
        element={
          <RequireRole role="negocio">
            <ProviderRoot />
          </RequireRole>
        }
      >
        <Route index element={<ProviderHome />} />
        <Route path="pedidos" element={<ProviderOrderList />} />
        <Route path="pedidos/:id" element={<ProviderOrderDetail />} />
        <Route path="catalogo" element={<ProviderCatalog />} />
        <Route path="catalogo/:id" element={<ProviderProductEditor />} />
        <Route path="negocio" element={<ProviderBusiness />} />
        <Route path="historias" element={<ProviderStories />} />
        <Route path="chat" element={<ProviderChatList />} />
        <Route path="chat/:id" element={<ProviderConversation />} />
        <Route path="empleos" element={<ProviderJobs />} />
        <Route path="pagos" element={<ProviderPayments />} />
        <Route path="plan" element={<ProviderPlan />} />
        <Route path="configuracion" element={<ProviderSettings />} />
        <Route path="mas" element={<ProviderMore />} />
      </Route>

      {/* Domiciliario */}
      <Route
        path="domiciliario"
        element={
          <RequireRole role="domiciliario">
            <CourierRoot />
          </RequireRole>
        }
      >
        <Route index element={<CourierHome />} />
        <Route path="pedido/:id" element={<CourierOffer />} />
        <Route path="entrega" element={<CourierDelivery />} />
        <Route path="historial" element={<CourierHistory />} />
      </Route>

      {/* Administrador */}
      <Route
        path="admin"
        element={
          <RequireRole role="admin">
            <AdminRoot />
          </RequireRole>
        }
      >
        <Route index element={<AdminHome />} />
        <Route path="estadisticas" element={<AdminStats />} />
        <Route path="negocios" element={<AdminBusinesses />} />
        <Route path="negocios/:id" element={<AdminBusinessDetail />} />
        <Route path="domiciliarios/:id" element={<AdminCourierDetail />} />
        <Route path="compradores/:id" element={<AdminBuyerDetail />} />
        <Route path="usuarios" element={<AdminUsers />} />
        <Route path="pedidos" element={<AdminOrders />} />
        <Route path="pagos" element={<AdminPayments />} />
        <Route path="contenido" element={<AdminContent />} />
        <Route path="apariencia" element={<AdminAppearance />} />
      </Route>

      <Route path="demo" element={<DemoRoles />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
