let cart = JSON.parse(localStorage.getItem("orgoCart") || "[]");

/* ADD TO CART */
function addToCart(name, price, code) {
  const stock = (window._shopInventory && window._shopInventory[code] !== undefined)
    ? window._shopInventory[code]
    : 9999; // fallback: allow if inventory not loaded yet

  let found = cart.find(p => p.code === code);
  const currentQty = found ? found.qty : 0;

  if (currentQty >= stock) {
    alert(`Sorry! Only ${stock} unit${stock !== 1 ? 's' : ''} of this product are available.`);
    return;
  }

  if (found) {
    found.qty++;
  } else {
    cart.push({ name, code, price, qty: 1 });
  }
  saveCart();
}

/* CHANGE QTY */
function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
}

/* REMOVE ITEM */
function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
}

/* SAVE CART */
function saveCart() {
  localStorage.setItem("orgoCart", JSON.stringify(cart));
  renderCart();
  updateNavCartBadge();
}

/* MINIMIZE/EXPAND CART TOGGLE */
function minimizeCart() {
  let panel = document.getElementById("cartPanel");
  if (panel) {
    panel.classList.toggle("minimized");
    
    // Change minimize button icon
    let minBtn = document.querySelector(".minimize-btn");
    if (minBtn) {
      if (panel.classList.contains("minimized")) {
        minBtn.innerHTML = "+";
      } else {
        minBtn.innerHTML = "−";
      }
    }
  }
}

/* CLOSE CART - CLEARS ALL ITEMS (NO CONFIRMATION) */
function closeCart() {
  // Clear the cart array
  cart = [];
  
  // Clear localStorage
  localStorage.removeItem("orgoCart");
  
  // Hide the cart panel
  let panel = document.getElementById("cartPanel");
  if (panel) {
    panel.classList.add("hidden");
    // Reset initialization flag so cart starts minimized next time
    panel.removeAttribute('data-initialized');
  }
  
  // Update the display
  renderCart();
  updateNavCartBadge();
}

/* CALCULATE TOTAL QUANTITY */
function getTotalQuantity() {
  let total = 0;
  cart.forEach(item => {
    total += item.qty;
  });
  return total;
}

/* CALCULATE TOTAL PRICE */
function getTotalPrice() {
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
  });
  return total;
}

/* RENDER CART */
function renderCart() {
  let panel = document.getElementById("cartPanel");
  let items = document.getElementById("cartItems");
  let totalBox = document.getElementById("cartTotal");
  let qtyBadge = document.getElementById("cartQtyBadge");

  if (!panel || !items || !totalBox) return;

  if (cart.length === 0) {
    panel.classList.add("hidden");
    items.innerHTML = "";
    totalBox.innerText = "Total: Rs.0";
    if (qtyBadge) qtyBadge.innerText = "0";
    return;
  }

  panel.classList.remove("hidden");
  
  // Only set to minimized if it's the first time showing the cart (after being hidden)
  // Check if panel was previously hidden (no minimized class exists yet)
  if (!panel.hasAttribute('data-initialized')) {
    panel.classList.add("minimized");
    panel.setAttribute('data-initialized', 'true');
  }
  // Otherwise, maintain the current state (minimized or expanded)

  let html = "";
  let total = 0;

  cart.forEach((item, i) => {
    let t = item.price * item.qty;
    total += t;

    html += `
      <div class="cart-item">
        <div class="cart-head">
          <b>${item.name}</b>
          <button onclick="removeItem(${i})">✕</button>
        </div>
        Code: ${item.code}<br>
        Rs.${item.price} × ${item.qty} = <b>Rs.${t}</b>
        <div class="qty-box">
          <button onclick="changeQty(${i},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${i},1)">+</button>
        </div>
      </div>
    `;
  });

items.innerHTML = html;
  totalBox.innerText = "Total: Rs." + total;
  
  // Update quantity badge
  if (qtyBadge) {
    qtyBadge.innerText = getTotalQuantity();
  }
  
  // Update mobile nav cart pill
  const pill = document.getElementById('mobileCartPill');
  const pillQty = document.getElementById('mobileCartPillQty');
  const pillTotal = document.getElementById('mobileCartPillTotal');
  if (pill && pillQty && pillTotal) {
    const qty = getTotalQuantity();
    pillQty.textContent = qty;
    pillTotal.textContent = 'Rs.' + total;
    pill.classList.add('has-items');
    // Pop animation on update
    pill.style.transform = 'scale(1.08)';
    setTimeout(() => pill.style.transform = '', 200);
  }
  
  // Update minimize button icon based on current state
  let minBtn = document.querySelector(".minimize-btn");
  if (minBtn && panel.classList.contains("minimized")) {
    minBtn.innerHTML = "+";
  } else if (minBtn) {
    minBtn.innerHTML = "−";
  }
}
// Paste inside your existing renderCart() in cart.js
// OR add separately — runs after every cart update
function updateNavCartBadge() {
  const badge = document.getElementById('navCartBadge');
  if (!badge) return;
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = total;
  badge.style.display = total === 0 ? 'none' : 'flex';
  // Pop animation on update
  badge.style.transform = 'scale(1.4)';
  setTimeout(() => badge.style.transform = 'scale(1)', 200);
}

