// Sample data for products
const products = [
    {
        id: 1,
        name: "Piano Fundamentals Book",
        category: "sheet-music",
        instrument: "piano",
        difficulty: "beginner",
        price: 20000,
        image: "images/product1.jpg",
        description: "Complete beginner's guide to piano with exercises and songs"
    },
    {
        id: 2,
        name: "Jazz Guitar Basics",
        category: "backing-tracks",
        instrument: "guitar",
        difficulty: "intermediate",
        price: 20000,
        image: "images/product2.jpg",
        description: "10 professional jazz backing tracks in various styles"
    },
    {
        id: 3,
        name: "Violin Technique Exercises",
        category: "exercises",
        instrument: "violin",
        difficulty: "advanced",
        price: 20000,
        image: "images/product3.jpg",
        description: "Advanced technical exercises for violin mastery"
    },
    {
        id: 4,
        name: "Vocal Warmups Course",
        category: "courses",
        instrument: "voice",
        difficulty: "beginner",
        price: 20000,
        image: "images/product4.jpg",
        description: "Daily warmup routines for singers of all levels"
    },
    {
        id: 5,
        name: "Drum Rudiments PDF",
        category: "sheet-music",
        instrument: "drums",
        difficulty: "beginner",
        price: 20000,
        image: "images/product5.jpg",
        description: "Essential drum rudiments with practice exercises"
    },
    {
        id: 6,
        name: "Blues Piano Course",
        category: "courses",
        instrument: "piano",
        difficulty: "intermediate",
        price: 20000,
        image: "images/product6.jpg",
        description: "Learn blues piano from basics to advanced techniques"
    }
];

// Sample data for courses
const courses = [
    {
        id: 101,
        name: "Piano Fundamentals",
        instructor: "Sarah Ojo",
        lessons: 12,
        duration: "4.5 Hours",
        level: "Beginner",
        price: 20000,
        image: "images/course1.jpg"
    },
    {
        id: 102,
        name: "Guitar Mastery",
        instructor: "Michael Adebayo",
        lessons: 18,
        duration: "6 Hours",
        level: "Intermediate",
        price: 20000,
        image: "images/course2.jpg"
    },
    {
        id: 103,
        name: "Classical Violin Techniques",
        instructor: "David Jolade",
        lessons: 15,
        duration: "5 Hours",
        level: "Advanced",
        price: 20000,
        image: "images/course3.jpg"
    },
    {
        id: 104,
        name: "Vocal Performance",
        instructor: "Oluwatomi Favour",
        lessons: 10,
        duration: "3.5 Hours",
        level: "Intermediate",
        price: 20000,
        image: "images/course4.jpg"
    }
];

// Initialize cart
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Update cart count
    updateCartCount();
    
    // Load products on shop page
    if (document.querySelector('.product-grid')) {
        loadProducts();
        setupFilters();
    }
    
    // Load featured courses on homepage
    if (document.querySelector('.course-grid')) {
        loadFeaturedCourses();
    }
    
    // Load cart items on cart page
    if (document.querySelector('#cart-items-list')) {
        loadCartItems();
    }
    
    // Setup event listeners
    setupEventListeners();
});

// Load products into shop page
function loadProducts(filteredProducts = products) {
    const productGrid = document.querySelector('.product-grid');
    productGrid.innerHTML = '';
    
    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <div class="product-meta">
                    <span>${product.instrument}</span>
                    <span>${product.difficulty}</span>
                </div>
                <div class="product-price">₦${product.price.toFixed(2)}</div>
                <button class="btn-primary add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// Setup filter functionality
function setupFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const instrumentFilter = document.getElementById('instrument-filter');
    const difficultyFilter = document.getElementById('difficulty-filter');
    
    [categoryFilter, instrumentFilter, difficultyFilter].forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
}

// Apply filters to products
function applyFilters() {
    const category = document.getElementById('category-filter').value;
    const instrument = document.getElementById('instrument-filter').value;
    const difficulty = document.getElementById('difficulty-filter').value;
    
    let filteredProducts = products;
    
    if (category !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.category === category);
    }
    
    if (instrument !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.instrument === instrument);
    }
    
    if (difficulty !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.difficulty === difficulty);
    }
    
    loadProducts(filteredProducts);
}

