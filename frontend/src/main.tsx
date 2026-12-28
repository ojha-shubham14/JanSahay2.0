import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/schemes.css'
import './styles/match.css'
import './styles/flow.css'
import './styles/theme.css'
import './styles/header.css'
import './styles/footer.css'
import './styles/info.css'
import './styles/custom-cursor.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
