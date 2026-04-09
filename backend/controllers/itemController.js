const Item = require('../models/Items');

// Get all available menu items (customer view)
exports.getItems = async (req, res) => {
  try {
    const items = await Item.find({ available: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all menu items for admin management
exports.getAllItems = async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single item by ID
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create item (admin) - with image upload
exports.createItem = async (req, res) => {
  try {
    const { itemsName, itemsDescription, itemsPrice, available } = req.body;
    const image = req.file?.path || null;
    const imageId = req.file?.filename || null;

    const exists = await Item.findOne({ itemsName });
    if (exists) return res.status(400).json({ message: 'Item name already exists' });

    const item = new Item({
      itemsName,
      itemsDescription,
      itemsPrice: Number(itemsPrice),
      available: available === 'true' || available === true,
      category: req.body.category || 'Burgers',
      image,
      imageId,
    });

    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update item (admin)
exports.updateItem = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if ('available' in updateData) {
      updateData.available = updateData.available === 'true' || updateData.available === true;
    }

    if (req.file) {
      updateData.image = req.file.path;
      updateData.imageId = req.file.filename;
    }

    const item = await Item.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete item (admin)
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
