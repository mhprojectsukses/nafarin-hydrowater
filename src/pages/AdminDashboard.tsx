import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Package, Users, History, LogOut, ShoppingBag, UserCog, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import IncomingOrdersTab from '@/components/admin/IncomingOrdersTab';
import CustomersTab from '@/components/admin/CustomersTab';
import PurchaseHistoryTab from '@/components/admin/PurchaseHistoryTab';
import ProductsTab from '@/components/admin/ProductsTab';
import AdminProfileTab from '@/components/admin/AdminProfileTab';
import PaymentSettingsTab from '@/components/admin/PaymentSettingsTab';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-white/90">Nafarin Hydro Water</p>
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
          <TabsList className="grid w-full grid-cols-6 h-auto p-1 bg-white shadow-md rounded-2xl">
            <TabsTrigger
              value="orders"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <Package className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Pesanan</span>
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Produk</span>
            </TabsTrigger>
            <TabsTrigger
              value="customers"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <Users className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Pelanggan</span>
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <History className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Riwayat</span>
            </TabsTrigger>
            <TabsTrigger
              value="payment"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <CreditCard className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Pembayaran</span>
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="flex flex-col sm:flex-row items-center gap-2 py-3 data-[state=active]:bg-slate-800 data-[state=active]:text-white rounded-xl"
            >
              <UserCog className="w-5 h-5" />
              <span className="text-xs sm:text-sm">Profil</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <IncomingOrdersTab />
          </TabsContent>

          <TabsContent value="products" className="mt-6">
            <ProductsTab />
          </TabsContent>

          <TabsContent value="customers" className="mt-6">
            <CustomersTab />
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <PurchaseHistoryTab />
          </TabsContent>

          <TabsContent value="payment" className="mt-6">
            <PaymentSettingsTab />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <AdminProfileTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
