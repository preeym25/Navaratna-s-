import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
      maxlength: [100, 'Dish name cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Dish description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be a positive number']
    },
    image: {
      type: String,
      required: [true, 'Image URL or path is required'],
      trim: true
    },
    category: {
      type: String,
      default: 'Signature Curries',
      trim: true,
      index: true
    },
    prepTime: {
      type: String,
      default: '15-20 mins',
      trim: true
    },
    isVeg: {
      type: Boolean,
      default: true
    },
    isChefSpecial: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    collection: 'menu',
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual id property for frontend compatibility
menuSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Text search index on name and description
menuSchema.index({ name: 'text', description: 'text' });

const Menu = mongoose.model('Menu', menuSchema);
export default Menu;
