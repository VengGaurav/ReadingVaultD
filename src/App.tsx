import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { TextSizeProvider } from './context/TextSizeContext'
import { MuiThemeWrapper } from './MuiThemeWrapper'
import { Layout } from './components/layout/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { ForgotPassword } from './pages/ForgotPassword'
import { Dashboard } from './pages/Dashboard'
import { Bookshelf } from './pages/Bookshelf'
import { Timeline } from './pages/Timeline'
import { Discover } from './pages/Discover'
import { ReviewForm } from './pages/ReviewForm'
import { ReviewView } from './pages/ReviewView'
import { Settings } from './pages/Settings'
import { Collections } from './pages/Collections'
import { CollectionView } from './pages/CollectionView'

function App() {
  return (
    <ThemeProvider>
      <TextSizeProvider>
      <MuiThemeWrapper>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="discover" element={<Discover />} />
              <Route path="reviews/:id" element={<ReviewView />} />
              <Route path="reviews/new" element={<ProtectedRoute><ReviewForm /></ProtectedRoute>} />
              <Route path="reviews/:id/edit" element={<ProtectedRoute><ReviewForm /></ProtectedRoute>} />
              <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="bookshelf" element={<ProtectedRoute><Bookshelf /></ProtectedRoute>} />
              <Route path="timeline" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="collections" element={<ProtectedRoute><Collections /></ProtectedRoute>} />
              <Route path="collections/:slug" element={<ProtectedRoute><CollectionView /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        </AuthProvider>
      </MuiThemeWrapper>
      </TextSizeProvider>
    </ThemeProvider>
  )
}

export default App
