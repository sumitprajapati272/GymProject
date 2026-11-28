import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { SWRConfig } from 'swr'
import { AuthProvider } from './context/AuthContext.jsx'
import App from './App.jsx'
import './styles.css'
import './app.css'
import './neon-athletic.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SWRConfig value={{ revalidateOnFocus: false, shouldRetryOnError: false }}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </SWRConfig>
  </React.StrictMode>,
)
