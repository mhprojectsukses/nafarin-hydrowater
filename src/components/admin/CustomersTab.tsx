import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Phone, MapPin, Package, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  role: string;
}

interface Order {
  userId: string;
  status: string;
}

export default function CustomersTab() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadCustomers();
    loadOrders();
  }, []);

  const loadCustomers = () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    setCustomers(users);
  };

  const loadOrders = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    setOrders(allOrders);
  };

  const getCustomerStats = (customerId: string) => {
    const customerOrders = orders.filter((order) => order.userId === customerId);
    return {
      total: customerOrders.length,
      completed: customerOrders.filter((o) => o.status === 'completed').length,
      pending: customerOrders.filter((o) => o.status === 'pending').length,
    };
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Daftar Pelanggan</h2>

        {/* Stats */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <Card className="shadow-md border-0 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-800 font-medium">
                    Total Pelanggan
                  </p>
                  <p className="text-3xl font-bold text-blue-900">
                    {customers.length}
                  </p>
                </div>
                <Users className="w-10 h-10 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-0 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-800 font-medium">
                    Total Pesanan
                  </p>
                  <p className="text-3xl font-bold text-green-900">
                    {orders.length}
                  </p>
                </div>
                <Package className="w-10 h-10 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Cari pelanggan berdasarkan nama atau nomor telepon..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 text-base"
          />
        </div>
      </motion.div>

      {/* Customers List */}
      {filteredCustomers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="bg-white rounded-2xl p-12 shadow-lg max-w-md mx-auto">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchQuery ? 'Tidak Ditemukan' : 'Belum Ada Pelanggan'}
            </h3>
            <p className="text-gray-600">
              {searchQuery
                ? 'Tidak ada pelanggan yang cocok dengan pencarian'
                : 'Belum ada pelanggan yang terdaftar'}
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredCustomers.map((customer, index) => {
            const stats = getCustomerStats(customer.id);

            return (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
              >
                <Card className="shadow-lg hover:shadow-xl transition-all border-0">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-primary to-cyan-600 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{customer.name}</CardTitle>
                          <p className="text-sm text-gray-500">ID: {customer.id.slice(-8)}</p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Contact Info */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          {customer.phone}
                        </div>
                        <div className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 mt-0.5" />
                          <span className="line-clamp-2">{customer.address}</span>
                        </div>
                      </div>

                      {/* Order Stats */}
                      <div className="pt-3 border-t">
                        <p className="text-sm font-semibold text-gray-900 mb-2">
                          Statistik Pesanan
                        </p>
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Total: {stats.total}
                          </Badge>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Selesai: {stats.completed}
                          </Badge>
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            Pending: {stats.pending}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
