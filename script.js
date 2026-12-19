// ---------- DATA ----------
const products = [
  { id: 1, name: "Notebook", price: 120, category: "Stationery", image: "Notebook" },
  { id: 2, name: "Pen Pack", price: 80, category: "Stationery", image: "Pens" },
  { id: 3, name: "Desk Lamp", price: 650, category: "Home", image: "Lamp" },
  { id: 4, name: "Water Bottle", price: 299, category: "Lifestyle", image: "Bottle" },
  { id: 5, name: "Backpack", price: 1499, category: "Bags", image: "Backpack" },
  { id: 6, name: "Headphones", price: 899, category: "Electronics", image: "Headphones" },
  { id: 7, name: "Sticky Notes", price: 60, category: "Stationery", image: "Notes" },
  { id: 8, name: "Coffee Mug", price: 199, category: "Home", image: "Mug" }
];

// ---------- STATE ----------
let cart = JSON.parse(localStorage.getItem("cart") || "{}");

// ---------- HELPERS ----------
function formatMoney(amount) {
  return amount.toLocaleString("en-IN", { style: "currency", currency: "INR" });
}

function findProduct(id) {
  return products.find(function (p) { return p.id === Number(id); });
}

function totals() {
  const subtotal = Object.keys(cart).reduce(function (sum, id) {
    const p = findProduct(id);
    return p ? sum + p.price * cart[id] : sum;
  }, 0);
  // Delivery rule: Rs 40 if subtotal is below Rs 500, free otherwise
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery };
}

function itemCount() {
  return Object.keys(cart).reduce(function (sum, id) {
    return sum + cart[id];
  }, 0);
}

// ---------- CART ACTIONS ----------
function save() {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  save();
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save();
}

function removeItem(id) {
  delete cart[id];
  save();
}

// ---------- RENDER CATALOGUE ----------
function renderCatalogue() {
  const container = document.getElementById("catalogue");
  container.innerHTML = products.map(function (p) {
    return (
      '<div class="card">' +
        '<div class="img">' + p.image + '</div>' +
        '<h3>' + p.name + '</h3>' +
        '<p class="price">' + formatMoney(p.price) + '</p>' +
        '<button class="add-btn" data-id="' + p.id + '">Add to cart</button>' +
      '</div>'
    );
  }).join("");
}

// ---------- RENDER CART ----------
function renderCart() {
  const cartDiv = document.getElementById("cart");
  document.getElementById("cart-count").textContent = itemCount();

  const ids = Object.keys(cart);
  if (ids.length === 0) {
    cartDiv.innerHTML = '<p class="empty">Your cart is empty. Add something from above!</p>';
    return;
  }

  const rows = ids.map(function (id) {
    const p = findProduct(id);
    if (!p) return "";
    return (
      "<tr>" +
        "<td>" + p.name + "</td>" +
        "<td>" + formatMoney(p.price) + "</td>" +
        '<td class="qty">' +
          '<button data-action="dec" data-id="' + p.id + '">-</button>' +
          "<span>" + cart[id] + "</span>" +
          '<button data-action="inc" data-id="' + p.id + '">+</button>' +
        "</td>" +
        "<td>" + formatMoney(p.price * cart[id]) + "</td>" +
        '<td><button class="remove" data-action="remove" data-id="' + p.id + '">Remove</button></td>' +
      "</tr>"
    );
  }).join("");

  const t = totals();
  cartDiv.innerHTML =
    "<table>" +
      "<thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Line total</th><th></th></tr></thead>" +
      "<tbody>" + rows + "</tbody>" +
    "</table>" +
    '<div class="totals">' +
      "<div>Subtotal: " + formatMoney(t.subtotal) + "</div>" +
      "<div>Delivery: " + (t.delivery === 0 ? "Free" : formatMoney(t.delivery)) + "</div>" +
      '<div class="grand">Total: ' + formatMoney(t.total) + "</div>" +
      '<button class="checkout-btn" id="checkout-btn">Checkout preview</button>' +
    "</div>";
}

// ---------- CHECKOUT DIALOG ----------
function openCheckout() {
  const t = totals();
  const lines = Object.keys(cart).map(function (id) {
    const p = findProduct(id);
    return "<li>" + p.name + " x " + cart[id] + " = " + formatMoney(p.price * cart[id]) + "</li>";
  }).join("");

  document.getElementById("summary").innerHTML =
    "<ul>" + lines + "</ul>" +
    "<p>Subtotal: " + formatMoney(t.subtotal) + "</p>" +
    "<p>Delivery: " + (t.delivery === 0 ? "Free" : formatMoney(t.delivery)) + "</p>" +
    "<p><strong>Total: " + formatMoney(t.total) + "</strong></p>";

  document.getElementById("checkout-dialog").showModal();
}

// ---------- EVENTS ----------
document.getElementById("catalogue").addEventListener("click", function (e) {
  const btn = e.target.closest(".add-btn");
  if (btn) addToCart(Number(btn.dataset.id));
});

document.getElementById("cart").addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.id === "checkout-btn") {
    openCheckout();
    return;
  }

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  if (action === "inc") changeQuantity(id, 1);
  if (action === "dec") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

document.getElementById("close-dialog").addEventListener("click", function () {
  document.getElementById("checkout-dialog").close();
});

document.getElementById("cart-toggle").addEventListener("click", function () {
  document.getElementById("cart-section").scrollIntoView({ behavior: "smooth" });
});

// ---------- START ----------
renderCatalogue();
renderCart();
