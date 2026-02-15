const products = [
  { id:1, name:"Wireless Mouse", price:599, category:"Accessories", image:"images/wirelessmouse.webp", desc:"Ergonomic wireless mouse with smooth precision tracking." },
  { id:2, name:"Mechanical Keyboard", price:1899, category:"Accessories", image:"images/Mechanical Keyboard.webp", desc:"RGB mechanical keyboard with tactile switches." },
  { id:3, name:"USB-C Hub", price:799, category:"Accessories", image:"images/USB-C Hub.webp", desc:"Multi-port USB-C hub for laptops and tablets." },
  { id:4, name:"Bluetooth Headphones", price:1499, category:"Audio", image:"images/Bluetooth Headphones.webp", desc:"Wireless headphones with deep bass sound." },
  { id:5, name:"Portable Speaker", price:1199, category:"Audio", image:"images/Portable Speaker.webp", desc:"Compact speaker with powerful sound output." },
  { id:6, name:"Power Bank 20,000mAh", price:999, category:"Essentials", image:"images/Power Bank 20,000mAh.webp", desc:"High capacity power bank for all devices." },
  { id:7, name:"Fast Charger 65W", price:699, category:"Essentials", image:"images/Fast Charger 65W.webp", desc:"Super fast charging adapter with smart protection." },
  { id:8, name:"RGB Mousepad", price:349, category:"Accessories", image:"images/RGB Mousepad.webp", desc:"Gaming mousepad with customizable RGB lighting." }
];

let cart = [];

function renderProducts(filteredProducts = products) {
  const container = document.getElementById("productList");
  container.innerHTML = "";

  if (filteredProducts.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <p class="text-muted fs-5">No matching gadgets found 😕</p>
      </div>`;
    return;
  }

  filteredProducts.forEach(p => {
    container.innerHTML += `
    <div class="col-6 col-md-4 col-lg-4 mb-4">
      <div class="card p-3 h-100 d-flex flex-column">
        <img src="${p.image}" class="product-img mb-2">
        <h6 class="fw-bold">${p.name}</h6>
        <small class="text-muted">${p.desc}</small>
        <p class="mt-2 text-primary fw-bold">₱${p.price}</p>
        <div class="mt-auto">
          <button class="btn btn-primary btn-sm w-100" onclick="addToCart(${p.id})">
            Add to Cart
          </button>
        </div>
      </div>
    </div>`;
  });
}

document.addEventListener("DOMContentLoaded", function() {
  document.getElementById("searchInput").addEventListener("input", function() {
    const query = this.value.toLowerCase().trim();
    
    if (!query) {
      renderProducts();
      return;
    }

    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.desc.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );

    renderProducts(filtered);
  });
});

function addToCart(id){
  const existing = cart.find(item=>item.id===id);
  if(existing) existing.qty++;
  else{
    const product = products.find(p=>p.id===id);
    cart.push({...product, qty:1});
  }
  renderCart();
}

function updateQty(id, qty){
  const item = cart.find(i=>i.id===id);
  if(qty<=0) removeItem(id);
  else item.qty=qty;
  renderCart();
}

function removeItem(id){
  cart = cart.filter(i=>i.id!==id);
  renderCart();
}

function clearCart(){
  cart=[];
  renderCart();
}

function computeTotals(){
  let subtotal = cart.reduce((sum,i)=>sum+(i.price*i.qty),0);
  let discount = subtotal>=1000 ? subtotal*0.10 : 0;
  let tax = (subtotal-discount)*0.12;

  const deliveryOption = document.getElementById("deliveryOption").value;
  let shipping = (deliveryOption === "Delivery") ? 80 : 0;

  let grandTotal = (subtotal - discount) + tax + shipping;

  return {subtotal, discount, tax, shipping, grandTotal};
}

function renderCart(){
  const tbody = document.getElementById("cartTableBody");
  tbody.innerHTML = "";

  cart.forEach(i => {
    tbody.innerHTML += `
    <tr>
      <td>${i.name}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary" onclick="updateQty(${i.id},${i.qty-1})">-</button>
        ${i.qty}
        <button class="btn btn-sm btn-outline-primary" onclick="updateQty(${i.id},${i.qty+1})">+</button>
      </td>
      <td>₱${(i.price*i.qty).toFixed(2)}</td>
      <td><button class="btn btn-sm btn-danger" onclick="removeItem(${i.id})">X</button></td>
    </tr>`;
  });

  const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById("cartCount").textContent = itemCount;

  const t = computeTotals();
  document.getElementById("summary").innerHTML = `
    <p>Subtotal: ₱${t.subtotal.toFixed(2)}</p>
    <p>Discount: ₱${t.discount.toFixed(2)}</p>
    <p>Tax (12%): ₱${t.tax.toFixed(2)}</p>
    <p>Shipping: ₱${t.shipping.toFixed(2)}</p>
    <h5 class="text-primary">Grand Total: ₱${t.grandTotal.toFixed(2)}</h5>
  `;
}

document.getElementById("deliveryOption").addEventListener("change", renderCart);

document.getElementById("checkoutForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const payment = document.getElementById("paymentMethod").value;
    const delivery = document.getElementById("deliveryOption").value;
    const address = document.getElementById("address").value.trim();

    if (!name || !email || !payment || !delivery) {
        alert("Please fill all required fields.");
        return;
    }

    if (delivery === "Delivery" && !address) {
        alert("Address required for delivery.");
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const t = computeTotals();
    const orderId = "ORD-2026-" + Math.floor(Math.random() * 100000);

    let receipt = `
        <div class="store-info">
            <h4>Raldy Mini Gadget Store</h4>
            <p>Davao City, Philippines</p>
            <p>Tel: (02) 1234-5678</p>
        </div>
        <h4>Order Receipt</h4>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleString('en-US')}</p>
        <hr>
        <p><strong>Customer:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${delivery === "Delivery" ? `<p><strong>Delivery Address:</strong> ${address}</p>` : ''}
        <hr>
    `;

    cart.forEach(i => {
        receipt += `
            <p>${i.name} × ${i.qty} &nbsp;&nbsp;&nbsp; ₱${(i.price * i.qty).toFixed(2)}</p>
        `;
    });

    receipt += `
        <hr>
        <div class="totals">
            <p>Subtotal: ₱${t.subtotal.toFixed(2)}</p>
            <p>Discount (10%): ₱${t.discount.toFixed(2)}</p>
            <p>Tax (12%): ₱${t.tax.toFixed(2)}</p>
            <p>Shipping: ₱${t.shipping.toFixed(2)}</p>
            <p class="grand-total">Grand Total: ₱${t.grandTotal.toFixed(2)}</p>
        </div>
        <hr>
        <p style="text-align:center; font-size:13px; margin-top:25px;">
            Thank you for shopping with us!<br>
            Please keep this receipt for your records.
        </p>
    `;

    document.getElementById("receiptContent").innerHTML = receipt;
    new bootstrap.Modal(document.getElementById("receiptModal")).show();

    document.getElementById("checkoutForm").reset();
    clearCart();
});

function printReceipt() {
    window.print();
}

document.getElementById("searchForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    
    if (!query) {
        renderProducts();
    } else {
        const filtered = products.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.desc.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
        );
        renderProducts(filtered);
    }
    
    setTimeout(() => {
        document.getElementById("productList").scrollIntoView({ 
            behavior: "smooth",
            block: "start"
        });
    }, 100);
});

renderProducts();
renderCart();