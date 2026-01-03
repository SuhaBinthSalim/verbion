import Address from '../models/addressModel.js';
export const addressPage = async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id });
  res.render('user/addresses', { addresses, layout:'layouts/userLayout' });
  
};

export const addAddress = async (req, res) => {
  try {
    const data = req.body;

    // Convert checkbox to boolean
    const isDefault = data.isDefault === 'on';

    // Count existing addresses
    const addressCount = await Address.countDocuments({
      userId: req.user._id
    });

    // If first address OR explicitly set as default
    if (isDefault || addressCount === 0) {
      await Address.updateMany(
        { userId: req.user._id },
        { isDefault: false }
      );
    }

    await Address.create({
      userId: req.user._id,
      fullName: data.fullName,
      houseNo: data.houseNo,
      city: data.city,
      district: data.district,
      state: data.state,
      pincode: data.pincode,
      mobile: data.mobile,
      alternateMobile: data.alternateMobile,
      landmark: data.landmark,
      addressType: data.addressType,
      isDefault: isDefault || addressCount === 0
    });

    req.flash('success', 'Address added successfully');
    console.log('address  created')
    res.redirect('/addresses');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to add address');
    console.log(err,"failed  to  crete  address")
    res.redirect('/addresses');
  }
};


export const deleteAddress = async (req, res) => {
  console.log('req  got hit')
    const  isDefault = await Address.exists({ isDefault: true });
    if(!isDefault){
  await Address.deleteOne({
    _id: req.params.id,
    userId: req.user._id
  });
   res.redirect('/addresses');
}
req.flash('the  default  address  cannot  be  deleted ')
 
};

/* GET EDIT PAGE */
export const editAddressPage = async (req, res) => {
  const address = await Address.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!address) {
    req.flash('error', 'Address not found');
    return res.redirect('/addresses');
  }

  res.render('user/editAddress', { address, layout:'layouts/userLayout'});
};

/* POST UPDATE */
export const updateAddress = async (req, res) => {
  const addressId = req.params.id;

  const address = await Address.findOne({
    _id: addressId,
    userId: req.user._id
  });

  if (!address) {
    req.flash('error', 'Address not found');
    return res.redirect('/addresses');
  }

  // If new default → unset old default
  if (req.body.isDefault === 'on') {
    await Address.updateMany(
      { userId: req.user._id },
      { isDefault: false }
    );
  }

  await Address.findByIdAndUpdate(addressId, {
    ...req.body,
    isDefault: req.body.isDefault === 'on'
  });

  req.flash('success', 'Address updated');
  res.redirect('/addresses');
};
export const setDefaultAddress = async (req, res) => {
  const userId = req.user._id;
  const addressId = req.params.id;

  // Remove default from all user addresses
  await Address.updateMany(
    { userId },
    { $set: { isDefault: false } }
  );

  // Set selected address as default
  await Address.findByIdAndUpdate(addressId, {
    isDefault: true
  });

  res.redirect('/addresses');
};

