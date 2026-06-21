import { Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import History from './pages/History.jsx'
import { useTheme } from './context/ThemeContext.jsx'

export default function App() {
  const { theme } = useTheme()

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3200,
          style: {
            background: theme === 'dark' ? '#14171F' : '#FFFFFF',
            color: theme === 'dark' ? '#F0F1F4' : '#15171F',
            border: '1px solid',
            borderColor: theme === 'dark' ? '#292D3A' : '#DEDCD5',
            fontSize: '0.875rem',
            borderRadius: '0.75rem',
          },
          success: { iconTheme: { primary: '#3FC9B3', secondary: '#0B0D12' } },
          error: { iconTheme: { primary: '#FF5470', secondary: '#0B0D12' } },
        }}
      />
    </div>
  )
}
