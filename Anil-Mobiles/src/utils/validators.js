export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export function validateProductForm(data) {
  const errors = {};

  if (!data.name?.trim()) errors.name = "Product name is required.";
  if (!data.category) errors.category = "Category is required.";
  if (!data.price || Number(data.price) <= 0)
    errors.price = "Enter a valid price.";

  return errors;
}

export function validateOfferForm(data) {
  const errors = {};

  if (!data.productId) errors.productId = "Select a product.";
  if (!data.title?.trim()) errors.title = "Title is required.";
  if (!data.offerPrice || Number(data.offerPrice) <= 0)
    errors.offerPrice = "Enter a valid offer price.";
  if (!data.startDateTime)
    errors.startDateTime = "Start date is required.";
  if (!data.expiryDateTime)
    errors.expiryDateTime = "End date is required.";
  if (
    data.startDateTime &&
    data.expiryDateTime &&
    new Date(data.expiryDateTime) <= new Date(data.startDateTime)
  ) {
    errors.expiryDateTime = "End date must be after start date.";
  }

  return errors;
}

export function validateSettingsForm(data) {
  const errors = {};

  if (!data.shopName?.trim()) errors.shopName = "Shop name is required.";
  if (!data.phone?.trim()) errors.phone = "Phone number is required.";
  if (!data.address?.trim()) errors.address = "Address is required.";

  return errors;
}