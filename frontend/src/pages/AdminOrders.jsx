import { useState, useEffect } from 'react';
import { orderService } from '../services/api';
import { formatCurrency } from '../utils/currency';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await orderService.getOrders();
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading orders:', error);
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-blue-100 text-blue-800',
      preparing: 'bg-purple-100 text-purple-800',
      ready: 'bg-green-100 text-green-800',
      delivered: 'bg-green-200 text-green-900',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Loading orders...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Manage Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-lg shadow p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Order ID</p>
                <p className="font-bold text-gray-900">{order._id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Customer</p>
                <p className="font-bold">{order.userId.username}</p>
                <p className="text-sm text-gray-500">{order.userId.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="font-bold text-orange-600">{formatCurrency(order.total)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Date</p>
                <p className="font-bold">{new Date(order.orderDate).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="mb-4 border-t pt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Order Items</p>
              <div className="space-y-1 text-sm text-gray-600">
                {order.items.map((item, index) => (
                  <p key={`${order._id}-${index}`}>
                    {item.itemId?.itemsName || 'Removed item'} x {item.quantity}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <select
                value={order.status}
                onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                className={`px-3 py-2 rounded-lg font-medium ${getStatusColor(order.status)}`}
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
