import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplets, ShoppingCart, History, User, LogOut, Package, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import ProductsTab from '@/components/member/ProductsTab';
import OrdersTab from '@/components/member/OrdersTab';
import ProfileTab from '@/components/member/ProfileTab';
import CartTab from '@/components/member/CartTab';

export default function MemberDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    updateCartCount();
  }, [user?.id]);

  const updateCartCount = () => {
    const cartKey = `cart-${user?.id}`;
    const cart = JSON.parse(localStorage.getItem(cartKey) || '[]');
    const count = cart.reduce((total: number, item: any) => total + item.quantity, 0);
    setCartCount(count);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-cyan-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Nafarin Hydro</h1>
                <p className="text-sm text-white/90">Selamat datang, {user?.name}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-white hover:bg-white/20"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Keluar
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-white shadow-md rounded-2xl">
            <TabsTrigger
              value="products"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-primary data-[state=active]:text-white rounded-xl"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="text-sm sm:text-base">Produk</span>
            </TabsTrigger>
            <TabsTrigger
              value="cart"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-primary data-[state=active]:text-white rounded-xl relative"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="text-sm sm:text-base">Keranjang</span>
              {cartCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500">
                  {cartCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-primary data-[state=active]:text-white rounded-xl"
            >
              <History className="w-5 h-5" />
              <span className="text-sm sm:text-base">Pesanan</span>
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-primary data-[state=active]:text-white rounded-xl"
            >
              <User className="w-5 h-5" />
              <span className="text-sm sm:text-base">Profil</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            <ProductsTab onCartUpdate={updateCartCount} />
          </TabsContent>

          <TabsContent value="cart" className="mt-6">
            <CartTab />
          </TabsContent>

          <TabsContent value="orders" className="mt-6">
            <OrdersTab />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <ProfileTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
