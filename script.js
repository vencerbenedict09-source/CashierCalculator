// This array keeps the products and their prices while the page is open.
const products = [];

const newProductNameInput = document.getElementById("new-product-name");
const addProductButton = document.getElementById("add-product-button");
const addProductMessage = document.getElementById("add-product-message");
const adminProductSelect = document.getElementById("admin-product-select");
const adminProductPriceInput = document.getElementById("admin-product-price");
const savePriceButton = document.getElementById("save-price-button");
const priceMessage = document.getElementById("price-message");
const transactionProductSelect = document.getElementById("transaction-product-select");

// Add the same products to both dropdowns so they stay in sync.
function updateProductDropdowns() {
  adminProductSelect.innerHTML = '<option value="">Select a product</option>';
  transactionProductSelect.innerHTML = '<option value="">Select a product</option>';

  for (let i = 0; i < products.length; i++) {
    const adminOption = document.createElement("option");
    adminOption.value = products[i].name;
    adminOption.textContent = products[i].name;
    adminProductSelect.appendChild(adminOption);

    const transactionOption = document.createElement("option");
    transactionOption.value = products[i].name;
    transactionOption.textContent = products[i].name;
    transactionProductSelect.appendChild(transactionOption);
  }
}

// Save a new product name in the array and refresh both product lists.
addProductButton.addEventListener("click", function () {
  const productName = newProductNameInput.value.trim();

  if (productName === "") {
    addProductMessage.textContent = "Please enter a product name.";
    return;
  }

  // Avoid adding the same product name more than once.
  for (let i = 0; i < products.length; i++) {
    if (products[i].name.toLowerCase() === productName.toLowerCase()) {
      addProductMessage.textContent = "This product has already been added.";
      return;
    }
  }

  products.push({ name: productName, price: null });
  updateProductDropdowns();

  // Select the new product so its price can be entered next.
  adminProductSelect.value = productName;
  adminProductPriceInput.value = "";
  transactionProductSelect.value = productName;
  showSelectedProductPrice();
  newProductNameInput.value = "";
  addProductMessage.textContent = productName + " was added.";
  priceMessage.textContent = "";
});

// Show the saved price when a product is chosen in the Admin dropdown.
adminProductSelect.addEventListener("change", function () {
  const selectedProductName = adminProductSelect.value;
  let selectedProduct = null;

  for (let i = 0; i < products.length; i++) {
    if (products[i].name === selectedProductName) {
      selectedProduct = products[i];
    }
  }

  if (selectedProduct === null) {
    adminProductPriceInput.value = "";
    return;
  }

  if (selectedProduct.price === null) {
    adminProductPriceInput.value = "";
  } else {
    adminProductPriceInput.value = selectedProduct.price;
  }
});

// Check the price before saving it to the selected product.
savePriceButton.addEventListener("click", function () {
  const selectedProductName = adminProductSelect.value;
  const productPrice = Number(adminProductPriceInput.value);

  if (selectedProductName === "") {
    priceMessage.textContent = "Please choose a product first.";
    return;
  }

  if (adminProductPriceInput.value.trim() === "" || !Number.isFinite(productPrice) || productPrice <= 0) {
    priceMessage.textContent = "Enter a valid price greater than 0.";
    return;
  }

  for (let i = 0; i < products.length; i++) {
    if (products[i].name === selectedProductName) {
      products[i].price = productPrice;
      priceMessage.textContent = "Price saved for " + products[i].name + ".";
      showSelectedProductPrice();
      return;
    }
  }
});

// These variables keep track of the current cart and selected quantity.
let cartItems = [];
let selectedQuantity = 1;

const transactionMessage = document.getElementById("transaction-message");
const itemPriceInput = document.getElementById("item-price");
const quantityDisplay = document.getElementById("quantity-display");
const unitButton = document.getElementById("unit-button");
const addToCartButton = document.getElementById("add-to-cart-button");
const newTransactionButton = document.getElementById("new-transaction-button");
const transactionItemsList = document.getElementById("transaction-items");
const cartTotalDisplay = document.getElementById("cart-total");
const payButton = document.getElementById("pay-button");
const paymentResult = document.getElementById("payment-result");
const receiptContent = document.getElementById("receipt-content");

// Find a product by its name in the Admin product array.
function findProduct(productName) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].name === productName) {
      return products[i];
    }
  }

  return null;
}

// Show the saved unit price for the product selected in the transaction.
function showSelectedProductPrice() {
  const selectedProduct = findProduct(transactionProductSelect.value);

  if (selectedProduct === null || !Number.isFinite(selectedProduct.price) || selectedProduct.price <= 0) {
    itemPriceInput.value = "";
    return;
  }

  itemPriceInput.value = selectedProduct.price.toFixed(2);
}

transactionProductSelect.addEventListener("change", function () {
  showSelectedProductPrice();
  transactionMessage.textContent = "";
});

// The number buttons choose a quantity from 1 to 9 units.
for (let number = 1; number <= 9; number++) {
  const quantityButton = document.getElementById("quantity-" + number);

  quantityButton.addEventListener("click", function () {
    selectedQuantity = Number(quantityButton.dataset.quantity);
    quantityDisplay.textContent = "Selected quantity: " + selectedQuantity + " " + (selectedQuantity === 1 ? "unit" : "units");
  });
}

// The Unit button confirms the quantity currently shown on the page.
unitButton.addEventListener("click", function () {
  quantityDisplay.textContent = selectedQuantity + " " + (selectedQuantity === 1 ? "unit" : "units") + " selected.";
});

