const courses = [
    {
        id: 101,
        name: "Piano Fundamentals",
        instrument: "piano",
        image: "piano.webp",
        instructor: "Sarah Ojo",
        lessons: 12,
        duration: "4.5 Hours",
        level: "Beginner",
        price: 30000
    },
    {
        id: 102,
        name: "Guitar Mastery",
        instrument: "guitar",
        image: "guitar.webp",
        instructor: "Michael Adebayo",
        lessons: 18,
        duration: "6 Hours",
        level: "Intermediate",
        price: 35000
    },
    {
        id: 103,
        name: "Classical Violin Techniques",
        instrument: "violin",
        image: "violin.webp",
        instructor: "David Jolade",
        lessons: 15,
        duration: "5 Hours",
        level: "Advanced",
        price: 40000
    },
    {
        id: 104,
        name: "Vocal Performance",
        instrument: "voice",
        image: "microphone.webp",
        instructor: "Oluwatomi Favour",
        lessons: 10,
        duration: "3.5 Hours",
        level: "Intermediate",
        price: 28000
    }
];

// Icon shown where an item has no photo
const CATEGORY_ICONS = {
    'sheet-music': 'fa-file-lines',
    'backing-tracks': 'fa-headphones',
    'exercises': 'fa-dumbbell',
    'courses': 'fa-graduation-cap'
};

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load products on shop page
    if (document.querySelector('.product-grid')) {
        loadProducts();
        setupFilters();
    }
    
    // Load featured courses on shop page
    if (document.querySelector('#featured-courses')) {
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
        const icon = CATEGORY_ICONS[product.category] || 'fa-music';
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                ${pictureOf(product, icon)}
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <div class="product-meta">
                    <span>${product.instrument}</span>
                    <span>${product.difficulty}</span>
                </div>
                <div class="product-price">${product.price.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</div>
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

// Load featured courses on shop page
function loadFeaturedCourses() {
    const courseGrid = document.querySelector('#featured-courses');
    courseGrid.innerHTML = '';
    
    courses.slice(0, 2).forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <div class="course-image">
                ${pictureOf(course, 'fa-graduation-cap')}
                <div class="course-level">${course.level}</div>
            </div>
            <div class="course-info">
                <h4>${course.name}</h4>
                <p class="instructor">${course.instructor}</p>
                <div class="course-meta">
                    <span><i class="far fa-play-circle"></i> ${course.lessons} Lessons</span>
                    <span><i class="far fa-clock"></i> ${course.duration}</span>
                </div>
                <div class="course-price">${course.price.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</div> 
                <a href="classes.html" class="btn-secondary">View Course</a>
                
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
}
