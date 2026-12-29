import React, { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AnnouncementBar from './components/AnnouncementBar'
import Header from './components/Header'
import Footer from './components/Footer'
import BottomNav from './components/BottomNav'
import ProductDetail from './components/ProductDetail'
import { ToastHost } from './components/ui'
import Storefront from './pages/Storefront'
import Favorites from './pages/Favorites'
import Cart from './pages/Cart'
import Admin from './admin/Admin'

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {!isAdmin && <AnnouncementBar />}
      {!isAdmin && <Header />}

      <main>
        <Routes>
          <Route path="/" element={<Storefront />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdmin && <Footer />}
      <BottomNav />
      {!isAdmin && <ProductDetail />}
      <ToastHost />
    </div>
  )
}
