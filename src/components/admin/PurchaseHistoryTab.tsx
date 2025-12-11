import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, Calendar, TrendingUp, DollarSign, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { id } from 'date-fns/locale';

interface Order {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  status: 'pending' | 'accepted' | 'completed' | 'rejected';
  createdAt: string;
}

export default function PurchaseHistoryTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'all' | 'month' | 'completed'>('all');

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    setOrders(
      allOrders.sort((a: Order, b: Order) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    );
  };

  const getFilteredOrders = () => {
    let filtered = orders;

    if (filter === 'month') {
      const now = new Date();
      const monthStart = startOfMonth(now);
      const monthEnd = endOfMonth(now);
      filtered = orders.filter((order) =>
        isWithinInterval(new Date(order.createdAt), {
          start: monthStart,
          end: monthEnd,
        })
      );
    } else if (filter === 'completed') {
      filtered = orders.filter((order) => order.status === 'completed');
    }

    return filtered;
  };

  const filteredOrders = getFilteredOrders();

  const calculateStats = () => {
    const completed = filteredOrders.filter((o) => o.status === 'completed');
    const totalRevenue = completed.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = completed.length;
    const totalItems = completed.reduce((sum, order) => sum + order.quantity, 0);

    return { totalRevenue, totalOrders, totalItems };
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Riwayat Pembelian</h2>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card className="shadow-md border-0 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-800 font-medium">
                    Total Pendapatan
                  </p>
                  <p className="text-2xl font-bold text-green-900">
                    Rp {stats.totalRevenue.toLocaleString('id-ID')}
                  </p>
                </div>
                <DollarSign className="w-10 h-10 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-800 font-medium">
                    Pesanan Selesai
                  </p>
                  <p className="text-3xl font-bold text-blue-900">
                    {stats.totalOrders}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0 bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-800 font-medium">
                    Total Item Terjual
                  </p>
                  <p className="text-3xl font-bold text-purple-900">
                    {stats.totalItems}
                  </p>
                </div>
                <History className="w-10 h-10 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 flex-wrap items-center">
          <Filter className="w-5 h-5 text-gray-500" />
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className="rounded-xl"
          >
            Semua
          </Button>
          <Button
            variant={filter === 'month' ? 'default' : 'outline'}
            onClick={() => setFilter('month')}
            className="rounded-xl"
          >
            Bulan Ini
          </Button>
          <Button
            variant={filter === 'completed' ? 'default' : 'outline'}
            onClick={() => setFilter('completed')}
            className="rounded-xl"
          >
            Selesai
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
              <History className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Tidak Ada Riwayat
            </h3>
            <p className="text-gray-600">
              Belum ada riwayat pembelian dengan filter yang dipilih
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
                  <div className="space-y-3">
                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-sm font-semibold text-gray-900 mb-1">
                        Pelanggan
                      </p>
                      <p className="text-sm font-medium">{order.userName}</p>
                      <p className="text-sm text-gray-600">{order.userPhone}</p>
                    </div>

                    {/* Order Details */}
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-blue-50 rounded-xl p-3">
                        <p className="text-xs text-blue-800 mb-1">Jumlah</p>
                        <p className="text-lg font-bold text-blue-900">
                          {order.quantity}x
                        </p>
                      </div>
                      <div className="bg-purple-50 rounded-xl p-3">
                        <p className="text-xs text-purple-800 mb-1">Harga</p>
                        <p className="text-sm font-bold text-purple-900">
                          Rp {(order.price / 1000).toFixed(0)}k
                        </p>
                      </div>
                      <div className="bg-green-50 rounded-xl p-3">
                        <p className="text-xs text-green-800 mb-1">Total</p>
                        <p className="text-sm font-bold text-green-900">
                          Rp {(order.total / 1000).toFixed(0)}k
                        </p>
                      </div>
                    </div>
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
