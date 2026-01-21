import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { YearsProvider } from './contexts/YearsContext.jsx';
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <YearsProvider>
        <App />
      </YearsProvider>
    </BrowserRouter>
  </React.StrictMode>,
)