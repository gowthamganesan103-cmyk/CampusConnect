import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { DemoProvider } from './context/DemoContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <DemoProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </DemoProvider>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
