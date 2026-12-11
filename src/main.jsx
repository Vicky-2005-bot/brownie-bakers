import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/libre-franklin/wght.css'
import './styles/site.css'
import App from './App'
import { CatalogProvider } from './lib/catalog'

// Rendered synchronously, so the taste kit's module scripts (end of index.html, run after this one)
// find the header, sections and footer already in the page.
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(
  <StrictMode>
    <BrowserRouter>
      <CatalogProvider>
        <App />
      </CatalogProvider>
    </BrowserRouter>
  </StrictMode>
))
