import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import ModelDetails from './pages/ModelDetails'
import CompareModels from './pages/CompareModels'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/compare" element={<CompareModels />} />
        <Route path="/models/:id" element={<ModelDetails />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)