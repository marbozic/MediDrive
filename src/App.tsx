import { PersistGate } from 'redux-persist/integration/react';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { store, persistor } from '@/store';
import { theme } from '@/theme';
import { ServiceLogsPage } from '@/pages/ServiceLogsPage';

export function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <ServiceLogsPage />
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}
