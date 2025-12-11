import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Wallet, QrCode, MapPin, Save, Upload, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';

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

const defaultPaymentMethods: PaymentMethod[] = [
  { id: 'dana', name: 'DANA', type: 'ewallet', enabled: false, accountNumber: '', accountName: '', icon: '💙' },
  { id: 'shopeepay', name: 'ShopeePay', type: 'ewallet', enabled: false, accountNumber: '', accountName: '', icon: '🧡' },
  { id: 'gopay', name: 'GoPay', type: 'ewallet', enabled: false, accountNumber: '', accountName: '', icon: '💚' },
  { id: 'qris', name: 'QRIS', type: 'qris', enabled: false, qrisImage: '', icon: '📱' },
  { id: 'cod', name: 'Bayar di Tempat (COD)', type: 'cod', enabled: true, icon: '🏠' },
];

export default function PaymentSettingsTab() {
  const { toast } = useToast();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [editingMethod, setEditingMethod] = useState<string | null>(null);
  const qrisInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('paymentMethods');
    if (stored) {
      setPaymentMethods(JSON.parse(stored));
    } else {
      setPaymentMethods(defaultPaymentMethods);
      localStorage.setItem('paymentMethods', JSON.stringify(defaultPaymentMethods));
    }
  }, []);

  const handleToggle = (id: string) => {
    const updated = paymentMethods.map((method) =>
      method.id === id ? { ...method, enabled: !method.enabled } : method
    );
    setPaymentMethods(updated);
    localStorage.setItem('paymentMethods', JSON.stringify(updated));
    toast({
      title: 'Metode pembayaran diperbarui',
      description: `${paymentMethods.find((m) => m.id === id)?.name} telah ${updated.find((m) => m.id === id)?.enabled ? 'diaktifkan' : 'dinonaktifkan'}`,
    });
  };

  const handleUpdateMethod = (id: string, data: Partial<PaymentMethod>) => {
    const updated = paymentMethods.map((method) =>
      method.id === id ? { ...method, ...data } : method
    );
    setPaymentMethods(updated);
    localStorage.setItem('paymentMethods', JSON.stringify(updated));
  };

  const handleSaveMethod = (id: string) => {
    toast({
      title: 'Berhasil disimpan',
      description: 'Pengaturan metode pembayaran telah disimpan',
    });
    setEditingMethod(null);
  };

  const handleQrisImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        handleUpdateMethod('qris', { qrisImage: base64String });
        toast({
          title: 'QRIS berhasil diupload',
          description: 'Gambar QRIS telah disimpan',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveQris = () => {
    handleUpdateMethod('qris', { qrisImage: '' });
    if (qrisInputRef.current) {
      qrisInputRef.current.value = '';
    }
    toast({
      title: 'QRIS dihapus',
      description: 'Gambar QRIS telah dihapus',
    });
  };

  const ewalletMethods = paymentMethods.filter((m) => m.type === 'ewallet');
  const qrisMethod = paymentMethods.find((m) => m.type === 'qris');
  const codMethod = paymentMethods.find((m) => m.type === 'cod');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Pengaturan Pembayaran</h2>
        <p className="text-slate-600">Kelola metode pembayaran yang tersedia untuk pelanggan</p>
      </div>

      {/* E-Wallet Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              E-Wallet
            </CardTitle>
            <CardDescription>Atur metode pembayaran e-wallet</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {ewalletMethods.map((method) => (
              <div key={method.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{method.icon}</span>
                    <div>
                      <p className="font-semibold">{method.name}</p>
                      {method.accountNumber && (
                        <p className="text-sm text-slate-500">{method.accountNumber}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={method.enabled}
                      onCheckedChange={() => handleToggle(method.id)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingMethod(editingMethod === method.id ? null : method.id)}
                    >
                      {editingMethod === method.id ? 'Tutup' : 'Edit'}
                    </Button>
                  </div>
                </div>

                {editingMethod === method.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3 pt-3 border-t"
                  >
                    <div>
                      <Label>Nomor {method.name}</Label>
                      <Input
                        value={method.accountNumber || ''}
                        onChange={(e) => handleUpdateMethod(method.id, { accountNumber: e.target.value })}
                        placeholder="08xxxxxxxxxx"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Nama Pemilik Akun</Label>
                      <Input
                        value={method.accountName || ''}
                        onChange={(e) => handleUpdateMethod(method.id, { accountName: e.target.value })}
                        placeholder="Nama lengkap"
                        className="mt-1"
                      />
                    </div>
                    <Button
                      onClick={() => handleSaveMethod(method.id)}
                      className="w-full bg-slate-800 hover:bg-slate-900"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Simpan
                    </Button>
                  </motion.div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* QRIS Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              QRIS
            </CardTitle>
            <CardDescription>Upload gambar QRIS toko Anda</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="font-semibold">QRIS</p>
                  <p className="text-sm text-slate-500">Scan untuk bayar</p>
                </div>
              </div>
              <Switch
                checked={qrisMethod?.enabled || false}
                onCheckedChange={() => handleToggle('qris')}
              />
            </div>

            <div className="border-t pt-4">
              {qrisMethod?.qrisImage ? (
                <div className="relative">
                  <img
                    src={qrisMethod.qrisImage}
                    alt="QRIS"
                    className="w-full max-w-xs mx-auto rounded-lg border shadow-sm"
                  />
                  <button
                    onClick={handleRemoveQris}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => qrisInputRef.current?.click()}
                  className="w-full max-w-xs mx-auto h-48 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-slate-400 transition-colors"
                >
                  <Upload className="w-10 h-10 text-slate-400 mb-2" />
                  <span className="text-sm text-slate-500">Klik untuk upload QRIS</span>
                </div>
              )}
              <input
                ref={qrisInputRef}
                type="file"
                accept="image/*"
                onChange={handleQrisImageChange}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => qrisInputRef.current?.click()}
                className="w-full mt-4"
              >
                <Upload className="w-4 h-4 mr-2" />
                {qrisMethod?.qrisImage ? 'Ganti Gambar QRIS' : 'Upload Gambar QRIS'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* COD Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Bayar di Tempat (COD)
            </CardTitle>
            <CardDescription>Pembayaran langsung saat pengiriman</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏠</span>
                <div>
                  <p className="font-semibold">Cash on Delivery</p>
                  <p className="text-sm text-slate-500">Bayar tunai saat barang diterima</p>
                </div>
              </div>
              <Switch
                checked={codMethod?.enabled || false}
                onCheckedChange={() => handleToggle('cod')}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Summary */}
      <Card className="bg-slate-50 border-slate-200">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-3">Metode Pembayaran Aktif:</h3>
          <div className="flex flex-wrap gap-2">
            {paymentMethods.filter((m) => m.enabled).map((method) => (
              <div
                key={method.id}
                className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border"
              >
                <span>{method.icon}</span>
                <span className="text-sm font-medium">{method.name}</span>
                <Check className="w-4 h-4 text-green-500" />
              </div>
            ))}
            {paymentMethods.filter((m) => m.enabled).length === 0 && (
              <p className="text-slate-500 text-sm">Belum ada metode pembayaran yang aktif</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
