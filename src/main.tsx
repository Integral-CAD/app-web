import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router";
import App from './App.tsx'

import { AuthProvider } from './hooks/useAuth';
import { FeaturesProvider } from './hooks/useFeatures';

import '@mantine/core/styles.css';
import { MantineProvider, DEFAULT_THEME } from '@mantine/core';
import { AgencyProvider } from './hooks/useAgency.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MantineProvider theme={DEFAULT_THEME}>
        <AuthProvider>
          <FeaturesProvider>
            <AgencyProvider>
              <App />
            </AgencyProvider>
          </FeaturesProvider>
        </AuthProvider>
      </MantineProvider>
    </BrowserRouter>
  </StrictMode>,
)
