import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/young-serif/latin-400.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource/caveat/latin-500.css'
import './styles/site.css'
import App from './App'
import { CatalogProvider } from './lib/catalog'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CatalogProvider>
        <App />
      </CatalogProvider>
    </BrowserRouter>
  </StrictMode>
)
