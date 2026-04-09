import { useContext, useState } from 'react';
import { Minus, Plus, UtensilsCrossed, X } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

export default function QuantityModal({ product, onClose }) {
  const { addToCart } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    addToCart({ ...product, quantity });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
        <div className="mb-4">
          {product.image ? (
            <img
              src={product.image}
              alt={product.itemsName}
              className="w-full h-40 object-cover rounded-lg"
            />
          ) : (
            <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded-lg">
              <UtensilsCrossed className="h-12 w-12 text-gray-400" />
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-gray-900">{product.itemsName}</h2>
        <p className="text-gray-600 text-sm mt-2">{product.itemsDescription}</p>

        <div className="mt-6 flex items-center gap-4 bg-orange-50 p-4 rounded-lg">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-10 h-10 text-orange-500 hover:bg-orange-200 rounded transition flex items-center justify-center"
          >
            <Minus className="h-5 w-5" />
          </button>
          <span className="text-2xl font-bold text-gray-900 flex-1 text-center">
            {quantity}
          </span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="w-10 h-10 text-white bg-orange-500 hover:bg-orange-600 rounded transition flex items-center justify-center"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <p className="text-lg font-bold text-green-600 mt-4">
          {formatCurrency(product.itemsPrice * quantity)}
        </p>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition inline-flex items-center justify-center gap-2"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
