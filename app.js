// بيانات المنيو (عينة مصغرة بناءً على طلبك، يمكن إضافة باقي الأصناف بنفس النمط)
const menuData = [
    { id: 1, category: "المحاشي", name: "ربع كيلو محاشي مشكل", price: 40, img: "https://images.unsplash.com/photo-1544025162-811114bd42cc?w=500" },
    { id: 2, category: "الحواوشي", name: "رغيف حواوشي خصوصي كندوز", price: 50, img: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500" },
    { id: 3, category: "طواجن", name: "طاجن عكاوي (كندوز)", price: 200, img: "https://images.unsplash.com/photo-1544025162-811114bd42cc?w=500" }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// تهيئة التطبيق
function init() {
    renderMenu();
    updateCartUI();
    registerSW();
}

function registerSW() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js');
    }
}

// تسلسل الشاشات
function closeAd() {
    document.getElementById('ad-screen').classList.add('hidden-screen');
    document.getElementById('splash').classList.remove('hidden-screen');
    setTimeout(() => {
        document.getElementById('splash').classList.add('hidden-screen');
        document.getElementById('main-app').classList.remove('hidden-screen');
    }, 2000);
}

// رسم المنيو
function renderMenu() {
    const container = document.getElementById('menu-container');
    container.innerHTML = menuData.map(item => `
        <div class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
            <img src="${item.img}" class="w-full h-48 object-cover">
            <div class="p-4">
                <span class="text-xs text-brandGold font-bold">${item.category}</span>
                <h3 class="text-lg font-bold mt-1">${item.name}</h3>
                <div class="flex justify-between items-center mt-4">
                    <span class="text-xl font-black text-brandRed dark:text-brandGold">${item.price} ج</span>
                    <button onclick="addToCart(${item.id})" class="bg-brandRed text-white px-4 py-2 rounded-lg font-bold hover:bg-red-800">إضافة</button>
                </div>
            </div>
        </div>
    `).join('');
}

// السلة
function addToCart(id) {
    const item = menuData.find(i => i.id === id);
    const existing = cart.find(i => i.id === id);
    if (existing) existing.quantity++;
    else cart.push({ ...item, quantity: 1 });
    
    saveCart();
    showToast();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.reduce((sum, i) => sum + i.quantity, 0);
    const cartItems = document.getElementById('cart-items');
    let total = 0;
    
    if(cart.length === 0) {
        cartItems.innerHTML = '<p class="text-center text-gray-500">السلة فارغة</p>';
    } else {
        cartItems.innerHTML = cart.map(item => {
            total += item.price * item.quantity;
            return `<div class="flex justify-between border-b border-gray-700 py-2">
                <div>${item.name} (x${item.quantity})</div>
                <div>${item.price * item.quantity} ج</div>
            </div>`;
        }).join('');
    }
    document.getElementById('cart-total').innerText = total;
}

function openCart() { document.getElementById('cart-modal').classList.remove('hidden-screen'); }
function closeCart() { document.getElementById('cart-modal').classList.add('hidden-screen'); }

function showToast() {
    const toast = document.getElementById('toast');
    toast.style.opacity = '1';
    setTimeout(() => toast.style.opacity = '0', 2000);
}

function checkout() {
    if(cart.length === 0) return alert('السلة فارغة!');
    closeCart();
    cart = []; saveCart();
    document.getElementById('game-screen').classList.remove('hidden-screen');
    startSnakeGame();
}

// لعبة الثعبان المبسطة
let snakeInterval;
function startSnakeGame() {
    const canvas = document.getElementById('snake-game');
    const ctx = canvas.getContext('2d');
    let snake = [{x: 10, y: 10}];
    let food = {x: 15, y: 15};
    let dx = 1, dy = 0, score = 0;

    document.addEventListener('keydown', e => {
        if(e.key==='ArrowUp' && dy===0) {dx=0; dy=-1;}
        if(e.key==='ArrowDown' && dy===0) {dx=0; dy=1;}
        if(e.key==='ArrowLeft' && dx===0) {dx=-1; dy=0;}
        if(e.key==='ArrowRight' && dx===0) {dx=1; dy=0;}
    });

    // Touch controls for mobile could be added here
    
    clearInterval(snakeInterval);
    snakeInterval = setInterval(() => {
        const head = {x: snake[0].x + dx, y: snake[0].y + dy};
        snake.unshift(head);
        
        if(head.x === food.x && head.y === food.y) {
            score += 10;
            document.getElementById('score').innerText = score;
            food = {x: Math.floor(Math.random()*20), y: Math.floor(Math.random()*20)};
        } else {
            snake.pop();
        }
        
        ctx.fillStyle = '#222';
        ctx.fillRect(0,0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#d4af37';
        snake.forEach(part => ctx.fillRect(part.x*15, part.y*15, 14, 14));
        
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(food.x*15, food.y*15, 14, 14);
        
    }, 150);
}

function exitGame() {
    clearInterval(snakeInterval);
    document.getElementById('game-screen').classList.add('hidden-screen');
}

function toggleTheme() {
    document.documentElement.classList.toggle('dark');
}

init();
