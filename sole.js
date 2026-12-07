
const products = [
    { id: 'p1', name: 'Nike Air Force', price: 120.20, img: 'af1.webp' },
    { id: 'p2', name: 'New Balance', price: 95.00, img: 'nb.jpeg' },
    { id: 'p3', name: 'Puma Sneakers', price: 145.50, img: 'puma.webp' },
    { id: 'p4', name: 'Addison', price: 110.00, img: 'addison.jpeg' }
];


let cart = JSON.parse(localStorage.getItem('soleSocietyCart')) || []; 
let orders = JSON.parse(localStorage.getItem('soleSocietyOrders')) || [];


const sections = document.querySelectorAll('.section');
const navBtns = document.querySelectorAll('.nav-btn');
const productList = document.getElementById('product-list');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const checkoutForm = document.getElementById('checkout-form');
const recordsBody = document.getElementById('records-body');
const toast = document.getElementById('toast');


window.showSection = function(targetId) {
    sections.forEach(sec => sec.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
    
    navBtns.forEach(btn => {
        btn.classList.remove('active');
        if(btn.dataset.target === targetId) btn.classList.add('active');
    });

    if (targetId === 'records') renderRecords();
    window.scrollTo(0, 0);
}

navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        showSection(btn.dataset.target);
    });
});

document.getElementById('cart-btn').addEventListener('click', () => showSection('cart'));


function showToast(message) {
    toast.textContent = message;
    toast.className = "show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
}


function renderProducts() {
    productList.innerHTML = '';
    products.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${prod.img}" alt="${prod.name}">
            <h3>${prod.name}</h3>
            <p class="price">$${prod.price.toFixed(2)}</p>
            <button class="btn-primary w-100" onclick="addToCart('${prod.id}')">Add to Cart</button>
        `;
        productList.appendChild(card);
    });
}


window.addToCart = function(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    
    localStorage.setItem('soleSocietyCart', JSON.stringify(cart));
    updateCartUI();
    showToast('Added to cart!');
};

window.updateQty = function(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        localStorage.setItem('soleSocietyCart', JSON.stringify(cart));
        updateCartUI();
    }
};

window.removeItem = function(id) {
    cart = cart.filter(i => i.id !== id);
    localStorage.setItem('soleSocietyCart', JSON.stringify(cart));
    updateCartUI();
    showToast('Item removed');
};

function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    let totalItems = 0;
    let subtotal = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="color:var(--text-muted); font-size:1.1rem;">Your cart is empty.</p>';
        document.getElementById('cart-total').textContent = '$0.00';
    } else {
        cart.forEach(item => {
            totalItems += item.qty;
            subtotal += (item.price * item.qty);
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.innerHTML = `
                <img src="${item.img}" class="cart-item-img" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span style="color:var(--primary-orange); font-weight:bold;">$${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-controls">
                    <button class="icon-btn" style="width:30px;height:30px;" onclick="updateQty('${item.id}', -1)"><i class="fa-solid fa-minus"></i></button>
                    <input type="number" class="qty-input" value="${item.qty}" readonly>
                    <button class="icon-btn" style="width:30px;height:30px;" onclick="updateQty('${item.id}', 1)"><i class="fa-solid fa-plus"></i></button>
                    <button class="btn-cancel" style="margin-left:10px; padding: 8px 12px;" onclick="removeItem('${item.id}')"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            cartItemsContainer.appendChild(itemDiv);
        });
        document.getElementById('cart-total').textContent = `$${subtotal.toFixed(2)}`;
    }

    cartCount.textContent = totalItems;
}


checkoutForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (cart.length === 0) {
        showToast('Cart is empty! Please add items first.');
        return;
    }

    const name = document.getElementById('cust-name').value.trim();
    const email = document.getElementById('cust-email').value.trim();
    const address = document.getElementById('cust-address').value.trim();

    let isValid = true;

    if (!name) {
        document.getElementById('err-name').style.display = 'block';
        isValid = false;
    } else { document.getElementById('err-name').style.display = 'none'; }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('err-email').style.display = 'block';
        isValid = false;
    } else { document.getElementById('err-email').style.display = 'none'; }

    if (!address) {
        document.getElementById('err-address').style.display = 'block';
        isValid = false;
    } else { document.getElementById('err-address').style.display = 'none'; }

    if (isValid) {
       
        const newOrder = {
            id: 'ORD-' + Math.floor(Math.random() * 1000000),
            customer: name,
            date: new Date().toLocaleDateString(),
            items: cart.map(i => `${i.qty}x ${i.name}`).join(', '),
            total: cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2),
            status: 'Pending'
        };

        orders.push(newOrder);
        saveOrders();

      
        cart = [];
        localStorage.removeItem('soleSocietyCart');
        checkoutForm.reset();
        updateCartUI();
        
        showToast(`Order placed! ID: ${newOrder.id}`);
        showSection('records');
    }
});


function saveOrders() {
    localStorage.setItem('soleSocietyOrders', JSON.stringify(orders));
}

function renderRecords(filterText = '') {
    recordsBody.innerHTML = '';
    
    const filteredOrders = orders.filter(order => 
        order.id.toLowerCase().includes(filterText.toLowerCase()) ||
        order.customer.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filteredOrders.length === 0) {
        recordsBody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding: 2rem;">No orders found.</td></tr>';
        return;
    }

    filteredOrders.forEach((order) => {
        const tr = document.createElement('tr');
        const statusClass = order.status === 'Cancelled' ? 'status-cancelled' : 'status-pending';
        tr.innerHTML = `
            <td><strong>${order.id}</strong></td>
            <td>${order.customer}</td>
            <td>${order.date}</td>
            <td>${order.items}</td>
            <td style="color:var(--primary-orange); font-weight:bold;">$${order.total}</td>
            <td class="${statusClass}">${order.status}</td>
            <td>
                ${order.status !== 'Cancelled' ? `<button class="btn-cancel" onclick="cancelOrder('${order.id}')">Cancel</button>` : '<span style="color:var(--text-muted)">N/A</span>'}
            </td>
        `;
        recordsBody.appendChild(tr);
    });
}

window.cancelOrder = function(id) {
    if (confirm('Are you sure you want to cancel this order?')) {
        const orderIndex = orders.findIndex(o => o.id === id);
        if (orderIndex > -1) {
            orders[orderIndex].status = 'Cancelled';
            saveOrders();
            renderRecords(document.getElementById('search-orders').value);
            showToast('Order Cancelled Successfully');
        }
    }
};

document.getElementById('search-orders').addEventListener('input', (e) => {
    renderRecords(e.target.value);
});


document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    showSection('home');
});