import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { formatCurrency } from '../utils/currency';

export default function Cart() {
  const { cartItems, removeFromCart, subtotal, total, deliveryFee } =
    useContext(CartContext);
  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'customer') {
      navigate('/payment');
    } else {
      navigate('/admin/orders');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {cartItems.map((item) => (
        <div key={item._id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
          <div className="flex-1">
            <p className="font-medium text-gray-900">{item.itemsName}</p>
            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-orange-600">
              {formatCurrency(item.itemsPrice * item.quantity)}
            </p>
            <button
              onClick={() => removeFromCart(item._id)}
              className="text-red-500 text-sm hover:text-red-700 mt-1 inline-flex items-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      ))}

      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-gray-700">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span>Delivery Charge</span>
          <span>{formatCurrency(deliveryFee)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold text-orange-600 border-t pt-2">
          <span>Total in Frw</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      <button
        onClick={handleCheckout}
        className="w-full px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg transition"
      >
        {user?.role === 'customer' ? 'Continue to Checkout' : 'Open Staff Orders'}
      </button>
    </div>
  );
}
