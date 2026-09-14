const products = [
    {
        id: 1,
        name: "Piano Fundamentals Book",
        category: "sheet-music",
        instrument: "piano",
        difficulty: "beginner",
        price: 20000,
        description: "Complete beginner's guide to piano with exercises and songs"
    },
    {
        id: 2,
        name: "Jazz Guitar Basics",
        category: "backing-tracks",
        instrument: "guitar",
        difficulty: "intermediate",
        price: 20000,
        description: "10 professional jazz backing tracks in various styles"
    },
    {
        id: 3,
        name: "Violin Technique Exercises",
        category: "exercises",
        instrument: "violin",
        difficulty: "advanced",
        price: 20000,
        description: "Advanced technical exercises for violin mastery"
    },
    {
        id: 4,
        name: "Vocal Warmups Course",
        category: "courses",
        instrument: "voice",
        difficulty: "beginner",
        price: 20000,
        description: "Daily warmup routines for singers of all levels"
    },
    {
        id: 5,
        name: "Drum Rudiments PDF",
        category: "sheet-music",
        instrument: "drums",
        difficulty: "beginner",
        price: 20000,
        description: "Essential drum rudiments with practice exercises"
    },
    {
        id: 6,
        name: "Blues Piano Course",
        category: "courses",
        instrument: "piano",
        difficulty: "intermediate",
        price: 20000,
        description: "Learn blues piano from basics to advanced techniques"
    }
];

const courses = [
    {
        id: 101,
        name: "Piano Fundamentals",
        instructor: "Sarah Ojo",
        lessons: 12,
        duration: "4.5 Hours",
        level: "Beginner",
        price: 20000
    },
    {
        id: 102,
        name: "Guitar Mastery",
        instructor: "Michael Adebayo",
        lessons: 18,
        duration: "6 Hours",
        level: "Intermediate",
        price: 20000
    },
    {
        id: 103,
        name: "Classical Violin Techniques",
        instructor: "David Jolade",
        lessons: 15,
        duration: "5 Hours",
        level: "Advanced",
        price: 20000
    },
    {
        id: 104,
        name: "Vocal Performance",
        instructor: "Oluwatomi Favour",
        lessons: 10,
        duration: "3.5 Hours",
        level: "Intermediate",
        price: 20000
    }
];

// Icon shown on placeholder tiles where no real product photo exists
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
                <div class="media-tile"><i class="fas ${icon}"></i></div>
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
                <div class="media-tile"><i class="fas fa-graduation-cap"></i></div>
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
