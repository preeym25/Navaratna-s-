import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Menu from '../models/Menu.js';
import Customer from '../models/Customer.js';

/**
 * @desc   Create new order with server-side authoritative price calculation & validation
 * @route  POST /api/orders
 */
export const createOrder = async (req, res, next) => {
  try {
    const {
      customer: customerObj,
      customerName,
      mobileNumber,
      deliveryAddress,
      items,
      idempotencyKey
    } = req.body;

    // 1. Resolve & validate customer input
    const name = (customerObj?.name || customerName || '').trim();
    const phone = (customerObj?.mobileNumber || mobileNumber || '').trim();
    const address = (customerObj?.address || deliveryAddress || '').trim();

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required and must be at least 2 characters long'
      });
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'A valid 10-digit mobile number is required'
      });
    }

    if (!address || address.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required and must be at least 8 characters long'
      });
    }

    // 2. Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one food item'
      });
    }

    // 3. Check for idempotency to prevent duplicate orders
    if (idempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey }).populate('customer');
      if (existingOrder) {
        return res.status(200).json({
          success: true,
          message: 'Order already processed (idempotent submission)',
          data: existingOrder
        });
      }
    }

    // 4. Validate item IDs and quantities, and fetch authoritative prices from MongoDB
    const validatedOrderItems = [];
    let authoritativeSubtotal = 0;

    for (const item of items) {
      const menuItemId = item.menuItemId || item.id || item._id;
      const quantity = Number(item.quantity);

      if (!menuItemId || !mongoose.Types.ObjectId.isValid(menuItemId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid menu item identifier: ${menuItemId || 'undefined'}`
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for item ${menuItemId}. Must be a positive integer (min 1).`
        });
      }

      // Fetch authentic item directly from database
      const dbMenuItem = await Menu.findById(menuItemId);
      if (!dbMenuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item with ID ${menuItemId} does not exist in the restaurant menu`
        });
      }

      if (dbMenuItem.isAvailable === false) {
        return res.status(400).json({
          success: false,
          message: `Dish "${dbMenuItem.name}" is currently unavailable for order`
        });
      }

      // Authoritative item calculation (never trust client price)
      const unitPrice = dbMenuItem.price;
      const itemSubtotal = unitPrice * quantity;
      authoritativeSubtotal += itemSubtotal;

      validatedOrderItems.push({
        menuItem: dbMenuItem._id,
        name: dbMenuItem.name, // snapshot
        price: unitPrice,       // snapshot
        quantity,
        subtotal: itemSubtotal
      });
    }

    // 5. Authoritative bill breakdown calculation
    const taxAmount = Math.round(authoritativeSubtotal * 0.05); // 5% GST
    const deliveryFee = authoritativeSubtotal >= 499 ? 0 : 40; // Free delivery >= ₹499
    const authoritativeTotal = authoritativeSubtotal + taxAmount + deliveryFee;

    // 6. Find or create customer profile
    let customerDoc = await Customer.findOne({ mobileNumber: cleanPhone });
    if (customerDoc) {
      customerDoc.name = name;
      customerDoc.address = address;
      await customerDoc.save();
    } else {
      customerDoc = await Customer.create({
        name,
        mobileNumber: cleanPhone,
        address
      });
    }

    // 7. Generate friendly unique order reference
    const timestampSuffix = Date.now().toString().slice(-6);
    const randomSalt = Math.floor(10 + Math.random() * 90);
    const orderId = `NAV-${timestampSuffix}${randomSalt}`;

    // 8. Create and save order document
    const order = await Order.create({
      orderId,
      customer: customerDoc._id,
      customerSnapshot: {
        name,
        mobileNumber: cleanPhone,
        address
      },
      items: validatedOrderItems,
      itemsSubtotal: authoritativeSubtotal,
      taxAmount,
      deliveryFee,
      totalAmount: authoritativeTotal,
      status: 'Pending',
      idempotencyKey: idempotencyKey || undefined
    });

    res.status(201).json({
      success: true,
      message: 'Royal order successfully placed and confirmed with the kitchen',
      data: {
        orderId: order.orderId,
        id: order._id,
        customerName: name,
        mobileNumber: cleanPhone,
        deliveryAddress: address,
        items: order.items.map((i) => ({
          menuItemId: i.menuItem,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          subtotal: i.subtotal
        })),
        itemsSubtotal: order.itemsSubtotal,
        taxAmount: order.taxAmount,
        deliveryFee: order.deliveryFee,
        totalAmount: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get all orders
 * @route  GET /api/orders
 */
export const getOrders = async (req, res, next) => {
  try {
    const { status, limit = 50 } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name mobileNumber address')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single order by ID or orderId
 * @route  GET /api/orders/:id
 */
export const getOrderById = async (req, res, next) => {
  try {
    const identifier = req.params.id;
    let order;

    if (mongoose.Types.ObjectId.isValid(identifier)) {
      order = await Order.findById(identifier).populate('customer', 'name mobileNumber address');
    } else {
      order = await Order.findOne({ orderId: identifier }).populate('customer', 'name mobileNumber address');
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order not found with reference: ${identifier}`
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update order status
 * @route  PUT /api/orders/:id/status
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status "${status}". Allowed values: ${allowedStatuses.join(', ')}`
      });
    }

    const identifier = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? { _id: identifier }
      : { orderId: identifier };

    const order = await Order.findOneAndUpdate(
      query,
      { status },
      { new: true, runValidators: true }
    ).populate('customer', 'name mobileNumber address');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order not found with identifier: ${identifier}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to "${status}"`,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete order
 * @route  DELETE /api/orders/:id
 */
export const deleteOrder = async (req, res, next) => {
  try {
    const identifier = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? { _id: identifier }
      : { orderId: identifier };

    const order = await Order.findOneAndDelete(query);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order not found with identifier: ${identifier}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: { orderId: order.orderId, id: order._id }
    });
  } catch (error) {
    next(error);
  }
};
