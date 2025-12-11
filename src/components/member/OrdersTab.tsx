import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Order {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  status: 'pending' | 'accepted' | 'completed' | 'rejected';
  createdAt: string;
}

export default function OrdersTab() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadOrders();
    
    // Listen for storage changes to update orders in real-time
    const handleStorageChange = () => {
      loadOrders();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also poll for changes every 2 seconds
    const interval = setInterval(loadOrders, 2000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  const loadOrders = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = allOrders
      .filter((order: Order) => order.userId === user?.id)
      .sort((a: Order, b: Order) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    setOrders(userOrders);
  };

  const getStatusConfig = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Menunggu',
          icon: Clock,
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        };
      case 'accepted':
        return {
          label: 'Diterima',
          icon: Package,
          color: 'bg-blue-100 text-blue-800 border-blue-200',
        };
      case 'completed':
        return {
          label: 'Selesai',
          icon: CheckCircle,
          color: 'bg-green-100 text-green-800 border-green-200',
        };
      case 'rejected':
        return {
          label: 'Ditolak',
          icon: XCircle,
          color: 'bg-red-100 text-red-800 border-red-200',
        };
    }
  };

  if (orders.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="bg-white rounded-2xl p-12 shadow-lg max-w-md mx-auto">
          <div className="bg-secondary/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Belum Ada Pesanan
          </h3>
          <p className="text-gray-600">
            Anda belum memiliki riwayat pesanan. Mulai pesan produk sekarang!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Riwayat Pesanan</h2>
        <p className="text-gray-600">Total {orders.length} pesanan</p>
      </motion.div>

      <div className="space-y-4">
        {orders.map((order, index) => {
          const statusConfig = getStatusConfig(order.status);
          const StatusIcon = statusConfig.icon;

          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <Card className="shadow-lg hover:shadow-xl transition-all border-0">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">
                        {order.productName}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(order.createdAt), 'dd MMMM yyyy, HH:mm', {
                          locale: id,
                        })}
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`${statusConfig.color} border flex items-center gap-1`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {statusConfig.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-t">
                      <span className="text-sm text-gray-600">Jumlah</span>
                      <span className="font-semibold">{order.quantity}x</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-t">
                      <span className="text-sm text-gray-600">Harga Satuan</span>
                      <span className="font-semibold">
                        Rp {order.price.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-t">
                      <span className="text-sm font-semibold text-gray-900">
                        Total
                      </span>
                      <span className="text-lg font-bold text-primary">
                        Rp {order.total.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="pt-2 border-t">
                      <p className="text-sm text-gray-600 mb-1">Alamat Pengiriman:</p>
                      <p className="text-sm font-medium">{order.userAddress}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
