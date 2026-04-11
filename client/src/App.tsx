import { createBrowserRouter, RouterProvider } from 'react-router-dom'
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
  { path: '/',              element: <Home /> },
  { path: '/browse',        element: <Browse /> },
  { path: '/listings/:id',  element: <ListingDetail /> },
  { path: '/sell',          element: <Sell /> },
  { path: '/donate',        element: <Donate /> },
  { path: '/charity',       element: <CharityDashboard /> },
  { path: '/profile',       element: <Profile /> },
  { path: '/login',         element: <Login /> },
  { path: '/signup',        element: <Signup /> },
])

export default function App() {
  return (
    <div className="app">
      <RouterProvider router={router} />
    </div>
  )
}
