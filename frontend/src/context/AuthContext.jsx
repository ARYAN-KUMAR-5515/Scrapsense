import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../api/supabaseClient';
import { getMe, registerProfile, registerJWT, loginJWT } from '../api/apiService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);       // Supabase session
  const [profile, setProfile] = useState(null);        // MongoDB user + collectorProfile
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await getMe();
      setProfile(data);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    // Initial session load - check both Supabase and JWT tokens
    const initializeAuth = async () => {
      // Check for JWT token first (email/password auth)
      const jwtToken = localStorage.getItem('ss_token');
      const jwtUser = localStorage.getItem('ss_user');
      
      if (jwtToken && jwtUser) {
        try {
          const user = JSON.parse(jwtUser);
          setSession({ access_token: jwtToken });
          setProfile({ user });
          setLoading(false);
          return;
        } catch (error) {
          // Invalid JWT user data, clear it
          localStorage.removeItem('ss_token');
          localStorage.removeItem('ss_user');
        }
      }

      // Fall back to Supabase session (Google OAuth)
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      if (data.session) {
        fetchProfile().finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for Supabase auth state changes (Google OAuth)
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile().finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = async (email, password, fullName, role) => {
    // Use JWT registration instead of Supabase
    const { data, error } = await registerJWT({ email, password, fullName, role });
    if (error) throw new Error(error.message);
    
    // Store JWT token
    localStorage.setItem('ss_token', data.token);
    localStorage.setItem('ss_user', JSON.stringify(data.user));
    
    // Set session for AuthContext compatibility
    setSession({ access_token: data.token });
    setProfile({ user: data.user });
    
    return data;
  };

  const signIn = async (email, password) => {
    // Use JWT login instead of Supabase
    const { data, error } = await loginJWT({ email, password });
    if (error) throw new Error(error.message);
    
    // Store JWT token
    localStorage.setItem('ss_token', data.token);
    localStorage.setItem('ss_user', JSON.stringify(data.user));
    
    // Set session for AuthContext compatibility
    setSession({ access_token: data.token });
    setProfile({ user: data.user });
    
    return data;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    setProfile(null);
  };

  const value = {
    session,
    profile,
    user: profile?.user ?? null,
    collectorProfile: profile?.collectorProfile ?? null,
    loading,
    isAuthenticated: !!session,
    isCollector: profile?.user?.role === 'COLLECTOR',
    signUp,
    signIn,
    signOut,
    refreshProfile: fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
