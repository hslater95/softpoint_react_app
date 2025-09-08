import './index.css';
import App from './App.tsx';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { QueryClient } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { Toaster } from 'sonner';
import { createRoot } from 'react-dom/client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 60 * 24 },
  },
});

const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'TANSTACK_QUERY_OFFLINE_CACHE',
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister }}
    >
      <App />
      <Toaster closeButton position="top-center" />
    </PersistQueryClientProvider>
  </StrictMode>,
);
