const express = require('express');
const { login, register, seedAdmin } = require('../controllers/authController');
const {
  getItems,
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orderController');
const {
  createPayment,
  getPayments,
  getPaymentById,
  deletePayment,
} = require('../controllers/paymentController');
const { getDashboard, getUsers, updateUserRole } = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');
const staff = require('../middleware/staffMiddleware');
const { upload, processUploadedFile } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Auth routes
router.post('/auth/login', login);
router.post('/auth/register', register);
router.post('/auth/seed-admin', seedAdmin);

// Item routes
router.get('/items', getItems);
router.get('/admin/items', auth, admin, getAllItems);
router.get('/items/:id', getItemById);
router.post('/items', auth, admin, upload.single('image'), processUploadedFile, createItem);
router.put('/items/:id', auth, admin, upload.single('image'), processUploadedFile, updateItem);
router.delete('/items/:id', auth, admin, deleteItem);

// Order routes
router.get('/orders', auth, getOrders);
router.get('/orders/:id', auth, getOrderById);
router.post('/orders', auth, createOrder);
router.patch('/orders/:id/status', auth, staff, updateOrderStatus);
router.delete('/orders/:id', auth, admin, deleteOrder);

// Payment routes
router.get('/payments', auth, getPayments);
router.get('/payments/:id', auth, getPaymentById);
router.post('/payments', auth, createPayment);
router.delete('/payments/:id', auth, admin, deletePayment);

// Admin dashboard route
router.get('/admin/dashboard', auth, admin, getDashboard);
router.get('/admin/users', auth, admin, getUsers);
router.patch('/admin/users/:id/role', auth, admin, updateUserRole);

module.exports = router;
