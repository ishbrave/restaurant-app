const Payment = require('../models/Payment');
const Order = require('../models/Order');

// Make payment against an order (customer)
exports.createPayment = async (req, res) => {
  try {
    const { orderId, amountPaid, method } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (amountPaid < order.total) {
      return res.status(400).json({ message: 'Amount paid is less than order total' });
    }

    const payment = new Payment({ orderId, amountPaid, method, status: 'completed' });
    await payment.save();

    order.status = 'paid';
    await order.save();

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get payments (customer-owned or admin)
exports.getPayments = async (req, res) => {
  try {
    let payments;
    if (req.user.role === 'admin') {
      payments = await Payment.find().populate('orderId');
    } else {
      const orders = await Order.find({ userId: req.user.id }).select('_id');
      const orderIds = orders.map((order) => order._id);
      payments = await Payment.find({ orderId: { $in: orderIds } }).populate('orderId');
    }
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get payment by id
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('orderId');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (req.user.role !== 'admin' && payment.orderId.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete payment (admin)
exports.deletePayment = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    res.json({ message: 'Payment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
