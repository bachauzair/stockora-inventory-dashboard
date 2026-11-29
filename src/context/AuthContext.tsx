'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Business } from '@/types';
import { loadDatabase, saveDatabase } from '@/lib/storage';
import { DEMO_BUSINESS, DEMO_USER } from '@/lib/demo-data';

interface AuthContextType {
  user: UserProfile | null;
  activeBusiness: Business | null;
  businesses: Business[];
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginAsDemo: () => void;
  signup: (fullName: string, email: string, businessName: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  switchBusiness: (businessId: string) => void;
  createBusiness: (name: string, category: string) => Business;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load from DB
    const db = loadDatabase();
    setBusinesses(db.businesses);
    
    // Check saved session in localStorage
    const savedUserId = localStorage.getItem('stockora_current_user_id');
    const savedBizId = localStorage.getItem('stockora_active_business_id');

    if (savedUserId) {
      const foundUser = db.users.find((u) => u.id === savedUserId);
      if (foundUser) {
        setUser(foundUser);
        const biz = db.businesses.find((b) => b.id === (savedBizId || foundUser.businessId)) || db.businesses[0];
        setActiveBusiness(biz || null);
        setIsLoading(false);
        return;
      }
    }

    // Default to demo user for instantaneous exploration if none saved
    setUser(DEMO_USER);
    setActiveBusiness(DEMO_BUSINESS);
    localStorage.setItem('stockora_current_user_id', DEMO_USER.id);
    localStorage.setItem('stockora_active_business_id', DEMO_BUSINESS.id);
    setIsLoading(false);
  }, []);

  const loginAsDemo = () => {
    const db = loadDatabase();
    const demoBiz = db.businesses.find((b) => b.id === DEMO_BUSINESS.id) || DEMO_BUSINESS;
    setUser(DEMO_USER);
    setActiveBusiness(demoBiz);
    localStorage.setItem('stockora_current_user_id', DEMO_USER.id);
    localStorage.setItem('stockora_active_business_id', demoBiz.id);
  };

  const login = async (email: string) => {
    const db = loadDatabase();
    const foundUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!foundUser) {
      return { success: false, error: 'No account found with this email. Please check your credentials or register.' };
    }

    setUser(foundUser);
    const biz = db.businesses.find((b) => b.id === foundUser.businessId) || db.businesses[0];
    setActiveBusiness(biz);
    localStorage.setItem('stockora_current_user_id', foundUser.id);
    localStorage.setItem('stockora_active_business_id', biz.id);
    return { success: true };
  };

  const signup = async (fullName: string, email: string, businessName: string) => {
    const db = loadDatabase();
    const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    const newBusinessId = `biz_${Date.now()}`;
    const newBusiness: Business = {
      id: newBusinessId,
      name: businessName,
      category: 'General Retail & Trading',
      currency: 'USD',
      currencySymbol: '$',
      timezone: 'America/New_York',
      email: email,
      phone: '',
      address: '',
      city: '',
      country: 'United States',
      invoicePrefix: 'INV',
      purchasePrefix: 'PO',
      allowNegativeStock: false,
      defaultTaxRate: 0,
      defaultPaymentMethod: 'Cash',
      createdAt: new Date().toISOString(),
    };

    const newUserId = `usr_${Date.now()}`;
    const newUser: UserProfile = {
      id: newUserId,
      email: email,
      fullName: fullName,
      role: 'owner',
      businessId: newBusinessId,
      createdAt: new Date().toISOString(),
    };

    db.businesses.push(newBusiness);
    db.users.push(newUser);
    saveDatabase(db);

    setBusinesses(db.businesses);
    setUser(newUser);
    setActiveBusiness(newBusiness);
    localStorage.setItem('stockora_current_user_id', newUserId);
    localStorage.setItem('stockora_active_business_id', newBusinessId);

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setActiveBusiness(null);
    localStorage.removeItem('stockora_current_user_id');
    localStorage.removeItem('stockora_active_business_id');
  };

  const switchBusiness = (businessId: string) => {
    const db = loadDatabase();
    const found = db.businesses.find((b) => b.id === businessId);
    if (found) {
      setActiveBusiness(found);
      localStorage.setItem('stockora_active_business_id', found.id);
      if (user) {
        setUser({ ...user, businessId: found.id });
      }
    }
  };

  const createBusiness = (name: string, category: string): Business => {
    const db = loadDatabase();
    const newBusiness: Business = {
      id: `biz_${Date.now()}`,
      name,
      category,
      currency: 'USD',
      currencySymbol: '$',
      timezone: 'America/New_York',
      email: user?.email || '',
      phone: '',
      address: '',
      city: '',
      country: 'United States',
      invoicePrefix: 'INV',
      purchasePrefix: 'PO',
      allowNegativeStock: false,
      defaultTaxRate: 0,
      defaultPaymentMethod: 'Cash',
      createdAt: new Date().toISOString(),
    };
    db.businesses.push(newBusiness);
    saveDatabase(db);
    setBusinesses(db.businesses);
    switchBusiness(newBusiness.id);
    return newBusiness;
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const db = loadDatabase();
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    db.users = db.users.map((u) => (u.id === user.id ? updatedUser : u));
    saveDatabase(db);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeBusiness,
        businesses,
        isAuthenticated: !!user,
        login,
        loginAsDemo,
        signup,
        logout,
        switchBusiness,
        createBusiness,
        updateUserProfile,
      }}
    >
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