// Load featured courses on homepage
function loadFeaturedCourses() {
    const courseGrid = document.querySelector('.course-grid');
    courseGrid.innerHTML = '';
    
    courses.slice(0, 2).forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <div class="course-image">
                <img src="${course.image}" alt="${course.name}">
                <button class="course-level">${course.level}</button>
            </div>
            <div class="course-info">
                <h4>${course.name}</h4>
                <p class="instructor">${course.instructor}</p>
                <div class="course-meta">
                    <span><i class="far fa-play-circle"></i> ${course.lessons} Lessons</span>
                    <span><i class="far fa-clock"></i> ${course.duration}</span>
                </div>
                <div class="course-price">₦${course.price.toFixed(2)}</div>
                <button class="btn-secondary"><a href="classes.html"></a>View Course</button>
            </div>
        `;
        courseGrid.appendChild(courseCard);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Add to cart buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.getAttribute('data-id'));
            addToCart(productId);
        }
    });
    
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            window.location.href = 'payment.html';
        });
    }
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCartCount();
    saveCart();
    
    // Show notification
    alert(`${product.name} has been added to your cart!`);
}

// Update cart count in header
function updateCartCount() {
    const countElements = document.querySelectorAll('#cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    countElements.forEach(element => {
        element.textContent = totalItems;
    });
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart items on cart page
function loadCartItems() {
    const cartItemsList = document.getElementById('cart-items-list');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartTax = document.getElementById('cart-tax');
    const cartTotal = document.getElementById('cart-total');
    
    cartItemsList.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsList.innerHTML = '<tr><td colspan="5" style="text-align: center;">Your cart is empty</td></tr>';
        cartSubtotal.textContent = '₦0.00';
        cartTax.textContent = '₦0.00';
        cartTotal.textContent = '₦0.00';
        return;
    }
    
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div>
                        <h4>${item.name}</h4>
                        <p>₦${item.price.toFixed(2)}</p>
                    </div>
                </div>
            </td>
            <td>₦${item.price.toFixed(2)}</td>
            <td>
                <div class="quantity-control">
                    <button class="decrease-quantity" data-id="${item.id}">-</button>
                    <input type="number" value="${item.quantity}" min="1" 
                        class="quantity-input" data-id="${item.id}">
                    <button class="increase-quantity" data-id="${item.id}">+</button>
                </div>
            </td>
            <td>₦${itemTotal.toFixed(2)}</td>
            <td><i class="fas fa-trash remove-item" data-id="${item.id}"></i></td>
        `;
        cartItemsList.appendChild(row);
    });
    
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;
    
    cartSubtotal.textContent = `₦${subtotal.toFixed(2)}`;
    cartTax.textContent = `₦${tax.toFixed(2)}`;
    cartTotal.textContent = `₦${total.toFixed(2)}`;
    
    // Setup cart item event listeners
    setupCartItemListeners();
}

// Setup cart item event listeners
function setupCartItemListeners() {
    // Quantity decrease buttons
    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            updateCartItemQuantity(productId, -1);
        });
    });
    
    // Quantity increase buttons
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            updateCartItemQuantity(productId, 1);
        });
    });
    
    // Quantity inputs
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const newQuantity = parseInt(this.value);
            
            if (newQuantity < 1) {
                this.value = 1;
                return;
            }
            
            updateCartItemQuantity(productId, 0, newQuantity);
        });
    });
    
    // Remove item buttons
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            removeCartItem(productId);
        });
    });
}

// Update cart item quantity
function updateCartItemQuantity(productId, change, newQuantity = null) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    if (newQuantity !== null) {
        item.quantity = newQuantity;
    } else {
        item.quantity += change;
        
        if (item.quantity < 1) {
            item.quantity = 1;
        }
    }
    
    // If quantity is 0, remove the item
    if (item.quantity === 0) {
        removeCartItem(productId);
        return;
    }
    
    saveCart();
    loadCartItems();
    updateCartCount();
}

// Remove item from cart
function removeCartItem(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    loadCartItems();
    updateCartCount();
}