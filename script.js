// Placeholder SVG для демонстрации
const createPlaceholder = (text) => {
    const svg = `<svg width="1000" height="1333" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad${text.replace(/\s/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#8B0000;stop-opacity:1" />
                <stop offset="100%" style="stop-color:#5C0000;stop-opacity:1" />
            </linearGradient>
        </defs>
        <rect width="1000" height="1333" fill="url(#grad${text.replace(/\s/g, '')})"/>
        <text x="500" y="650" font-family="Arial, sans-serif" font-size="50" font-weight="bold" fill="white" text-anchor="middle">FLEEXSTORE</text>
        <text x="500" y="720" font-family="Arial, sans-serif" font-size="35" fill="rgba(255,255,255,0.9)" text-anchor="middle">${text}</text>
    </svg>`;
    return 'data:image/svg+xml;base64,' + btoa(svg);
};

// Состояние приложения
let products = { jeans: [], zipHoodie: [] };
let cart = [];
let currentProduct = null;
let isAdmin = false;
let salesData = [];

// ============================================================
// НАДЕЖНАЯ СИСТЕМА ХРАНЕНИЯ (localStorage)
// ============================================================

// Сохранение товаров в localStorage
function saveProductsToStorage() {
    try {
        const productsData = JSON.stringify(products);
        localStorage.setItem('fleexstore_products', productsData);
        console.log('✅ Товары сохранены в localStorage');
        console.log('📦 Сохранено:', products);
    } catch (error) {
        console.error('❌ КРИТИЧЕСКАЯ ОШИБКА сохранения:', error);
        alert('Ошибка сохранения данных! Проверьте настройки браузера.');
    }
}

// Загрузка товаров из localStorage
function loadProductsFromStorage() {
    try {
        const savedData = localStorage.getItem('fleexstore_products');
        if (savedData) {
            const savedProducts = JSON.parse(savedData);
            products.jeans = savedProducts.jeans || [];
            products.zipHoodie = savedProducts.zipHoodie || [];
            console.log('✅ Товары загружены из localStorage');
            console.log('📦 Загружено:', products);
        } else {
            console.log('📦 Хранилище пустое');
            products.jeans = [];
            products.zipHoodie = [];
        }
    } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        products.jeans = [];
        products.zipHoodie = [];
    }
}

// Сохранение корзины
function saveCartToStorage() {
    try {
        localStorage.setItem('fleexstore_cart', JSON.stringify(cart));
        console.log('✅ Корзина сохранена');
    } catch (error) {
        console.error('Ошибка сохранения корзины:', error);
    }
}

// Загрузка корзины
function loadCartFromStorage() {
    try {
        const savedCart = localStorage.getItem('fleexstore_cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartUI();
            console.log('✅ Корзина загружена');
        }
    } catch (error) {
        console.log('Корзина пуста');
        cart = [];
    }
}

// Сохранение продаж
function saveSalesData() {
    try {
        localStorage.setItem('fleexstore_sales', JSON.stringify(salesData));
        console.log('✅ Продажи сохранены');
    } catch (error) {
        console.error('Ошибка сохранения продаж:', error);
    }
}

// Загрузка продаж
function loadSalesData() {
    try {
        const savedSales = localStorage.getItem('fleexstore_sales');
        if (savedSales) {
            salesData = JSON.parse(savedSales);
            console.log('✅ Продажи загружены');
        }
    } catch (error) {
        console.log('Продаж нет');
        salesData = [];
    }
}

// ============================================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 FLEEXSTORE загружается...');
    
    loadProductsFromStorage();
    loadCartFromStorage();
    loadSalesData();
    
    initializeProducts();
    initializeEventListeners();
    
    console.log('✅ FLEEXSTORE готов к работе!');
    console.log('📊 Статус:');
    console.log('   - Jeans:', products.jeans.length, 'товаров');
    console.log('   - Zip-Hoodie:', products.zipHoodie.length, 'товаров');
    console.log('   - Корзина:', cart.length, 'товаров');
    
    if (products.jeans.length === 0 && products.zipHoodie.length === 0) {
        console.log('💡 Совет: Добавьте товары через админ-панель (кнопка Admin, пароль: admin123)');
    }
});

