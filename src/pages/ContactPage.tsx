import { useState } from "react";
import { motion } from "framer-motion";
import {
  Droplets,
  Send,
  MessageCircle,
  MapPin,
  ArrowLeft,
  Phone,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

export default function ContactPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    message: "",
  });

  // Admin contact info - can be configured
  const adminEmail = "mhprojectsukses@gmail.com";
  const adminWhatsApp = "62 896 2035 9553"; // Format: country code + number without +6289620359553
  const googleMapsLink = "https://maps.app.goo.gl/WNvUzfka3KAv3rw26"; // Banjarbaru Selatan coordinates
  const googleMapsEmbed =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d995.6403053010241!2d114.83915986960628!3d-3.456276261116739!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2de681006c0ee6b5%3A0xcdcf86cbd3c05305!2sToko%20Nafarin%20Unik!5e0!3m2!1sid!2sid!4v1765436861647!5m2!1sid!2sid";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.subject || !formData.message) {
      toast({
        title: "Error",
        description: "Mohon lengkapi semua field",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    // Create mailto link
    const mailtoLink = `mailto:${adminEmail}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(`Nama: ${formData.name}\n\nPesan:\n${formData.message}`)}`;

    // Open email client
    window.location.href = mailtoLink;

    // Save message to localStorage for admin to see
    const messages = JSON.parse(
      localStorage.getItem("contactMessages") || "[]",
    );
    messages.push({
      id: `msg-${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem("contactMessages", JSON.stringify(messages));

    toast({
      title: "Pesan terkirim!",
      description: "Email client Anda akan terbuka untuk mengirim pesan",
    });

    setFormData({ name: "", subject: "", message: "" });
    setIsSubmitting(false);
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      "Halo, saya ingin bertanya tentang layanan Nafarin Hydro Water",
    );
    window.open(`https://wa.me/6289620359553`, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>

          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-primary to-cyan-600 p-4 rounded-2xl shadow-lg">
                <Droplets className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Kontak Kami
            </h1>
            <p className="text-gray-600">
              Hubungi kami untuk pertanyaan atau informasi lebih lanjut
            </p>
          </div>
        </motion.div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Kirim Pesan
                </CardTitle>
                <CardDescription>
                  Isi formulir di bawah untuk mengirim pesan ke admin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nama</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Masukkan nama Anda"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="subject">Judul</Label>
                    <Input
                      id="subject"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      placeholder="Judul pesan"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="message">Pesan</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Tulis pertanyaan atau pesan Anda di sini..."
                      rows={5}
                      className="mt-1"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-12"
                    disabled={isSubmitting}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Contact Info & WhatsApp */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-6"
          >
            {/* WhatsApp Card */}
            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp
                </CardTitle>
                <CardDescription className="text-green-600">
                  Hubungi kami langsung via WhatsApp
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleWhatsApp}
                  className="w-full h-12 bg-green-600 hover:bg-green-700"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Chat via WhatsApp
                </Button>
                <p className="text-sm text-green-600 mt-3 text-center">
                  Respon cepat di jam kerja (08:00 - 17:00)
                </p>
              </CardContent>
            </Card>

            {/* Contact Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Informasi Kontak
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-gray-600">{adminEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Telepon / WhatsApp</p>
                    <p className="text-gray-600">+{adminWhatsApp}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Alamat</p>
                    <p className="text-gray-600">
                      Jl. Karamunting Ujung Komp. Banjarbaru Asri 3 Rt.04 Rw.04
                      No.25 Blok.E
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Google Maps Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 max-w-5xl mx-auto"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Lokasi Kami
              </CardTitle>
              <CardDescription>
                Kunjungi depot kami di alamat berikut
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl overflow-hidden border">
                <iframe
                  src={googleMapsEmbed}
                  width="100%"
                  height="400"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Lokasi Nafarin Hydro Water"
                ></iframe>
              </div>
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => window.open(googleMapsLink, "_blank")}
                  className="gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Buka di Google Maps
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
