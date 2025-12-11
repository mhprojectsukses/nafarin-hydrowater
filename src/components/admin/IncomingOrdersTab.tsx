import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, CheckCircle, XCircle, Calendar, Phone, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { playNewOrderSound, playCompletedOrderSound } from '@/lib/notificationSounds';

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

export default function IncomingOrdersTab() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted'>('pending');
  const previousOrderCountRef = useRef<number>(0);
  const isFirstLoadRef = useRef<boolean>(true);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const sortedOrders = allOrders.sort((a: Order, b: Order) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // Check for new orders and play sound
    const pendingOrders = sortedOrders.filter((o: Order) => o.status === 'pending');
    if (!isFirstLoadRef.current && pendingOrders.length > previousOrderCountRef.current) {
      playNewOrderSound();
    }
    previousOrderCountRef.current = pendingOrders.length;
    isFirstLoadRef.current = false;
    
    setOrders(sortedOrders);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updatedOrders = allOrders.map((order: Order) =>
      order.id === orderId ? { ...order, status } : order
    );
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    loadOrders();

    const statusText = {
      accepted: 'diterima',
      completed: 'diselesaikan',
      rejected: 'ditolak',
    };

    // Play completed sound when order is marked as completed
    if (status === 'completed') {
      playCompletedOrderSound();
    }

    toast({
      title: 'Status diperbarui',
      description: `Pesanan telah ${statusText[status as keyof typeof statusText]}`,
    });
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const acceptedCount = orders.filter((o) => o.status === 'accepted').length;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Pesanan Masuk</h2>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card className="shadow-md border-0 bg-gradient-to-br from-yellow-50 to-yellow-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-800 font-medium">Menunggu</p>
                  <p className="text-3xl font-bold text-yellow-900">{pendingCount}</p>
                </div>
                <Clock className="w-10 h-10 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-800 font-medium">Diproses</p>
                  <p className="text-3xl font-bold text-blue-900">{acceptedCount}</p>
                </div>
                <Package className="w-10 h-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-800 font-medium">Total Pesanan</p>
                  <p className="text-3xl font-bold text-green-900">{orders.length}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filter === 'pending' ? 'default' : 'outline'}
            onClick={() => setFilter('pending')}
            className="rounded-xl"
          >
            Menunggu ({pendingCount})
          </Button>
          <Button
            variant={filter === 'accepted' ? 'default' : 'outline'}
            onClick={() => setFilter('accepted')}
            className="rounded-xl"
          >
            Diproses ({acceptedCount})
          </Button>
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className="rounded-xl"
          >
            Semua ({orders.length})
          </Button>
        </div>
      </motion.div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="bg-white rounded-2xl p-12 shadow-lg max-w-md mx-auto">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Tidak Ada Pesanan
            </h3>
            <p className="text-gray-600">
              Belum ada pesanan dengan filter yang dipilih
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, index) => (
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
                      <CardTitle className="text-lg mb-2">
                        {order.productName}
                      </CardTitle>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(order.createdAt), 'dd MMMM yyyy, HH:mm', {
                            locale: id,
                          })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Package className="w-4 h-4" />
                          Order ID: {order.id.slice(-8)}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        order.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                          : order.status === 'accepted'
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : order.status === 'completed'
                          ? 'bg-green-100 text-green-800 border-green-200'
                          : 'bg-red-100 text-red-800 border-red-200'
                      }
                    >
                      {order.status === 'pending'
                        ? 'Menunggu'
                        : order.status === 'accepted'
                        ? 'Diterima'
                        : order.status === 'completed'
                        ? 'Selesai'
                        : 'Ditolak'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                      <p className="text-sm font-semibold text-gray-900">
                        Informasi Pelanggan
                      </p>
                      <div className="space-y-1 text-sm">
                        <p className="font-medium">{order.userName}</p>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-4 h-4" />
                          {order.userPhone}
                        </div>
                        <div className="flex items-start gap-2 text-gray-600">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span>{order.userAddress}</span>
                        </div>
                      </div>
                    </div>

                    {/* Order Details */}
                    <div className="space-y-2">
                      <div className="flex justify-between py-2 border-t">
                        <span className="text-sm text-gray-600">Jumlah</span>
                        <span className="font-semibold">{order.quantity}x</span>
                      </div>
                      <div className="flex justify-between py-2 border-t">
                        <span className="text-sm text-gray-600">Harga Satuan</span>
                        <span className="font-semibold">
                          Rp {order.price.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 border-t">
                        <span className="text-sm font-semibold text-gray-900">
                          Total
                        </span>
                        <span className="text-lg font-bold text-primary">
                          Rp {order.total.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {order.status === 'pending' && (
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => updateOrderStatus(order.id, 'accepted')}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Terima
                        </Button>
                        <Button
                          onClick={() => updateOrderStatus(order.id, 'rejected')}
                          variant="destructive"
                          className="flex-1 rounded-xl"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Tolak
                        </Button>
                      </div>
                    )}

                    {order.status === 'accepted' && (
                      <Button
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="w-full bg-green-600 hover:bg-green-700 rounded-xl"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Tandai Selesai
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
