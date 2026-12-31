import React, { useEffect } from 'react';
import { DarkColors } from '@uberedgeai/shared/theme/colors';
import Login from './views/login/Login';
import Navigation from "./navigations/Navigation";

function App() {
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(DarkColors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }, []);

  return <Navigation />;
}

export default App;
/*

import Login from './pages/login/Login.js';

function App() {
  return <Login />;
}

export default App;
*/