// Rebuild the cart list and total after an item is added or a sale is reset.
function updateCartDisplay() {
  transactionItemsList.innerHTML = "";
  let cartTotal = 0;

  if (cartItems.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No items added yet.";
    transactionItemsList.appendChild(emptyMessage);
  }

  for (let i = 0; i < cartItems.length; i++) {
    const cartItem = cartItems[i];
    const lineTotal = cartItem.price * cartItem.quantity;
    const itemRow = document.createElement("li");

    itemRow.textContent = cartItem.name + " - " + cartItem.quantity + " x $" + cartItem.price.toFixed(2) + " = $" + lineTotal.toFixed(2);
    transactionItemsList.appendChild(itemRow);
    cartTotal += lineTotal;
  }

  cartTotalDisplay.textContent = "Cart total: $" + cartTotal.toFixed(2);
}

// Clear payment details whenever the cart changes so an old receipt is not shown.
function clearPaymentAndReceipt() {
  paymentResult.innerHTML = "";
  receiptContent.innerHTML = "";

  const emptyReceiptMessage = document.createElement("p");
  emptyReceiptMessage.className = "empty-message";
  emptyReceiptMessage.textContent = "No transaction to display yet.";
  receiptContent.appendChild(emptyReceiptMessage);
}

// Add the selected product and quantity if the product has a saved price.
addToCartButton.addEventListener("click", function () {
  const selectedProduct = findProduct(transactionProductSelect.value);

  if (selectedProduct === null) {
    transactionMessage.textContent = "Please choose a product first.";
    return;
  }

  if (!Number.isFinite(selectedProduct.price) || selectedProduct.price <= 0) {
    transactionMessage.textContent = "Set a valid price for this product in Admin first.";
    return;
  }

  if (selectedQuantity < 1 || selectedQuantity > 9) {
    transactionMessage.textContent = "Choose between 1 and 9 units.";
    return;
  }

  // Count this product's current units so separate additions cannot exceed nine.
  let quantityAlreadyInCart = 0;
  for (let i = 0; i < cartItems.length; i++) {
    if (cartItems[i].name === selectedProduct.name) {
      quantityAlreadyInCart += cartItems[i].quantity;
    }
  }

  if (quantityAlreadyInCart + selectedQuantity > 9) {
    transactionMessage.textContent = "A product can have at most 9 units in one transaction.";
    return;
  }

  cartItems.push({
    name: selectedProduct.name,
    price: selectedProduct.price,
    quantity: selectedQuantity
  });

  clearPaymentAndReceipt();
  updateCartDisplay();
  transactionMessage.textContent = selectedProduct.name + " added to the cart.";
});

// Start with an empty cart and reset the quantity for a new transaction.
newTransactionButton.addEventListener("click", function () {
  cartItems = [];
  selectedQuantity = 1;
  transactionProductSelect.value = "";
  itemPriceInput.value = "";
  quantityDisplay.textContent = "Selected quantity: 1 unit";
  clearPaymentAndReceipt();

  transactionMessage.textContent = "New transaction started.";
  updateCartDisplay();
});

// Add one line of text to a section of the page.
function addReceiptLine(parentElement, text, className) {
  const line = document.createElement("p");
  line.textContent = text;

  if (className !== "") {
    line.className = className;
  }

  parentElement.appendChild(line);
}

// Calculate the subtotal, tax, and final total for all products in the cart.
function calculatePaymentTotals() {
  let subtotal = 0;

  for (let i = 0; i < cartItems.length; i++) {
    subtotal += cartItems[i].price * cartItems[i].quantity;
  }

  const tax = subtotal * 0.05;
  const grandTotal = subtotal + tax;

  return { subtotal: subtotal, tax: tax, grandTotal: grandTotal };
}

// Create a receipt with the date, each cart item, and the payment totals.
function createReceipt(totals) {
  receiptContent.innerHTML = "";

  const receiptDate = new Date().toLocaleString();
  addReceiptLine(receiptContent, "Date and time: " + receiptDate, "");

  const itemsHeading = document.createElement("h3");
  itemsHeading.textContent = "Purchased Products";
  receiptContent.appendChild(itemsHeading);

  for (let i = 0; i < cartItems.length; i++) {
    const cartItem = cartItems[i];
    const lineTotal = cartItem.price * cartItem.quantity;
    const itemDetails = cartItem.name + " - $" + cartItem.price.toFixed(2) + " each x " + cartItem.quantity + " = $" + lineTotal.toFixed(2);
    addReceiptLine(receiptContent, itemDetails, "receipt-item");
  }

  addReceiptLine(receiptContent, "Subtotal: $" + totals.subtotal.toFixed(2), "");
  addReceiptLine(receiptContent, "Tax (5%): $" + totals.tax.toFixed(2), "");
  addReceiptLine(receiptContent, "Grand total: $" + totals.grandTotal.toFixed(2), "payment-grand-total");
}

// Pay for the cart, display the totals, and show its receipt.
payButton.addEventListener("click", function () {
  if (cartItems.length === 0) {
    transactionMessage.textContent = "Add at least one product before paying.";
    paymentResult.innerHTML = "";
    return;
  }

  const totals = calculatePaymentTotals();
  paymentResult.innerHTML = "";
  addReceiptLine(paymentResult, "Subtotal: $" + totals.subtotal.toFixed(2), "");
  addReceiptLine(paymentResult, "Tax (5%): $" + totals.tax.toFixed(2), "");
  addReceiptLine(paymentResult, "Grand total: $" + totals.grandTotal.toFixed(2), "payment-grand-total");

  createReceipt(totals);
  transactionMessage.textContent = "Payment complete. Your receipt is ready.";
});

// Show the starting empty cart total when the page first opens.
updateCartDisplay();
