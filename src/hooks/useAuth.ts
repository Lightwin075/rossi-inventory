'use client';

import { useState, useEffect, useContext } from 'react';
import { useSession } from 'next-auth/react';

interface UseAuthReturn {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasRole: (role: string) => boolean;
  hasPermission: (module: string, action: string) => boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export function useAuth(): UseAuthReturn {
  const { data: session, status } = useSession();
  
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (status === 'loading') {
      setIsLoading(true);
      return;
    }
    
    if (session?.user) {
      setUser(session.user);
    } else {
      setUser(null);
    }
    
    setIsLoading(false);
  }, [session, status]);
  
  const hasRole = (role: string): boolean => {
    if (!user) return false;
    return user.role === role;
  };
  
  const hasPermission = (module: string, action: string): boolean => {
    if (!user) return false;
    
    // Super admin has all permissions
    if (user.role === 'SUPER_ADMIN') return true;
    
    // Check if user has specific permission
    if (user.permissions && user.permissions[module]) {
      return user.permissions[module][action] === true;
    }
    
    return false;
  };
  
  const login = async (email: string, password: string) => {
    // This would typically call an API endpoint
    // For now, we'll just simulate the login process
    setIsLoading(true);
    
    try {
      // In a real implementation, you would call:
      // const result = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, password })
      // });
      // 
      // if (result.ok) {
      //   const data = await result.json();
      //   // Update session or context
      // }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For simulation, we'll just update the user state
      setUser({
        id: '1',
        email,
        name: 'Usuario de Ejemplo',
        role: 'ADMIN',
        permissions: {
          suppliers: { create: true, read: true, update: true, delete: true },
          products: { create: true, read: true, update: true, delete: true },
          orders: { create: true, read: true, update: true, delete: true }
        }
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const logout = () => {
    // This would typically call an API endpoint or use next-auth signOut
    // For now, we'll just clear the user state
    setUser(null);
  };
  
  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    hasRole,
    hasPermission,
    login,
    logout
  };
}