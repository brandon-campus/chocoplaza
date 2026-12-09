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
import { ViewAsProvider } from './auth/ViewAs';
import { CatalogProvider } from './state/Catalog.jsx';
import { SiteContentProvider } from './state/SiteContent.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ViewAsProvider>
          <SiteContentProvider>
            <CatalogProvider>
              <AppStateByUser>
                <App />
              </AppStateByUser>
            </CatalogProvider>
          </SiteContentProvider>
        </ViewAsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
