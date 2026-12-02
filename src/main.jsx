import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './styles/app.css';
import './styles/panels.css';
import './styles/motion.css';
import App from './App.jsx';
import { initInteractions } from './lib/interactions';

initInteractions();
import { AppStateByUser } from './state/AppState.jsx';
import { AuthProvider } from './auth/AuthProvider';
import { CatalogProvider } from './state/Catalog.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <AppStateByUser>
            <App />
          </AppStateByUser>
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
