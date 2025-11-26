document.addEventListener('DOMContentLoaded', function() {
    const cartContent = document.getElementById('cartContent');
    let cart = JSON.parse(localStorage.getItem('wh40kCart')) || [];
    
    function renderCart() {
        if (cart.length === 0) {
            cartContent.innerHTML = `
                <div class="empty-cart">
                    <h2>Ваша корзина пуста</h2>
                    <p>Вернитесь в магазин, чтобы добавить товары</p>
                    <a href="mag.html" class="btn">Вернуться к покупкам</a>
                </div>
            `;
            return;
        }
        
        let totalPrice = 0;
        let totalItems = 0;
        
        const cartItemsHTML = cart.map(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;
            totalItems += item.quantity;
            
            return `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image" style="${item.image}" ></div>
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price} руб. × ${item.quantity} = ${itemTotal} руб.</div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="quantity-controls">
                            <button class="quantity-btn minus-btn" data-id="${item.id}">-</button>
                            <span class="quantity-display">${item.quantity}</span>
                            <button class="quantity-btn plus-btn" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-btn" data-id="${item.id}" title="Удалить товар">🗑️</button>
                    </div>
                </div>
            `;
        }).join('');
        
        cartContent.innerHTML = `
            <div class="cart-items">
                ${cartItemsHTML}
            </div>
            <div class="cart-summary">
                <div class="summary-row">
                    <span>Товаров:</span>
                    <span>${totalItems} шт.</span>
                </div>
                <div class="summary-row summary-total">
                    <span>Итого:</span>
                    <span>${totalPrice} руб.</span>
                </div>
                <div class="summary-actions">
                    <a href="mag.html" class="btn btn-secondary btn-full">Продолжить покупки</a>
                    <button class="btn btn-full" id="checkoutBtn">Оформить заказ</button>
                </div>
            </div>
        `;
        
        // Добавляем обработчики событий
        addEventListeners();
    }
    
    function addEventListeners() {
        // Кнопки увеличения количества
        document.querySelectorAll('.plus-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const itemId = this.getAttribute('data-id');
                const item = cart.find(item => item.id === itemId);
                if (item) {
                    item.quantity += 1;
                    saveCart();
                    renderCart();
                }
            });
        });
        
        // Кнопки уменьшения количества
        document.querySelectorAll('.minus-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const itemId = this.getAttribute('data-id');
                const item = cart.find(item => item.id === itemId);
                if (item) {
                    if (item.quantity > 1) {
                        item.quantity -= 1;
                    } else {
                        // Если количество 1, удаляем товар
                        cart = cart.filter(item => item.id !== itemId);
                    }
                    saveCart();
                    renderCart();
                }
            });
        });
        
        // Кнопки удаления товара
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const itemId = this.getAttribute('data-id');
                if (confirm('Вы уверены, что хотите удалить этот товар из корзины?')) {
                    cart = cart.filter(item => item.id !== itemId);
                    saveCart();
                    renderCart();
                }
            });
        });
        
        // Кнопка оформления заказа
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', function() {
                if (cart.length === 0) {
                    alert('Корзина пуста!');
                    return;
                }
                
                alert('Спасибо за заказ! Скоро с вами свяжется сервитор для подтверждения.');
                cart = [];
                saveCart();
                renderCart();
            });
        }
    }
    
    function saveCart() {
        localStorage.setItem('wh40kCart', JSON.stringify(cart));
    }
    
    // Инициализация корзины
    renderCart();
});
