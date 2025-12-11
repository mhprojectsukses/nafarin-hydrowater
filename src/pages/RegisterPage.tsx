import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, ArrowLeft, Eye, EyeOff, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });

  const validateStep = (currentStep: number): boolean => {
    const newErrors = { ...errors };
    let isValid = true;

    if (currentStep === 1) {
      if (!formData.name.trim()) {
        newErrors.name = 'Nama harus diisi';
        isValid = false;
      } else if (formData.name.length < 3) {
        newErrors.name = 'Nama minimal 3 karakter';
        isValid = false;
      } else {
        newErrors.name = '';
      }
    }

    if (currentStep === 2) {
      if (!formData.phone.trim()) {
        newErrors.phone = 'Nomor telepon harus diisi';
        isValid = false;
      } else if (!/^[0-9]{10,13}$/.test(formData.phone)) {
        newErrors.phone = 'Nomor telepon tidak valid (10-13 digit)';
        isValid = false;
      } else {
        newErrors.phone = '';
      }
    }

    if (currentStep === 3) {
      if (!formData.address.trim()) {
        newErrors.address = 'Alamat harus diisi';
        isValid = false;
      } else if (formData.address.length < 10) {
        newErrors.address = 'Alamat minimal 10 karakter';
        isValid = false;
      } else {
        newErrors.address = '';
      }
    }

    if (currentStep === 4) {
      if (!formData.password) {
        newErrors.password = 'Password harus diisi';
        isValid = false;
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password minimal 6 karakter';
        isValid = false;
      } else {
        newErrors.password = '';
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Konfirmasi password harus diisi';
        isValid = false;
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Password tidak cocok';
        isValid = false;
      } else {
        newErrors.confirmPassword = '';
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setIsLoading(true);
    try {
      const success = await register({
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        password: formData.password,
      });

      if (success) {
        toast({
          title: 'Registrasi berhasil!',
          description: 'Akun Anda telah dibuat',
        });
        // Navigation will be handled by App.tsx
      } else {
        toast({
          title: 'Registrasi gagal',
          description: 'Nomor telepon sudah terdaftar',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Terjadi kesalahan',
        description: 'Silakan coba lagi',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => step === 1 ? navigate('/') : handleBack()}
          className="mb-4 hover:bg-white/50"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>

        <Card className="shadow-2xl border-0">
          <CardHeader className="space-y-4 pb-6">
            <div className="flex justify-center">
              <div className="bg-gradient-to-br from-primary to-cyan-600 p-4 rounded-2xl shadow-lg">
                <Droplets className="w-10 h-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl text-center">Daftar</CardTitle>
            <CardDescription className="text-center text-base">
              Langkah {step} dari 4
            </CardDescription>

            {/* Progress Indicator */}
            <div className="flex gap-2 justify-center pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i <= step ? 'w-8 bg-primary' : 'w-2 bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Step 1: Name */}
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-2"
                >
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="h-12 text-base"
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                  )}
                </motion.div>
              )}

              {/* Step 2: Phone */}
              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-2"
                >
                  <Label htmlFor="phone">Nomor Telepon</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="08123456789"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="h-12 text-base"
                  />
                  {errors.phone && (
                    <p className="text-sm text-destructive">{errors.phone}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Nomor ini akan digunakan untuk login
                  </p>
                </motion.div>
              )}

              {/* Step 3: Address */}
              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-2"
                >
                  <Label htmlFor="address">Alamat Lengkap</Label>
                  <Textarea
                    id="address"
                    placeholder="Masukkan alamat lengkap untuk pengiriman"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="min-h-24 text-base"
                  />
                  {errors.address && (
                    <p className="text-sm text-destructive">{errors.address}</p>
                  )}
                </motion.div>
              )}

              {/* Step 4: Password */}
              {step === 4 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Minimal 6 karakter"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="h-12 text-base pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Ulangi password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="h-12 text-base"
                    />
                    {errors.confirmPassword && (
                      <p className="text-sm text-destructive">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {/* Summary */}
                  <div className="bg-secondary/50 rounded-xl p-4 space-y-2">
                    <p className="text-sm font-semibold text-gray-700">
                      Ringkasan Data:
                    </p>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        <span>{formData.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        <span>{formData.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-primary" />
                        <span className="line-clamp-1">{formData.address}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Navigation Buttons */}
              <div className="pt-4">
                {step < 4 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="w-full h-12 text-base rounded-xl"
                  >
                    Lanjut
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="w-full h-12 text-base rounded-xl"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Memproses...' : 'Daftar'}
                  </Button>
                )}
              </div>

              <div className="text-center pt-2">
                <p className="text-sm text-gray-600">
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-primary font-semibold hover:underline"
                  >
                    Masuk
                  </button>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
