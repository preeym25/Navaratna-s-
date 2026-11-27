import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [2, 'Customer name must be at least 2 characters long'],
      maxlength: [80, 'Customer name cannot exceed 80 characters']
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      validate: {
        validator: function (v) {
          // Standard 10-digit Indian mobile number format validation
          return /^[0-9]{10}$/.test(v.replace(/\D/g, ''));
        },
        message: props => `${props.value} is not a valid 10-digit mobile number`
      },
      index: true
    },
    address: {
      type: String,
      required: [true, 'Delivery address is required'],
      trim: true,
      minlength: [8, 'Delivery address must be at least 8 characters long'],
      maxlength: [300, 'Delivery address cannot exceed 300 characters']
    }
  },
  {
    collection: 'customers',
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

customerSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