function openCheckoutModal() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  window.location.href = 'checkout.html';
}

/* CLOSE CHECKOUT MODAL */
function closeCheckoutModal() {
  let modal = document.getElementById("checkoutModal");
  if (modal) {
    modal.classList.remove("active");
    document.body.style.overflow = ""; // Restore scrolling
  }
}

/* CREATE CHECKOUT MODAL */
function createCheckoutModal() {
  let modalHTML = `
    <div id="checkoutModal" class="checkout-modal">
      <div class="checkout-modal-content">
        <div class="checkout-header">
          <h2>🛒 Checkout</h2>
          <button class="modal-close-btn" onclick="closeCheckoutModal()">✕</button>
        </div>
        
        <div class="checkout-body">
          <!-- Customer Details Form -->
          <div class="checkout-section">
            <h3>📋 Customer Details</h3>
            <form id="checkoutForm" onsubmit="return false;">
              <div class="form-group">
                <label for="customerName">Full Name *</label>
                <input type="text" id="customerName" required placeholder="Enter your full name">
              </div>
              
              <div class="form-group">
                <label for="customerEmail">Email Address *</label>
                <input type="email" id="customerEmail" required placeholder="your@email.com">
              </div>
              
              <div class="form-group">
                <label for="customerPhone">Phone Number *</label>
                <input type="tel" id="customerPhone" required placeholder="+94 71 234 5678">
              </div>
              
              <div class="form-group">
                <label for="customerAddress">Delivery Address *</label>
                <textarea id="customerAddress" required placeholder="Street address, City, Postal Code" rows="3"></textarea>
              </div>
              
              <div class="form-group">
                <label for="customerNotes">Order Notes (Optional)</label>
                <textarea id="customerNotes" placeholder="Any special instructions..." rows="2"></textarea>
              </div>
            </form>
          </div>
          
          <!-- Order Summary -->
          <div class="checkout-section order-summary-section">
            <h3>📦 Order Summary</h3>
            <div id="orderSummaryItems"></div>
            <div class="summary-totals">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span id="summarySubtotal">Rs. 0</span>
              </div>
              <div class="summary-row">
                <span>Delivery:</span>
                <span id="summaryDelivery">Rs. 300</span>
              </div>
              <div class="summary-row total-row">
                <span>Total:</span>
                <span id="summaryTotal">Rs. 0</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="checkout-footer">
          <button class="btn-secondary" onclick="closeCheckoutModal()">← Back to Cart</button>
          <button class="btn-primary" onclick="proceedToPayment()">Proceed to Payment →</button>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

/* UPDATE ORDER SUMMARY */
function updateOrderSummary() {
  let summaryDiv = document.getElementById("orderSummaryItems");
  if (!summaryDiv) return;
  
  let html = "";
  let subtotal = 0;
  
  cart.forEach(item => {
    let itemTotal = item.price * item.qty;
    subtotal += itemTotal;
    
    html += `
      <div class="summary-item">
        <span class="item-name">${item.name} <small>(${item.code})</small></span>
        <span class="item-qty">× ${item.qty}</span>
        <span class="item-price">Rs. ${itemTotal}</span>
      </div>
    `;
  });
  
  summaryDiv.innerHTML = html;
  
  // Update totals
  let delivery = 300; // Fixed delivery charge
  let total = subtotal + delivery;
  
  document.getElementById("summarySubtotal").innerText = "Rs. " + subtotal;
  document.getElementById("summaryDelivery").innerText = "Rs. " + delivery;
  document.getElementById("summaryTotal").innerText = "Rs. " + total;
}

/* PROCEED TO PAYMENT */
function proceedToPayment() {
  // Get form values
  let name = document.getElementById("customerName").value.trim();
  let email = document.getElementById("customerEmail").value.trim();
  let phone = document.getElementById("customerPhone").value.trim();
  let address = document.getElementById("customerAddress").value.trim();
  let notes = document.getElementById("customerNotes").value.trim();
  
  // Validate required fields
  if (!name || !email || !phone || !address) {
    alert("Please fill in all required fields!");
    return;
  }
  
  // Store customer info in localStorage
  let customerInfo = {
    name: name,
    email: email,
    phone: phone,
    address: address,
    notes: notes
  };
  localStorage.setItem("customerInfo", JSON.stringify(customerInfo));
  
  // Calculate totals
  let subtotal = getTotalPrice();
  let delivery = 300;
  let total = subtotal + delivery;
  
  // Save order to server
  saveOrderToServer(customerInfo, total);
  
  // Show payment options
  showPaymentOptions(total);
}

/* SAVE ORDER TO SERVER */
function saveOrderToServer(customerInfo, total) {
  console.log("Saving order:", { cart, customerInfo, total });
  
  fetch("/orgolanka/save_order.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      cart: cart,
      customer: customerInfo,
      total: total,
      timestamp: new Date().toISOString()
    })
  })
    .then(res => res.text())
    .then(data => console.log("SERVER:", data))
    .catch(err => console.error("Server error:", err));
}

/* SHOW PAYMENT OPTIONS */
function showPaymentOptions(total) {
  // Close checkout modal
  closeCheckoutModal();
  
  // Create payment modal
  let paymentModalHTML = `
    <div id="paymentModal" class="checkout-modal active">
      <div class="checkout-modal-content payment-modal-content">
        <div class="checkout-header payment-header">
          <button class="modal-back-btn" onclick="backToCheckout()" title="Back to Checkout">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h2>💳 Choose Payment Method</h2>
        </div>
        
        <div class="checkout-body payment-body">
          <div class="payment-total-box">
            <div class="total-label">Total Amount to Pay</div>
            <div class="payment-amount">Rs. ${total.toLocaleString()}</div>
            <div class="total-breakdown">Including delivery charge</div>
          </div>
          
          <div class="payment-methods-grid">
            <!-- Online Payment -->
            <div class="payment-option online-payment" onclick="processOnlinePayment(${total})">
              <div class="payment-option-header">
                <div class="payment-icon-wrapper online-icon">
                  <svg class="payment-svg-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="8" y="16" width="48" height="32" rx="4" fill="#2e7d32" opacity="0.2"/>
                    <rect x="8" y="16" width="48" height="8" rx="4" fill="#2e7d32"/>
                    <rect x="12" y="32" width="16" height="8" rx="2" fill="#2e7d32"/>
                    <circle cx="44" cy="36" r="4" fill="#fdd835"/>
                    <circle cx="52" cy="36" r="4" fill="#f9a825"/>
                  </svg>
                </div>
                <div class="payment-badge recommended">Recommended</div>
              </div>
              <div class="payment-option-content">
                <h4>Online Payment</h4>
                <p>Pay securely with Card or Bank Transfer</p>
                <ul class="payment-features">
                  <li>✓ Instant confirmation</li>
                  <li>✓ Secure & encrypted</li>
                  <li>✓ Multiple payment options</li>
                </ul>
              </div>
              <button class="payment-btn primary-payment-btn">
                <span>Pay Now</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
            
            <!-- Cash on Delivery -->
            <div class="payment-option cod-payment" onclick="processCashOnDelivery()">
              <div class="payment-option-header">
                <div class="payment-icon-wrapper cod-icon">
                  <svg class="payment-svg-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="12" y="20" width="40" height="24" rx="3" fill="#ff9800" opacity="0.2"/>
                    <rect x="14" y="22" width="36" height="20" rx="2" fill="#ff9800"/>
                    <circle cx="32" cy="32" r="6" fill="#fff3e0"/>
                    <text x="32" y="36" font-size="10" fill="#ff9800" text-anchor="middle" font-weight="bold">Rs</text>
                    <path d="M20 16 L26 20 M44 16 L38 20" stroke="#ff9800" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </div>
              </div>
              <div class="payment-option-content">
                <h4>Cash on Delivery</h4>
                <p>Pay when you receive your order</p>
                <ul class="payment-features">
                  <li>✓ No advance payment</li>
                  <li>✓ Pay in cash</li>
                  <li>✓ Inspect before paying</li>
                </ul>
              </div>
              <button class="payment-btn secondary-payment-btn">
                <span>Choose COD</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
            
            <!-- WhatsApp Order -->
            <div class="payment-option whatsapp-payment" onclick="sendCartWhatsApp()">
              <div class="payment-option-header">
                <div class="payment-icon-wrapper whatsapp-icon">
                  <svg class="payment-svg-icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="32" cy="32" r="22" fill="#25d366"/>
                    <path d="M32 16C23.163 16 16 23.163 16 32c0 2.794.719 5.416 1.981 7.697L16 48l8.567-2.05A15.92 15.92 0 0032 48c8.837 0 16-7.163 16-16s-7.163-16-16-16z" fill="#fff"/>
                    <path d="M42 31.5c0 5.523-4.477 10-10 10a9.93 9.93 0 01-4.803-1.235l-3.447.904.935-3.343A9.93 9.93 0 0122 32c0-5.523 4.477-10 10-10s10 4.477 10 10z" fill="#25d366"/>
                    <path d="M28 27h1.5v5.5H28V27zm5 0h1.5l2 3.5V27H38v8h-1.5l-2-3.5V35H33v-8z" fill="#fff" opacity="0.9"/>
                  </svg>
                </div>
              </div>
              <div class="payment-option-content">
                <h4>Order via WhatsApp</h4>
                <p>Send order and arrange payment</p>
                <ul class="payment-features">
                  <li>✓ Direct communication</li>
                  <li>✓ Flexible payment</li>
                  <li>✓ Personal assistance</li>
                </ul>
              </div>
              <button class="payment-btn whatsapp-payment-btn">
                <span>Send to WhatsApp</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <!-- New footer with Cancel button -->
      <div class="payment-footer">
        <button class="btn-cancel" onclick="cancelPayment()">
          Cancel Payment
        </button>
      </div>
      </div>
    </div>
  `;
  
  // Remove existing payment modal if any
  let existingModal = document.getElementById("paymentModal");
  if (existingModal) {
    existingModal.remove();
  }
  
  document.body.insertAdjacentHTML('beforeend', paymentModalHTML);
}

/* BACK TO CHECKOUT */
function backToCheckout() {
  closePaymentModal();
  openCheckoutModal();
}

/* CLOSE PAYMENT MODAL */
function closePaymentModal() {
  let modal = document.getElementById("paymentModal");
  if (modal) {
    modal.remove();
    document.body.style.overflow = "";
  }
}

/* GO BACK TO CHECKOUT FROM PAYMENT MODAL */
function backToCheckout() {
  // Close payment modal
  let paymentModal = document.getElementById("paymentModal");
  if (paymentModal) {
    paymentModal.remove();
  }
  
  // Reopen checkout modal
  let checkoutModal = document.getElementById("checkoutModal");
  if (checkoutModal) {
    checkoutModal.classList.add("active");
    document.body.style.overflow = "hidden";
  } else {
    // If checkout modal doesn't exist, create it
    openCheckoutModal();
  }
}

/* PROCESS ONLINE PAYMENT */
function processOnlinePayment(total) {
  // Get customer info
  let customerInfo = JSON.parse(localStorage.getItem("customerInfo") || "{}");
  
  // Here you would integrate with your payment gateway
  // Examples: PayHere (Sri Lanka), Stripe, PayPal, etc.
  
  alert("Redirecting to secure payment gateway...\nTotal: Rs. " + total);
  
  // Example PayHere integration (uncomment and configure):
  /*
  payhere.startPayment({
    merchant_id: "YOUR_MERCHANT_ID",
    return_url: "https://yoursite.com/payment-success",
    cancel_url: "https://yoursite.com/payment-cancel",
    notify_url: "https://yoursite.com/payment-notify",
    order_id: "ORG" + Date.now(),
    items: cart.map(item => item.name).join(", "),
    amount: total,
    currency: "LKR",
    first_name: customerInfo.name.split(" ")[0],
    last_name: customerInfo.name.split(" ").slice(1).join(" "),
    email: customerInfo.email,
    phone: customerInfo.phone,
    address: customerInfo.address,
    city: "Anuradhapura",
    country: "Sri Lanka"
  });
  */
  
  // For demonstration - you can replace with actual payment gateway
  setTimeout(() => {
    if (confirm("Payment successful! (Demo)\n\nClear cart and send confirmation?")) {
      sendOrderConfirmation();
      clearCartAfterOrder();
    }
  }, 1000);
}

/* PROCESS CASH ON DELIVERY */
function processCashOnDelivery() {
  let customerInfo = JSON.parse(localStorage.getItem("customerInfo") || "{}");
  let subtotal = getTotalPrice();
  let delivery = 300;
  let total = subtotal + delivery;
  
  if (confirm("Confirm Cash on Delivery order?\n\nYou will pay Rs. " + total + " upon delivery.")) {
    // Send email notification to store owner
    sendCODEmailNotification(customerInfo, total);
    
    // Send order confirmation via WhatsApp
    sendOrderConfirmation();
    clearCartAfterOrder();
  }
}

/* SEND COD EMAIL NOTIFICATION TO STORE OWNER */
function sendCODEmailNotification(customerInfo, total) {
  // Prepare order details
  let orderDetails = "ORDER ITEMS:\n\n";
  cart.forEach(item => {
    let itemTotal = item.price * item.qty;
    orderDetails += `${item.name} (${item.code}) × ${item.qty} = Rs.${itemTotal}\n`;
  });
  
  let subtotal = getTotalPrice();
  let delivery = 300;
  
  orderDetails += `\n------------------\n`;
  orderDetails += `Subtotal: Rs.${subtotal}\n`;
  orderDetails += `Delivery: Rs.${delivery}\n`;
  orderDetails += `TOTAL: Rs.${total}\n`;
  orderDetails += `\n------------------\n`;
  orderDetails += `Order Date: ${new Date().toLocaleString()}`;
  
  // Send email using Web3Forms (free service)
  const formData = new FormData();
  formData.append('access_key', 'YOUR_WEB3FORMS_ACCESS_KEY'); // You'll need to get this from web3forms.com
  formData.append('subject', `New COD Order - Rs.${total} - ${customerInfo.name}`);
  formData.append('from_name', 'Orgo Lanka Website');
  formData.append('email', 'orgolankakalhara@gmail.com');
  formData.append('message', `
NEW CASH ON DELIVERY ORDER

CUSTOMER DETAILS:
Name: ${customerInfo.name}
Phone: ${customerInfo.phone}
Email: ${customerInfo.email}
Address: ${customerInfo.address}
${customerInfo.notes ? 'Notes: ' + customerInfo.notes : ''}

${orderDetails}

Payment Method: Cash on Delivery
  `);
  
  // Send the email
  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      console.log('Email notification sent successfully');
    } else {
      console.error('Failed to send email notification');
    }
  })
  .catch(error => {
    console.error('Error sending email:', error);
  });
}

/* SEND ORDER CONFIRMATION */
function sendOrderConfirmation() {
  let customerInfo = JSON.parse(localStorage.getItem("customerInfo") || "{}");
  let subtotal = getTotalPrice();
  let delivery = 300;
  let total = subtotal + delivery;
  
  let message = "🛒 *Orgo Lanka Order Confirmation*\n\n";
  message += `*Customer Details:*\n`;
  message += `Name: ${customerInfo.name}\n`;
  message += `Phone: ${customerInfo.phone}\n`;
  message += `Email: ${customerInfo.email}\n`;
  message += `Address: ${customerInfo.address}\n`;
  if (customerInfo.notes) {
    message += `Notes: ${customerInfo.notes}\n`;
  }
  message += `\n*Order Items:*\n`;
  
  cart.forEach(item => {
    let itemTotal = item.price * item.qty;
    message += `${item.name} (${item.code}) × ${item.qty} = Rs.${itemTotal}\n`;
  });
  
  message += `\n*Summary:*\n`;
  message += `Subtotal: Rs.${subtotal}\n`;
  message += `Delivery: Rs.${delivery}\n`;
  message += `*Total: Rs.${total}*\n`;
  message += `\nOrder Date: ${new Date().toLocaleString()}`;
  
  window.open(
    "https://wa.me/94710729761?text=" + encodeURIComponent(message),
    "_blank"
  );
}

/* CLEAR CART AFTER ORDER */
function clearCartAfterOrder() {
  // Clear cart
  cart = [];
  localStorage.removeItem("orgoCart");
  localStorage.removeItem("customerInfo");
  
  // Close modals
  closePaymentModal();
  closeCheckoutModal();
  
  // Update cart display
  renderCart();
  
  // Show success message
  alert("✅ Order placed successfully!\n\nYou will receive a confirmation on WhatsApp shortly.\n\nThank you for shopping with Orgo Lanka!");
}

/* SEND TO WHATSAPP (Direct from cart - original method) */
function sendDirectWhatsApp() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  let message = "🛒 Orgo Lanka Order\n\n";
  let total = 0;

  cart.forEach(item => {
    let t = item.price * item.qty;
    total += t;
    message += `${item.name} (${item.code}) × ${item.qty} = Rs.${t}\n`;
  });

  message += `\nTotal: Rs.${total}`;

  window.open(
    "https://wa.me/94710729761?text=" + encodeURIComponent(message),
    "_blank"
  );
}
function cancelPayment() {
  if (confirm("Are you sure you want to cancel this order?\n\nYour cart will be cleared.")) {
    // Clear everything
    cart = [];
    localStorage.removeItem("orgoCart");
    localStorage.removeItem("customerInfo");
    
    // Close modal
    closePaymentModal();
    
    // Refresh cart display (should hide it)
    renderCart();
    
    // Optional: small success message
    alert("Order cancelled. Cart has been cleared.");
  }
}
function cancelPayment() {
  cart = [];
  localStorage.removeItem("orgoCart");
  localStorage.removeItem("customerInfo");
  closePaymentModal();
  renderCart();
  // Optional toast / message if you have a toast system
}

/* SEND TO WHATSAPP (From checkout with customer details) */
function sendCartWhatsApp() {
  let customerInfo = JSON.parse(localStorage.getItem("customerInfo") || "{}");
  let message = "🛒 Orgo Lanka Order\n\n";
  
  if (customerInfo.name) {
    message += `Customer: ${customerInfo.name}\n`;
    message += `Phone: ${customerInfo.phone}\n`;
    message += `Address: ${customerInfo.address}\n\n`;
  }
  
  let total = 0;

  cart.forEach(item => {
    let t = item.price * item.qty;
    total += t;
    message += `${item.name} (${item.code}) × ${item.qty} = Rs.${t}\n`;
  });

  message += `\nSubtotal: Rs.${total}`;
  message += `\nDelivery: Rs.300`;
  message += `\n*Total: Rs.${total + 300}*`;

  window.open(
    "https://wa.me/94710729761?text=" + encodeURIComponent(message),
    "_blank"
  );
  
  // Close payment modal if open
  closePaymentModal();
}

// Initialize cart on page load
document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  updateNavCartBadge();
});
function updateNavCartBadge() {
  const badge = document.getElementById('navCartBadge');
  if (!badge) return;
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = total;
  badge.style.display = total === 0 ? 'none' : 'flex';
  badge.style.transform = 'scale(1.4)';
  setTimeout(() => badge.style.transform = 'scale(1)', 200);
}
/* ── New Arrivals: local qty counter (does NOT touch cart until button clicked) ── */
const _aqty = {}; // stores chosen qty per product code

function arrivalQtyChange(code, delta) {
  if (_aqty[code] === undefined) _aqty[code] = 1;
  const newQty = _aqty[code] + delta;
  if (newQty < 1) return; // minimum 1
  _aqty[code] = newQty;
  document.getElementById('aqty-' + code).textContent = newQty;
}

function arrivalAddCart(name, price, code) {
  const qty = _aqty[code] || 1;
  const stock = (window._shopInventory && window._shopInventory[code] !== undefined)
    ? window._shopInventory[code]
    : 9999;

  const existing = cart.find(p => p.code === code);
  const currentQty = existing ? existing.qty : 0;

  if (currentQty + qty > stock) {
    const canAdd = stock - currentQty;
    if (canAdd <= 0) {
      alert(`Sorry! This product is out of stock.`);
    } else {
      alert(`Sorry! Only ${canAdd} more unit${canAdd !== 1 ? 's' : ''} available (${stock} total stock).`);
    }
    _aqty[code] = 1;
    document.getElementById('aqty-' + code).textContent = 1;
    return;
  }

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ name, code, price, qty });
  }
  saveCart();

  _aqty[code] = 1;
  document.getElementById('aqty-' + code).textContent = 1;
}