// Инициализация товаров
function initializeProducts() {
    const jeansGrid = document.getElementById('jeansGrid');
    const zipHoodieGrid = document.getElementById('zipHoodieGrid');
    
    jeansGrid.innerHTML = '';
    zipHoodieGrid.innerHTML = '';
    
    // Проверяем, есть ли товары
    const hasProducts = products.jeans.length > 0 || products.zipHoodie.length > 0;
    
    if (!hasProducts) {
        jeansGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--gray-text); padding: 40px; font-size: 16px;">📦 Товаров пока нет.<br><br>Администратор может добавить товары через панель управления.<br>(Кнопка "Admin" справа внизу, пароль: admin123)</p>';
    }
    
    // Добавляем товары Jeans
    products.jeans.forEach(product => {
        jeansGrid.appendChild(createProductCard(product));
    });
    
    // Добавляем товары Zip-Hoodie
    products.zipHoodie.forEach(product => {
        zipHoodieGrid.appendChild(createProductCard(product));
    });
    
    console.log('🎨 Товары отображены на странице');
}

// Создание карточки товара
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.images[0]}" alt="${product.name}" class="product-image" onerror="this.src='${createPlaceholder(product.name)}'">
        <div class="product-card-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-card-price">${product.price}₽</p>
        </div>
    `;
    
    card.addEventListener('click', () => openProductModal(product));
    
    return card;
}

// Открытие модала товара
function openProductModal(product) {
    currentProduct = product;
    const modal = document.getElementById('productModal');
    const mainImage = document.getElementById('modalMainImage');
    const thumbsContainer = document.getElementById('galleryThumbs');
    const productName = document.getElementById('modalProductName');
    const productPrice = document.getElementById('modalProductPrice');
    
    mainImage.src = product.images[0];
    mainImage.onerror = () => { mainImage.src = createPlaceholder(product.name); };
    
    thumbsContainer.innerHTML = '';
    product.images.forEach((img, index) => {
        const thumb = document.createElement('div');
        thumb.className = `gallery-thumb ${index === 0 ? 'active' : ''}`;
        thumb.innerHTML = `<img src="${img}" alt="${product.name}" onerror="this.src='${createPlaceholder(product.name)}'">`;
        thumb.addEventListener('click', () => {
            mainImage.src = img;
            mainImage.onerror = () => { mainImage.src = createPlaceholder(product.name); };
            document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
        thumbsContainer.appendChild(thumb);
    });
    
    productName.textContent = product.name;
    productPrice.textContent = `${product.price}₽`;
    
    modal.classList.add('active');
}

// Инициализация обработчиков событий
function initializeEventListeners() {
    document.getElementById('searchBtn').addEventListener('click', openSearchModal);
    document.getElementById('cartBtn').addEventListener('click', openCartModal);
    
    document.getElementById('closeSearch').addEventListener('click', closeSearchModal);
    document.getElementById('closeCart').addEventListener('click', closeCartModal);
    document.getElementById('closeProduct').addEventListener('click', closeProductModal);
    document.getElementById('closeCheckout').addEventListener('click', closeCheckoutModal);
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('search-modal')) closeSearchModal();
        if (e.target.classList.contains('cart-modal')) closeCartModal();
        if (e.target.classList.contains('product-modal')) closeProductModal();
        if (e.target.classList.contains('checkout-modal')) closeCheckoutModal();
    });
    
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('addToCartBtn').addEventListener('click', addToCart);
    document.getElementById('checkoutBtn').addEventListener('click', openCheckoutModal);
    document.getElementById('orderForm').addEventListener('submit', handleOrder);
    document.getElementById('sizeInfoBtn').addEventListener('click', toggleSizeInfo);
    
    // Админ панель
    document.getElementById('adminLoginBtn').addEventListener('click', toggleAdminPanel);
    document.getElementById('closeAdmin').addEventListener('click', closeAdminPanel);
    document.getElementById('addProductBtn').addEventListener('click', openProductAddModal);
    document.getElementById('closeProductAdd').addEventListener('click', closeProductAddModal);
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);
}

// Поиск
function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const resultsContainer = document.getElementById('searchResults');
    
    if (!query) {
        resultsContainer.innerHTML = '';
        return;
    }
    
    const allProducts = [...products.jeans, ...products.zipHoodie];
    const results = allProducts.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.category.includes(query)
    );
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<p style="color: var(--gray-text); padding: 20px;">Ничего не найдено</p>';
        return;
    }
    
    resultsContainer.innerHTML = results.map(p => {
        const productJson = JSON.stringify(p).replace(/"/g, '&quot;');
        return `
            <div class="search-result-item" style="display: flex; gap: 15px; padding: 15px; background: var(--black); border-radius: 8px; margin-bottom: 10px; cursor: pointer; transition: all 0.3s ease;" 
                 onmouseover="this.style.background='var(--dark-bg)'" 
                 onmouseout="this.style.background='var(--black)'"
                 onclick='openProductModal(${productJson})'>
                <img src="${p.images[0]}" alt="${p.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;" onerror="this.src='${createPlaceholder(p.name)}'">
                <div>
                    <h4 style="margin-bottom: 5px;">${p.name}</h4>
                    <p style="color: var(--primary-red); font-family: 'Bebas Neue', cursive; font-size: 18px;">${p.price}₽</p>
                </div>
            </div>
        `;
    }).join('');
}

// Модалы
function openSearchModal() {
    document.getElementById('searchModal').classList.add('active');
    document.getElementById('searchInput').focus();
}

function closeSearchModal() {
    document.getElementById('searchModal').classList.remove('active');
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
}

function openCartModal() {
    document.getElementById('cartModal').classList.add('active');
    updateCartUI();
}

function closeCartModal() {
    document.getElementById('cartModal').classList.remove('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

function openCheckoutModal() {
    if (cart.length === 0) {
        showNotification('Корзина пуста!');
        return;
    }
    document.getElementById('checkoutModal').classList.add('active');
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('active');
}

function toggleSizeInfo() {
    const sizeInfoText = document.getElementById('sizeInfoText');
    sizeInfoText.classList.toggle('active');
}

// Корзина
function addToCart() {
    if (!currentProduct) return;
    
    const existingItem = cart.find(item => item.id === currentProduct.id);
    
    if (existingItem) {
        showNotification('Товар уже в корзине!');
    } else {
        cart.push({ ...currentProduct });
        saveCartToStorage();
        updateCartUI();
        showNotification('✅ Товар добавлен в корзину!');
    }
    
    closeProductModal();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCartToStorage();
    updateCartUI();
    showNotification('Товар удален из корзины');
}

function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.getElementById('cartCount');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: var(--gray-text); padding: 40px;">Корзина пуста</p>';
        cartTotal.textContent = '0₽';
        cartCount.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.images[0]}" alt="${item.name}" class="cart-item-image" onerror="this.src='${createPlaceholder(item.name)}'">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price}₽</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">×</button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartTotal.textContent = `${total.toLocaleString('ru-RU')}₽`;
    cartCount.textContent = cart.length;
}

// Оформление заказа
function handleOrder(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const orderData = {
        fullName: formData.get('fullName'),
        telegram: formData.get('telegram'),
        phone: formData.get('phone'),
        measurements: formData.get('measurements'),
        items: cart,
        total: cart.reduce((sum, item) => sum + item.price, 0),
        date: new Date().toISOString()
    };
    
    // Создаем сообщение для Telegram
    const items = cart.map(item => `${item.name} - ${item.price}₽`).join('\n');
    const message = `
