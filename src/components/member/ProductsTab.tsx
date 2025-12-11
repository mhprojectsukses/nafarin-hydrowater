import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Minus, ShoppingCart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image?: string;
  stock: number;
}

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface ProductsTabProps {
  onCartUpdate?: () => void;
}

export default function ProductsTab({ onCartUpdate }: ProductsTabProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Load products from localStorage
    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
      setProducts(JSON.parse(storedProducts));
    }
  }, []);

  const updateQuantity = (productId: string, change: number) => {
    setQuantities((prev) => {
      const newQuantity = (prev[productId] || 0) + change;
      if (newQuantity <= 0) {
        const { [productId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: newQuantity };
    });
  };

  const addToCart = (product: Product) => {
    const quantity = quantities[product.id] || 1;
    
    // Get existing cart
    const cartKey = `cart-${user?.id}`;
    const existingCart: CartItem[] = JSON.parse(localStorage.getItem(cartKey) || '[]');
    
    // Check if product already in cart
    const existingItemIndex = existingCart.findIndex(item => item.productId === product.id);
    
    if (existingItemIndex !== -1) {
      // Update quantity
      existingCart[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      const newItem: CartItem = {
        id: `cart-item-${Date.now()}`,
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      };
      existingCart.push(newItem);
    }
    
    localStorage.setItem(cartKey, JSON.stringify(existingCart));
    
    toast({
      title: "Ditambahkan ke keranjang!",
      description: `${quantity}x ${product.name} telah ditambahkan`,
    });

    // Reset quantity for this product
    setQuantities((prev) => {
      const { [product.id]: _, ...rest } = prev;
      return rest;
    });

    // Notify parent about cart update
    onCartUpdate?.();
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Produk Tersedia
        </h2>
        <p className="text-gray-600">Pilih produk yang ingin Anda pesan</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
          >
            <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-all border-0">
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-cyan-100 to-blue-100">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingCart className="w-16 h-16 text-primary/30" />
                  </div>
                )}
                <Badge className="absolute top-4 right-4 bg-white text-primary shadow-md">
                  Stok: {product.stock}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-xl">{product.name}</CardTitle>
                <CardDescription>{product.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Harga</p>
                    <p className="text-2xl font-bold text-primary">
                      Rp {product.price.toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(product.id, -1)}
                    disabled={!quantities[product.id]}
                    className="rounded-xl"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 text-center">
                    <p className="text-2xl font-bold">
                      {quantities[product.id] || 0}
                    </p>
                    <p className="text-xs text-gray-500">Jumlah</p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(product.id, 1)}
                    disabled={quantities[product.id] >= product.stock}
                    className="rounded-xl"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {quantities[product.id] > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 p-3 bg-secondary/50 rounded-xl"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total:</span>
                      <span className="text-lg font-bold text-primary">
                        Rp{" "}
                        {(product.price * quantities[product.id]).toLocaleString(
                          "id-ID",
                        )}
                      </span>
                    </div>
                  </motion.div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full h-12 rounded-xl"
                  onClick={() => addToCart(product)}
                  disabled={!quantities[product.id] || quantities[product.id] === 0}
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Tambah ke Keranjang
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
