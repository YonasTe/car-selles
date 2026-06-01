import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { FavouritesProvider } from "./components/FavouritesContext"
import { AuthProvider } from "./components/AuthContext"
import { LanguageProvider } from "./components/LanguageContext"

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <FavouritesProvider>
            <App />
          </FavouritesProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
