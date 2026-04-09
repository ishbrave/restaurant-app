import { Plus, UtensilsCrossed } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

export default function ProductCard({ product, onAddClick }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition">
      {product.image ? (
        <img
          src={product.image}
          alt={product.itemsName}
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
          <UtensilsCrossed className="h-12 w-12 text-gray-400" />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {product.itemsName}
        </h3>
        <p className="text-sm text-gray-600 mt-2">{product.itemsDescription}</p>
        <div className="mt-4 flex justify-between items-center">
          <p className="text-lg font-bold text-green-600">
            {formatCurrency(product.itemsPrice)}
          </p>
          <button
            onClick={() => onAddClick(product)}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add to Order
          </button>
        </div>
      </div>
    </div>
  );
}
