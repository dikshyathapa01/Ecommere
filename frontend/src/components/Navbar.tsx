import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Package, Search, Menu, X } from 'lucide-react'
import { useAuth, useCart } from '../store'
import { useState } from 'react'

interface NavbarProps {
  onSearch?: (q: string) => void
  searchValue?: string
}

export default function Navbar({ onSearch, searchValue = '' }: NavbarProps) {
  const { user, isAuthenticated, logout } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchInput, setSearchInput] = useState(searchValue)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    onSearch?.(searchInput)
  }

  return (
    <header className="sticky top-0 z-50 bg-sand-100/95 backdrop-blur border-b border-sand-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-pistachio rounded-lg flex items-center justify-center">
              <Package size={18} className="text-olive" />
            </div>
            <span className="text-xl font-bold font-serif text-olive">
              Shop<span className="text-pistachio-dark">Nepal</span>
            </span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="w-full pl-9 pr-4 py-2 text-sm border border-sand-300 rounded-full bg-sand-50 focus:outline-none focus:ring-2 focus:ring-pistachio/40 transition"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </form>

          {/* Nav actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 rounded-lg hover:bg-sand-200 transition text-olive"
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-pistachio-dark text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>

            {/* Desktop auth */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1">
                <Link
                  to="/orders"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-olive-muted hover:bg-sand-200 rounded-lg transition"
                >
                  <Package size={16} />
                  Orders
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-3 py-1.5 text-sm text-pistachio-dark hover:bg-pistachio-pale rounded-lg transition"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => { logout(); navigate('/') }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-olive-muted hover:bg-sand-200 hover:text-red-600 rounded-lg transition"
                >
                  <LogOut size={16} />
                  {user?.name?.split(' ')[0]}
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="text-sm text-olive-muted hover:text-olive px-3 py-1.5 rounded-lg hover:bg-sand-200 transition">
                  Login
                </Link>
                <Link to="/register" className="text-sm bg-pistachio text-olive px-4 py-2 rounded-xl hover:bg-pistachio-dark transition">
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="sm:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="sm:hidden pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="w-full pl-9 pr-4 py-2 text-sm border border-sand-300 rounded-full bg-sand-50 focus:outline-none focus:ring-2 focus:ring-pistachio/40 transition"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        </form>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-sand-300 bg-sand-100 px-4 py-3 space-y-1">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700">
                <User size={16} />
                <span className="font-medium">{user?.name}</span>
              </div>
              <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">
                <Package size={16} /> My Orders
              </Link>
              <button
                onClick={() => { logout(); navigate('/'); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-olive-muted hover:bg-sand-200 rounded-lg">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-pistachio-dark font-medium hover:bg-pistachio-pale rounded-lg">Sign up</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
