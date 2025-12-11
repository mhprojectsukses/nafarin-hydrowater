import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, Wallet, QrCode, MapPin, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: 'ewallet' | 'qris' | 'cod';
  enabled: boolean;
  accountNumber?: string;
  accountName?: string;
  qrisImage?: string;
  icon?: string;
}

export default function CartTab() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<string>('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPaymentDetailOpen, setIsPaymentDetailOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    loadCart();
    loadPaymentMethods();
  }, []);

  const loadCart = () => {
    const stored = localStorage.getItem(`cart-${user?.id}`);
    if (stored) {
      setCartItems(JSON.parse(stored));
    }
  };

  const loadPaymentMethods = () => {
    const stored = localStorage.getItem('paymentMethods');
    if (stored) {
      const methods = JSON.parse(stored);
      setPaymentMethods(methods.filter((m: PaymentMethod) => m.enabled));
      // Set default payment method
      const enabledMethods = methods.filter((m: PaymentMethod) => m.enabled);
      if (enabledMethods.length > 0) {
        setSelectedPayment(enabledMethods[0].id);
      }
    }
  };

  const updateQuantity = (itemId: string, change: number) => {
    const updated = cartItems.map((item) => {
      if (item.id === itemId) {
        const newQuantity = item.quantity + change;
        if (newQuantity <= 0) return null;
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(Boolean) as CartItem[];

    setCartItems(updated);
    localStorage.setItem(`cart-${user?.id}`, JSON.stringify(updated));
  };

  const removeItem = (itemId: string) => {
    const updated = cartItems.filter((item) => item.id !== itemId);
    setCartItems(updated);
    localStorage.setItem(`cart-${user?.id}`, JSON.stringify(updated));
    toast({
      title: 'Item dihapus',
      description: 'Item telah dihapus dari keranjang',
    });
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast({
        title: 'Keranjang kosong',
        description: 'Tambahkan produk ke keranjang terlebih dahulu',
        variant: 'destructive',
      });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleConfirmPayment = () => {
    const selectedMethod = paymentMethods.find((m) => m.id === selectedPayment);
    
    if (!selectedMethod) {
      toast({
        title: 'Pilih metode pembayaran',
        description: 'Silakan pilih metode pembayaran terlebih dahulu',
        variant: 'destructive',
      });
      return;
    }

    // If e-wallet or QRIS, show payment details
    if (selectedMethod.type === 'ewallet' || selectedMethod.type === 'qris') {
      setIsPaymentDetailOpen(true);
      return;
    }

    // For COD, process order directly
    processOrder();
  };

  const processOrder = () => {
    const selectedMethod = paymentMethods.find((m) => m.id === selectedPayment);
    
    // Create orders from cart items
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    cartItems.forEach((item) => {
      const newOrder = {
        id: `order-${Date.now()}-${item.productId}`,
        userId: user?.id,
        userName: user?.name,
        userPhone: user?.phone,
        userAddress: user?.address,
        productId: item.productId,
        productName: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
        status: 'pending',
        paymentMethod: selectedMethod?.name,
        paymentStatus: selectedMethod?.type === 'cod' ? 'pending' : 'paid',
        createdAt: new Date().toISOString(),
      };
      orders.push(newOrder);
    });

    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    setCartItems([]);
    localStorage.removeItem(`cart-${user?.id}`);

    setOrderSuccess(true);
    setIsPaymentDetailOpen(false);
    
    setTimeout(() => {
      setOrderSuccess(false);
      setIsCheckoutOpen(false);
    }, 2000);

    toast({
      title: 'Pesanan berhasil!',
      description: 'Pesanan Anda sedang diproses',
    });
  };

  const selectedMethod = paymentMethods.find((m) => m.id === selectedPayment);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Keranjang Belanja</h2>
        <p className="text-gray-600">
          {cartItems.length > 0
            ? `${getTotalItems()} item dalam keranjang`
            : 'Keranjang Anda kosong'}
        </p>
      </motion.div>

      {cartItems.length === 0 ? (
        <Card className="p-12 text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Keranjang Kosong</h3>
          <p className="text-gray-500">Mulai belanja dan tambahkan produk ke keranjang</p>
        </Card>
      ) : (
        <>
          {/* Cart Items */}
          <div className="space-y-4">
            <AnimatePresence>
              {cartItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-lg flex items-center justify-center">
                            <ShoppingCart className="w-8 h-8 text-primary/30" />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                          <p className="text-primary font-bold">
                            Rp {item.price.toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="h-8 w-8"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="h-8 w-8"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">
                            Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 mt-1"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Hapus
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <Card className="bg-gradient-to-br from-primary/5 to-cyan-50 border-primary/20">
            <CardHeader>
              <CardTitle>Ringkasan Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({getTotalItems()} item)</span>
                <span>Rp {getTotalPrice().toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Ongkos Kirim</span>
                <span className="text-green-600">Gratis</span>
              </div>
              <div className="border-t pt-4 flex justify-between">
                <span className="text-lg font-bold">Total</span>
                <span className="text-xl font-bold text-primary">
                  Rp {getTotalPrice().toLocaleString('id-ID')}
                </span>
              </div>
              <Button onClick={handleCheckout} className="w-full h-12 text-lg">
                <CreditCard className="w-5 h-5 mr-2" />
                Checkout
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pilih Metode Pembayaran</DialogTitle>
            <DialogDescription>
              Total: Rp {getTotalPrice().toLocaleString('id-ID')}
            </DialogDescription>
          </DialogHeader>

          {orderSuccess ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-8 text-center"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h3>
              <p className="text-gray-600">Pesanan Anda sedang diproses</p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {paymentMethods.length === 0 ? (
                <p className="text-center text-gray-500 py-4">
                  Tidak ada metode pembayaran yang tersedia
                </p>
              ) : (
                <RadioGroup value={selectedPayment} onValueChange={setSelectedPayment}>
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`flex items-center space-x-3 border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedPayment === method.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedPayment(method.id)}
                    >
                      <RadioGroupItem value={method.id} id={method.id} />
                      <Label htmlFor={method.id} className="flex items-center gap-3 cursor-pointer flex-1">
                        <span className="text-2xl">{method.icon}</span>
                        <div>
                          <p className="font-semibold">{method.name}</p>
                          {method.type === 'ewallet' && method.accountNumber && (
                            <p className="text-sm text-gray-500">{method.accountNumber}</p>
                          )}
                          {method.type === 'cod' && (
                            <p className="text-sm text-gray-500">Bayar saat barang diterima</p>
                          )}
                        </div>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              <div className="border-t pt-4">
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold mb-2">Alamat Pengiriman:</h4>
                  <p className="text-gray-600">{user?.name}</p>
                  <p className="text-gray-600">{user?.phone}</p>
                  <p className="text-gray-600">{user?.address}</p>
                </div>
                <Button
                  onClick={handleConfirmPayment}
                  className="w-full h-12"
                  disabled={!selectedPayment}
                >
                  Konfirmasi Pembayaran
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Detail Dialog */}
      <Dialog open={isPaymentDetailOpen} onOpenChange={setIsPaymentDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detail Pembayaran</DialogTitle>
            <DialogDescription>
              Silakan lakukan pembayaran sesuai instruksi berikut
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {selectedMethod?.type === 'ewallet' && (
              <div className="text-center space-y-4">
                <div className="bg-gray-50 rounded-lg p-6">
                  <span className="text-4xl mb-4 block">{selectedMethod.icon}</span>
                  <h3 className="font-bold text-lg">{selectedMethod.name}</h3>
                  <p className="text-2xl font-bold text-primary mt-2">
                    {selectedMethod.accountNumber}
                  </p>
                  <p className="text-gray-600">a.n. {selectedMethod.accountName}</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800 text-sm">
                    Transfer sebesar <strong>Rp {getTotalPrice().toLocaleString('id-ID')}</strong> ke nomor di atas
                  </p>
                </div>
              </div>
            )}

            {selectedMethod?.type === 'qris' && selectedMethod.qrisImage && (
              <div className="text-center space-y-4">
                <img
                  src={selectedMethod.qrisImage}
                  alt="QRIS"
                  className="w-full max-w-xs mx-auto rounded-lg border"
                />
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800 text-sm">
                    Scan QRIS di atas dan bayar sebesar <strong>Rp {getTotalPrice().toLocaleString('id-ID')}</strong>
                  </p>
                </div>
              </div>
            )}

            <Button onClick={processOrder} className="w-full h-12">
              <Check className="w-5 h-5 mr-2" />
              Saya Sudah Bayar
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsPaymentDetailOpen(false)}
              className="w-full"
            >
              Batal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
