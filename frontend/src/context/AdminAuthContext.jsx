import { createContext, useContext, useState, useEffect } from 'react';
import { adminAuthService } from '../services/adminApi';
import toast from 'react-hot-toast';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored admin on mount
    const storedAdmin = localStorage.getItem('admin');
    const token = localStorage.getItem('adminToken');
    
    if (storedAdmin && token) {
      setAdmin(JSON.parse(storedAdmin));
    }
    setLoading(false);
  }, []);

  const signup = async (adminData) => {
    try {
      const response = await adminAuthService.signup(adminData);
      const { token, ...adminInfo } = response.data;
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('admin', JSON.stringify(adminInfo));
      setAdmin(adminInfo);
      
      toast.success('Admin account created successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const login = async (credentials) => {
    try {
      console.log('Admin login attempt with:', credentials);
      // Convert email to emailOrPhone format for backend
      const loginData = {
        emailOrPhone: credentials.email,
        password: credentials.password
      };
      const response = await adminAuthService.login(loginData);
      console.log('Admin login response:', response);
      const { token, ...adminInfo } = response.data;
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('admin', JSON.stringify(adminInfo));
      setAdmin(adminInfo);
      
      toast.success('Welcome back, Admin!');
      return { success: true };
    } catch (error) {
      console.error('Admin login error:', error);
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    setAdmin(null);
    toast.success('Logged out successfully');
  };

  const isAuthenticated = () => {
    return !!admin && !!localStorage.getItem('adminToken');
  };

  const value = {
    admin,
    loading,
    signup,
    login,
    logout,
    isAuthenticated,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