🛍️ НОВЫЙ ЗАКАЗ

👤 Имя: ${orderData.fullName}
📱 Telegram: ${orderData.telegram}
📞 Телефон: ${orderData.phone}

📏 Замеры:
${orderData.measurements}

🛒 Товары:
${items}

💰 Итого: ${orderData.total.toLocaleString('ru-RU')}₽
    `.trim();
    
    const telegramUrl = `https://t.me/flex_sn?text=${encodeURIComponent(message)}`;
    
    // Сохраняем заказ в статистику
    salesData.push(orderData);
    saveSalesData();
    
    // Очищаем корзину
    cart = [];
    saveCartToStorage();
    updateCartUI();
    
    // Открываем Telegram
    window.open(telegramUrl, '_blank');
    
    closeCheckoutModal();
    closeCartModal();
    
    showNotification('✅ Заказ оформлен! Переход в Telegram...');
}

// Админ панель
function toggleAdminPanel() {
    const password = prompt('Введите пароль администратора:');
    if (password === 'admin123') {
        isAdmin = true;
        document.getElementById('adminPanel').classList.add('active');
        updateAdminPanel();
        console.log('🔐 Вход в админ-панель выполнен');
    } else {
        alert('Неверный пароль!');
    }
}

function closeAdminPanel() {
    document.getElementById('adminPanel').classList.remove('active');
    isAdmin = false;
}

function openProductAddModal() {
    document.getElementById('productAddModal').style.display = 'flex';
}

function closeProductAddModal() {
    document.getElementById('productAddModal').style.display = 'none';
    document.getElementById('addProductForm').reset();
}

