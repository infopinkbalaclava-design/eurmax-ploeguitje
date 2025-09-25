import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { theme } from './theme';
import './styles/tokens.css'
import './index.css'
import './styles/responsive.css'
import './styles/responsive-global.css'
import './styles/layout.css'
import App from './App.jsx'
import dayjs from 'dayjs';
import 'dayjs/locale/nl';

// Set global locale to Dutch
dayjs.locale('nl');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <DatesProvider settings={{ locale: 'nl', firstDayOfWeek: 1, weekendDays: [0, 6] }}>
        <App />
      </DatesProvider>
    </MantineProvider>
  </StrictMode>,
)
