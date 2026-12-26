'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext({ user: null, ready: false });

// ready가 true가 되기 전에는 로그인 여부를 아직 모르는 상태다.
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, ready: false });

  useEffect(() => {
    // 구독하면 저장된 세션을 읽은 뒤 INITIAL_SESSION 이벤트가 한 번 온다.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth({ user: session?.user ?? null, ready: true });
    });
    return () => subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
