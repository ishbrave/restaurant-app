const Order = require('../models/Order');
const Item = require('../models/Items');

// Create order (customer)
exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body; // [{ itemId, quantity }]
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must include at least one item' });
    }

    let total = 0;
    const enrichedItems = [];

    for (const orderItem of items) {
      const product = await Item.findById(orderItem.itemId);
      if (!product || !product.available) {
        return res.status(404).json({ message: `Item not available: ${orderItem.itemId}` });
      }

      const quantity = Number(orderItem.quantity) || 1;
      if (quantity <= 0) {
        return res.status(400).json({ message: 'Quantity must be at least 1' });
      }

      const lineTotal = product.itemsPrice * quantity;
      total += lineTotal;

      enrichedItems.push({
        itemId: product._id,
        quantity,
        price: product.itemsPrice
      });
    }

    const order = new Order({
      userId: req.user.id,
      items: enrichedItems,
      total,
      status: 'pending'
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get orders for customer, or all orders for admin
exports.getOrders = async (req, res) => {
  try {
    const isStaff = ['admin', 'employee'].includes(req.user.role);
    const query = isStaff ? {} : { userId: req.user.id };
    const orders = await Order.find(query)
      .populate('userId', 'username email')
      .populate('items.itemId', 'itemsName itemsPrice');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get a single order depending on ownership/admin
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'username email')
      .populate('items.itemId', 'itemsName itemsPrice');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (!['admin', 'employee'].includes(req.user.role) && order.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update order status (admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'paid', 'preparing', 'ready', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete order (admin)
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
