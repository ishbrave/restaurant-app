import { useState, useEffect } from 'react';
import { PackagePlus, UtensilsCrossed } from 'lucide-react';
import { adminService, itemService } from '../services/api';
import { formatCurrency } from '../utils/currency';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    itemsName: '',
    itemsDescription: '',
    itemsPrice: '',
    available: true,
    category: 'Burgers',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const categories = ['Burgers', 'Pizza', 'Salads', 'Mexican', 'Japanese', 'Italian', 'Seafood', 'Desserts'];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await adminService.getItems();
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading products:', error);
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setFormData({
      itemsName: product.itemsName || '',
      itemsDescription: product.itemsDescription || '',
      itemsPrice: product.itemsPrice || '',
      available: product.available || false,
      category: product.category || 'Burgers',
    });
    setPreview(product.image || null);
    setShowForm(true);
  };

  const resetForm = () => {
    setSelectedProduct(null);
    setFormData({
      itemsName: '',
      itemsDescription: '',
      itemsPrice: '',
      available: true,
      category: 'Burgers',
    });
    setFile(null);
    setPreview(null);
    setShowForm(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    try {
      const formDataObj = new FormData();
      formDataObj.append('itemsName', formData.itemsName);
      formDataObj.append('itemsDescription', formData.itemsDescription);
      formDataObj.append('itemsPrice', parseFloat(formData.itemsPrice));
      formDataObj.append('available', formData.available);
      formDataObj.append('category', formData.category);

      if (file) {
        formDataObj.append('image', file);
      }

      if (selectedProduct) {
        await itemService.updateItem(selectedProduct._id, formDataObj);
      } else {
        await itemService.createItem(formDataObj);
      }

      loadProducts();
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error.response?.data || error.message || error);
      alert('Product update failed. Check console for error details.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await itemService.deleteItem(id);
        loadProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading products...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Products</h1>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setSelectedProduct(null);
              setFormData({
                itemsName: '',
                itemsDescription: '',
                itemsPrice: '',
                available: true,
                category: 'Burgers',
              });
              setFile(null);
              setPreview(null);
              setShowForm(true);
            }
          }}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg inline-flex items-center gap-2"
        >
          {!showForm && <PackagePlus className="h-4 w-4" />}
          {showForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">{selectedProduct ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Product Name"
              value={formData.itemsName}
              onChange={(e) => setFormData({ ...formData, itemsName: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <textarea
              placeholder="Description"
              value={formData.itemsDescription}
              onChange={(e) => setFormData({ ...formData, itemsDescription: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />
            <input
              type="number"
              placeholder="Price (Frw)"
              step="1"
              min="0"
              value={formData.itemsPrice}
              onChange={(e) => setFormData({ ...formData, itemsPrice: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded-lg mt-2"
                />
              )}
            </div>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="ml-2">Available</span>
            </label>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
            >
              {selectedProduct ? 'Update Product' : 'Add Product'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product._id}
            className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition"
          >
            {product.image ? (
              <img
                src={product.image}
                alt={product.itemsName}
                className="w-full h-40 object-cover"
              />
            ) : (
              <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
                <UtensilsCrossed className="h-10 w-10 text-gray-400" />
              </div>
            )}

            <div className="p-4">
              <h3 className="font-bold text-lg text-gray-900">{product.itemsName}</h3>
              <p className="text-sm text-gray-600 mt-2">{product.itemsDescription}</p>
              <p className="text-lg font-bold text-orange-600 mt-2">
                {formatCurrency(product.itemsPrice)}
              </p>
              <span className={`inline-block text-xs font-medium px-2 py-1 rounded mt-2 ${
                product.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {product.available ? 'Available' : 'Unavailable'}
              </span>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleEditProduct(product)}
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                >
                  Edit
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProduct(product._id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
