import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ShieldUser, ShoppingCart, Store } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const { itemCount } = useContext(CartContext);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <Store className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Foodie</h1>
            <p className="text-xs text-gray-600">Fast delivery to your door</p>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          {user && (
            <span className="text-sm text-gray-700">
              {user.role === 'admin' ? 'Admin' : user.role === 'employee' ? 'Employee' : user.username}
            </span>
          )}

          {['admin', 'employee'].includes(user?.role) && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              <ShieldUser className="h-4 w-4" />
              Staff Panel
            </Link>
          )}

          {user ? (
            <button
              onClick={logout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Login
            </Link>
          )}

          <Link
            to="/"
            className="relative w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-white hover:bg-orange-600 transition"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
