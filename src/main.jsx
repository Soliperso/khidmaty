import React from 'react';
import ReactDOM from 'react-dom/client';
import { DataProvider } from './lib/DataContext.jsx';
import { AuthProvider } from './lib/AuthContext.jsx';
import './index.css';

// Lightweight routing: /admin and /pro load their own apps (no smooth-scroll /
// 3D); everything else loads the marketing site.
const path = window.location.pathname.replace(/\/+$/, '');
const root = ReactDOM.createRoot(document.getElementById('root'));

const render = (Component) =>
  root.render(
    <React.StrictMode>
      <DataProvider>
        <Component />
      </DataProvider>
    </React.StrictMode>
  );

if (path === '/admin') {
  import('./admin/AdminApp.jsx').then(({ default: AdminApp }) => render(AdminApp));
} else if (path === '/pro') {
  import('./pro/ProApp.jsx').then(({ default: ProApp }) => render(ProApp));
} else {
  import('./lib/scroll.js');
  import('./App.jsx').then(({ default: App }) =>
    root.render(
      <React.StrictMode>
        <DataProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </DataProvider>
      </React.StrictMode>
    )
  );
}
