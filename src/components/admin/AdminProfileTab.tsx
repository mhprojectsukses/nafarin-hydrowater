import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Save, Shield, Volume2, VolumeX, Play, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { 
  SoundSettings, 
  defaultSoundSettings, 
  getSoundSettings, 
  saveSoundSettings, 
  soundOptions, 
  playSound 
} from '@/lib/notificationSounds';

export default function AdminProfileTab() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(defaultSoundSettings);
  const newOrderSoundInputRef = useRef<HTMLInputElement>(null);
  const completedOrderSoundInputRef = useRef<HTMLInputElement>(null);
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    setSoundSettings(getSoundSettings());
  }, []);

  const handleSaveProfile = () => {
    // Update user in localStorage
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...storedUser, ...profileData };
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Update in users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex((u: any) => u.id === user?.id);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...profileData };
      localStorage.setItem('users', JSON.stringify(users));
    }

    toast({
      title: 'Profil diperbarui',
      description: 'Data profil admin berhasil disimpan',
    });

    setIsEditingProfile(false);
    
    // Reload page to update context
    window.location.reload();
  };

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Mohon lengkapi semua field password',
        variant: 'destructive',
      });
      return;
    }

    // Verify current password
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (storedUser.password !== passwordData.currentPassword) {
      toast({
        title: 'Error',
        description: 'Password saat ini tidak sesuai',
        variant: 'destructive',
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Password baru dan konfirmasi tidak cocok',
        variant: 'destructive',
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: 'Error',
        description: 'Password minimal 6 karakter',
        variant: 'destructive',
      });
      return;
    }

    // Update password
    const updatedUser = { ...storedUser, password: passwordData.newPassword };
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Update in users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex((u: any) => u.id === user?.id);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], password: passwordData.newPassword };
      localStorage.setItem('users', JSON.stringify(users));
    }

    toast({
      title: 'Password diperbarui',
      description: 'Password admin berhasil diubah',
    });

    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setIsEditingPassword(false);
  };

  const handleSoundSettingChange = (key: keyof SoundSettings, value: any) => {
    const newSettings = { ...soundSettings, [key]: value };
    setSoundSettings(newSettings);
    saveSoundSettings(newSettings);
    toast({
      title: 'Pengaturan suara disimpan',
      description: 'Pengaturan notifikasi suara telah diperbarui',
    });
  };

  const handleTestSound = (soundId: string, customAudio?: string) => {
    playSound(soundId, soundSettings.volume, customAudio);
  };

  const handleCustomSoundUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'new' | 'completed') => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        toast({
          title: 'Error',
          description: 'File harus berupa audio',
          variant: 'destructive',
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const key = type === 'new' ? 'customNewOrderSound' : 'customCompletedOrderSound';
        const soundKey = type === 'new' ? 'newOrderSound' : 'completedOrderSound';
        
        const newSettings = { 
          ...soundSettings, 
          [key]: base64String,
          [soundKey]: 'custom'
        };
        setSoundSettings(newSettings);
        saveSoundSettings(newSettings);
        
        toast({
          title: 'Audio berhasil diupload',
          description: `Nada ${type === 'new' ? 'pesanan masuk' : 'pesanan selesai'} telah diperbarui`,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveCustomSound = (type: 'new' | 'completed') => {
    const key = type === 'new' ? 'customNewOrderSound' : 'customCompletedOrderSound';
    const soundKey = type === 'new' ? 'newOrderSound' : 'completedOrderSound';
    
    const newSettings = { 
      ...soundSettings, 
      [key]: undefined,
      [soundKey]: 'chime'
    };
    setSoundSettings(newSettings);
    saveSoundSettings(newSettings);
    
    if (type === 'new' && newOrderSoundInputRef.current) {
      newOrderSoundInputRef.current.value = '';
    }
    if (type === 'completed' && completedOrderSoundInputRef.current) {
      completedOrderSoundInputRef.current.value = '';
    }
    
    toast({
      title: 'Audio dihapus',
      description: `Nada ${type === 'new' ? 'pesanan masuk' : 'pesanan selesai'} dikembalikan ke default`,
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Profil Admin</h2>
        <p className="text-slate-600">Kelola informasi akun admin Anda</p>
      </div>

      {/* Profile Information Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informasi Profil
            </CardTitle>
            <CardDescription>Perbarui informasi dasar akun admin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Avatar */}
            <div className="flex justify-center">
              <div className="bg-gradient-to-br from-slate-700 to-slate-900 w-24 h-24 rounded-full flex items-center justify-center shadow-lg">
                <Shield className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Profile Form */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  disabled={!isEditingProfile}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  disabled={!isEditingProfile}
                  className="mt-1"
                />
              </div>

              <div className="flex gap-2">
                {!isEditingProfile ? (
                  <Button
                    onClick={() => setIsEditingProfile(true)}
                    className="flex-1 bg-slate-800 hover:bg-slate-900"
                  >
                    Edit Profil
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={handleSaveProfile}
                      className="flex-1 bg-slate-800 hover:bg-slate-900"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Simpan
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfileData({
                          name: user?.name || '',
                          email: user?.email || '',
                        });
                      }}
                      className="flex-1"
                    >
                      Batal
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Change Password Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Ubah Password
            </CardTitle>
            <CardDescription>Perbarui password untuk keamanan akun</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isEditingPassword ? (
              <Button
                onClick={() => setIsEditingPassword(true)}
                variant="outline"
                className="w-full"
              >
                Ubah Password
              </Button>
            ) : (
              <>
                <div>
                  <Label htmlFor="currentPassword">Password Saat Ini</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, currentPassword: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="newPassword">Password Baru</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, newPassword: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleChangePassword}
                    className="flex-1 bg-slate-800 hover:bg-slate-900"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Simpan Password
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditingPassword(false);
                      setPasswordData({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                      });
                    }}
                    className="flex-1"
                  >
                    Batal
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Sound Settings Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              Pengaturan Notifikasi Suara
            </CardTitle>
            <CardDescription>Atur nada notifikasi untuk pesanan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Sound Enable Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {soundSettings.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-green-600" />
                ) : (
                  <VolumeX className="w-5 h-5 text-gray-400" />
                )}
                <div>
                  <p className="font-medium">Aktifkan Suara</p>
                  <p className="text-sm text-gray-500">Putar suara saat ada notifikasi</p>
                </div>
              </div>
              <Switch
                checked={soundSettings.soundEnabled}
                onCheckedChange={(checked) => handleSoundSettingChange('soundEnabled', checked)}
              />
            </div>

            {/* Volume Slider */}
            <div className="space-y-3">
              <Label>Volume: {Math.round(soundSettings.volume * 100)}%</Label>
              <Slider
                value={[soundSettings.volume * 100]}
                onValueChange={(value) => handleSoundSettingChange('volume', value[0] / 100)}
                max={100}
                step={10}
                disabled={!soundSettings.soundEnabled}
              />
            </div>

            {/* New Order Sound */}
            <div className="space-y-3">
              <Label>Nada Pesanan Masuk</Label>
              {soundSettings.customNewOrderSound ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <Volume2 className="w-5 h-5 text-green-600" />
                    <span className="flex-1 text-sm font-medium text-green-700">Audio Custom</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTestSound('custom', soundSettings.customNewOrderSound)}
                      disabled={!soundSettings.soundEnabled}
                      className="h-8 w-8"
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCustomSound('new')}
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Select
                    value={soundSettings.newOrderSound}
                    onValueChange={(value) => handleSoundSettingChange('newOrderSound', value)}
                    disabled={!soundSettings.soundEnabled}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Pilih nada" />
                    </SelectTrigger>
                    <SelectContent>
                      {soundOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.name} - {option.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleTestSound(soundSettings.newOrderSound)}
                    disabled={!soundSettings.soundEnabled}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <input
                ref={newOrderSoundInputRef}
                type="file"
                accept="audio/*"
                onChange={(e) => handleCustomSoundUpload(e, 'new')}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => newOrderSoundInputRef.current?.click()}
                disabled={!soundSettings.soundEnabled}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                {soundSettings.customNewOrderSound ? 'Ganti Audio Custom' : 'Upload Audio Custom'}
              </Button>
            </div>

            {/* Completed Order Sound */}
            <div className="space-y-3">
              <Label>Nada Pesanan Selesai</Label>
              {soundSettings.customCompletedOrderSound ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <Volume2 className="w-5 h-5 text-green-600" />
                    <span className="flex-1 text-sm font-medium text-green-700">Audio Custom</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTestSound('custom', soundSettings.customCompletedOrderSound)}
                      disabled={!soundSettings.soundEnabled}
                      className="h-8 w-8"
                    >
                      <Play className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCustomSound('completed')}
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Select
                    value={soundSettings.completedOrderSound}
                    onValueChange={(value) => handleSoundSettingChange('completedOrderSound', value)}
                    disabled={!soundSettings.soundEnabled}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Pilih nada" />
                    </SelectTrigger>
                    <SelectContent>
                      {soundOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.name} - {option.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleTestSound(soundSettings.completedOrderSound)}
                    disabled={!soundSettings.soundEnabled}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              )}
              <input
                ref={completedOrderSoundInputRef}
                type="file"
                accept="audio/*"
                onChange={(e) => handleCustomSoundUpload(e, 'completed')}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => completedOrderSoundInputRef.current?.click()}
                disabled={!soundSettings.soundEnabled}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                {soundSettings.customCompletedOrderSound ? 'Ganti Audio Custom' : 'Upload Audio Custom'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Role Badge */}
      <Card className="bg-slate-50 border-slate-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Role</p>
              <p className="text-lg font-semibold text-slate-800">Administrator</p>
            </div>
            <div className="bg-slate-800 text-white px-4 py-2 rounded-lg">
              <Shield className="w-5 h-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
