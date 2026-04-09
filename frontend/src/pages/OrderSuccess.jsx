import { useLocation, useNavigate } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

export default function OrderSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, amount } = location.state || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <BadgeCheck className="h-10 w-10 text-white" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Order Placed Successfully!
          </h1>

          <div className="bg-green-50 p-6 rounded-lg mb-6">
            <p className="text-gray-700 text-sm mb-2">Order ID</p>
            <p className="text-xl font-bold text-green-600 break-all">{orderId || 'N/A'}</p>

            <div className="border-t border-green-200 my-4 pt-4">
              <p className="text-gray-700 text-sm mb-2">Paid in Rwandan Francs</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(amount)}
              </p>
            </div>
          </div>

          <div className="text-gray-600 text-sm mb-8">
            <p>Your order has been confirmed. We will start preparing your meal right away.</p>
            <p className="mt-2">You will receive updates about your order status.</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate('/order-tracking')}
              className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition"
            >
              Track Order
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold rounded-lg transition"
            >
              Order More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