// Конвертация файла в Base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Обработка добавления товара
async function handleAddProduct(e) {
    e.preventDefault();
    
    console.log('📝 Начинаем добавление товара...');
    
    const formData = new FormData(e.target);
    const name = formData.get('productName');
    const price = parseInt(formData.get('productPrice'));
    const category = formData.get('productCategory');
    
    const image1 = formData.get('productImage1');
    const image2 = formData.get('productImage2');
    const image3 = formData.get('productImage3');
    
    if (!name || !price || !category || !image1 || !image2 || !image3) {
        alert('Пожалуйста, заполните все поля!');
        return;
    }
    
    try {
        showNotification('⏳ Обработка изображений...');
        
        // Конвертируем изображения в Base64
        console.log('🖼️ Конвертация изображений...');
        const images = await Promise.all([
            fileToBase64(image1),
            fileToBase64(image2),
            fileToBase64(image3)
        ]);
        
        console.log('✅ Изображения конвертированы');
        
        // Генерируем новый ID
        const allProducts = [...products.jeans, ...products.zipHoodie];
        const maxId = allProducts.length > 0 ? Math.max(...allProducts.map(p => p.id), 0) : 0;
        const newId = maxId + 1;
        
        // Создаем новый товар
        const newProduct = {
            id: newId,
            name: name,
            price: price,
            category: category,
            images: images
        };
        
        console.log('📦 Новый товар:', newProduct);
        
        // Добавляем в соответствующую категорию
        if (category === 'jeans') {
            products.jeans.push(newProduct);
            console.log('✅ Добавлено в категорию Jeans. Всего:', products.jeans.length);
        } else if (category === 'zip-hoodie') {
            products.zipHoodie.push(newProduct);
            console.log('✅ Добавлено в категорию Zip-Hoodie. Всего:', products.zipHoodie.length);
        }
        
        // КРИТИЧЕСКИ ВАЖНО: Сохраняем в localStorage
        showNotification('💾 Сохранение...');
        saveProductsToStorage();
        
        // Проверяем, что сохранилось
        const savedData = localStorage.getItem('fleexstore_products');
        if (savedData) {
            const checkData = JSON.parse(savedData);
            console.log('✅ ПРОВЕРКА: Данные в localStorage сохранены');
            console.log('   Jeans:', checkData.jeans.length);
            console.log('   Zip-Hoodie:', checkData.zipHoodie.length);
        } else {
            console.error('❌ ОШИБКА: Данные не сохранились в localStorage!');
            alert('КРИТИЧЕСКАЯ ОШИБКА: Данные не сохранены! Проверьте консоль.');
        }
        
        // Обновляем отображение
        initializeProducts();
        updateAdminPanel();
        closeProductAddModal();
        
        showNotification('✅ Товар успешно добавлен и сохранен!');
        console.log('🎉 УСПЕХ! Товар добавлен и сохранен');
        console.log('📊 Текущее состояние:');
        console.log('   - Всего Jeans:', products.jeans.length);
        console.log('   - Всего Zip-Hoodie:', products.zipHoodie.length);
        
    } catch (error) {
        console.error('❌ КРИТИЧЕСКАЯ ОШИБКА при добавлении товара:', error);
        showNotification('❌ Ошибка при добавлении товара!');
        alert('Ошибка: ' + error.message + '\n\nПроверьте консоль для подробностей.');
    }
}

function deleteProduct(productId, category) {
    if (!confirm('Вы уверены, что хотите удалить этот товар?')) return;
    
    console.log('🗑️ Удаление товара:', productId, category);
    
    if (category === 'jeans') {
        const beforeLength = products.jeans.length;
        products.jeans = products.jeans.filter(p => p.id !== productId);
        console.log('Удалено из Jeans:', beforeLength, '→', products.jeans.length);
    } else if (category === 'zip-hoodie') {
        const beforeLength = products.zipHoodie.length;
        products.zipHoodie = products.zipHoodie.filter(p => p.id !== productId);
        console.log('Удалено из Zip-Hoodie:', beforeLength, '→', products.zipHoodie.length);
    }
    
    saveProductsToStorage();
    
    initializeProducts();
    updateAdminPanel();
    
    showNotification('✅ Товар удален!');
    console.log('✅ Товар удален и изменения сохранены');
}

