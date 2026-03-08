'use client';

import { useState } from 'react';
import { LoginScreen } from '@/components/login-screen';
import { Dashboard } from '@/components/dashboard';

export default function Page() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  return <Dashboard onLogout={() => setIsLoggedIn(false)} />;
}
