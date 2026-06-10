import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import BestProducts from './pages/BestProducts'
import RegionalProducts from './pages/RegionalProducts'
import CategoryProducts from './pages/CategoryProducts'
import Events from './pages/Events'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="pt-32">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/best" element={<BestProducts />} />
            <Route path="/regional" element={<RegionalProducts />} />
            <Route path="/category" element={<CategoryProducts />} />
            <Route path="/events" element={<Events />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