function updateAdminPanel() {
    const statsContainer = document.getElementById('salesStats');
    const productsContainer = document.getElementById('adminProductsList');
    
    // Статистика продаж
    const totalSales = salesData.reduce((sum, sale) => sum + sale.total, 0);
    const totalOrders = salesData.length;
    
    statsContainer.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px;">
            <div style="background: var(--black); padding: 20px; border-radius: 12px;">
                <h4 style="color: var(--gray-text); margin-bottom: 10px;">Всего заказов</h4>
                <p style="font-size: 32px; font-family: 'Bebas Neue', cursive; color: var(--primary-red);">${totalOrders}</p>
            </div>
            <div style="background: var(--black); padding: 20px; border-radius: 12px;">
                <h4 style="color: var(--gray-text); margin-bottom: 10px;">Общая сумма</h4>
                <p style="font-size: 32px; font-family: 'Bebas Neue', cursive; color: var(--primary-red);">${totalSales.toLocaleString('ru-RU')}₽</p>
            </div>
            <div style="background: var(--black); padding: 20px; border-radius: 12px;">
                <h4 style="color: var(--gray-text); margin-bottom: 10px;">Всего товаров</h4>
                <p style="font-size: 32px; font-family: 'Bebas Neue', cursive; color: var(--primary-red);">${products.jeans.length + products.zipHoodie.length}</p>
            </div>
        </div>
        <div style="max-height: 400px; overflow-y: auto;">
            ${salesData.length > 0 ? salesData.map(sale => `
                <div style="background: var(--black); padding: 15px; border-radius: 8px; margin-bottom: 10px;">
                    <p><strong>${sale.fullName}</strong> - ${sale.total}₽</p>
                    <p style="font-size: 12px; color: var(--gray-text);">${new Date(sale.date).toLocaleString('ru-RU')}</p>
                </div>
            `).join('') : '<p style="color: var(--gray-text); padding: 20px;">Нет продаж</p>'}
        </div>
    `;
    
    // Список товаров
    const allProducts = [...products.jeans, ...products.zipHoodie];
    productsContainer.innerHTML = allProducts.length > 0 ? allProducts.map(p => `
        <div style="background: var(--black); padding: 15px; border-radius: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 15px;">
                <img src="${p.images[0]}" alt="${p.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;" onerror="this.src='${createPlaceholder(p.name)}'">
                <div>
                    <p><strong>${p.name}</strong></p>
                    <p style="color: var(--primary-red);">${p.price}₽</p>
                    <p style="font-size: 12px; color: var(--gray-text);">${p.category === 'jeans' ? 'Jeans' : 'Zip-Hoodie'}</p>
                </div>
            </div>
            <button onclick="deleteProduct(${p.id}, '${p.category}')" style="background: var(--primary-red); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Удалить</button>
        </div>
    `).join('') : '<p style="color: var(--gray-text); padding: 20px;">Нет товаров. Добавьте первый товар через кнопку выше!</p>';
}

// Уведомления
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary-red);
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        z-index: 10000;
        font-weight: 600;
        box-shadow: 0 10px 30px rgba(139, 0, 0, 0.5);
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ФУНКЦИЯ ДЛЯ ПОЛНОЙ ОЧИСТКИ (используйте в консоли браузера)
function clearAllData() {
    if (confirm('Вы уверены? Это удалит ВСЕ товары и заказы!')) {
        localStorage.removeItem('fleexstore_products');
        localStorage.removeItem('fleexstore_cart');
        localStorage.removeItem('fleexstore_sales');
        
        console.log('🗑️ Все данные удалены');
        location.reload();
    }
}

// Функция для проверки состояния хранилища (для отладки)
function checkStorage() {
    console.log('=== ПРОВЕРКА ХРАНИЛИЩА ===');
    const stored = localStorage.getItem('fleexstore_products');
    console.log('localStorage (raw):', stored);
    if (stored) {
        const parsed = JSON.parse(stored);
        console.log('localStorage (parsed):', parsed);
    }
    console.log('Текущие products в памяти:', products);
    console.log('Jeans:', products.jeans.length, 'товаров');
    console.log('Zip-Hoodie:', products.zipHoodie.length, 'товаров');
}

// Добавляем анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Глобальные функции
window.openProductModal = openProductModal;
window.removeFromCart = removeFromCart;
window.deleteProduct = deleteProduct;
window.clearAllData = clearAllData;
window.checkStorage = checkStorage;

console.log('📚 Доступные команды в консоли:');
console.log('  - checkStorage() - проверить состояние хранилища');
console.log('  - clearAllData() - очистить все данные');
