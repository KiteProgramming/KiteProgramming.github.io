import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The built page already contains the text, so React only has to take it over.
if (root.childElementCount) hydrateRoot(root, app)
else createRoot(root).render(app)
