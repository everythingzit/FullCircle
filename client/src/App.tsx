import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import './App.css'

import Home from './pages/Home'
import Browse from './pages/Browse'
import ListingDetail from './pages/ListingDetail'
import Sell from './pages/Sell'
import Donate from './pages/Donate'
import CharityDashboard from './pages/CharityDashboard'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'

const router = createBrowserRouter([
  { path: '/',             element: <Home /> },
  { path: '/browse',       element: <Browse /> },
  { path: '/listings/:id', element: <ListingDetail /> },
  { path: '/login',        element: <Login /> },
  { path: '/signup',       element: <Signup /> },
  { path: '/sell',         element: <ProtectedRoute><Sell /></ProtectedRoute> },
  { path: '/donate',       element: <ProtectedRoute><Donate /></ProtectedRoute> },
  { path: '/profile',      element: <ProtectedRoute><Profile /></ProtectedRoute> },
  {
    path: '/charity',
    element: (
      <ProtectedRoute requiredRole="charity_rep">
        <CharityDashboard />
      </ProtectedRoute>
    ),
  },
])

export default function App() {
  return (
    <AuthProvider>
      <div className="app">
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  )
}
