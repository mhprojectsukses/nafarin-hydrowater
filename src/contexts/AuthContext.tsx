import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  role: 'member' | 'admin';
}

interface AuthContextType {
  user: User | null;
  login: (phone: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

interface RegisterData {
  name: string;
  phone: string;
  address: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (phone: string, password: string): Promise<boolean> => {
    // Mock authentication - replace with actual API call
    const mockUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check for admin credentials
    if (phone === 'admin' && password === 'admin123') {
      const adminUser: User = {
        id: 'admin-1',
        name: 'Admin',
        phone: 'admin',
        address: 'Nafarin Hydro Water Depot',
        role: 'admin'
      };
      setUser(adminUser);
      localStorage.setItem('user', JSON.stringify(adminUser));
      return true;
    }

    // Check for member credentials
    const foundUser = mockUsers.find(
      (u: any) => u.phone === phone && u.password === password
    );

    if (foundUser) {
      const memberUser: User = {
        id: foundUser.id,
        name: foundUser.name,
        phone: foundUser.phone,
        email: foundUser.email,
        address: foundUser.address,
        role: 'member'
      };
      setUser(memberUser);
      localStorage.setItem('user', JSON.stringify(memberUser));
      return true;
    }

    return false;
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    // Mock registration - replace with actual API call
    const mockUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if phone already exists
    if (mockUsers.some((u: any) => u.phone === data.phone)) {
      return false;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      ...data,
      role: 'member'
    };

    mockUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(mockUsers));

    const memberUser: User = {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      address: newUser.address,
      role: 'member'
    };
    setUser(memberUser);
    localStorage.setItem('user', JSON.stringify(memberUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
