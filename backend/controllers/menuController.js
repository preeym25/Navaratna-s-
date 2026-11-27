import Menu from '../models/Menu.js';

/**
 * @desc   Get all menu items
 * @route  GET /api/menu
 */
export const getMenuItems = async (req, res, next) => {
  try {
    const { category, search, availableOnly } = req.query;
    const filter = {};

    if (availableOnly === 'true') {
      filter.isAvailable = true;
    }

    if (category && category !== 'All Dishes') {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Menu.find(filter).sort({ createdAt: 1 });
    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single menu item by ID
 * @route  GET /api/menu/:id
 */
export const getMenuItemById = async (req, res, next) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Menu item not found with ID: ${req.params.id}`
      });
    }
    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create new menu item
 * @route  POST /api/menu
 */
export const createMenuItem = async (req, res, next) => {
  try {
    const { name, description, price, image, category, prepTime, isVeg, isChefSpecial, rating, isAvailable } = req.body;

    const item = await Menu.create({
      name,
      description,
      price,
      image,
      category,
      prepTime,
      isVeg,
      isChefSpecial,
      rating,
      isAvailable
    });

    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update existing menu item
 * @route  PUT /api/menu/:id
 */
export const updateMenuItem = async (req, res, next) => {
  try {
    const item = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Menu item not found with ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Menu item updated successfully',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete menu item
 * @route  DELETE /api/menu/:id
 */
export const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await Menu.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Menu item not found with ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully',
      data: { id: req.params.id }
    });
  } catch (error) {
    next(error);
  }
};
