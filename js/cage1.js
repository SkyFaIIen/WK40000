document.addEventListener('DOMContentLoaded', function() {
    const cartContent = document.getElementById('cartContent');
    let cart = JSON.parse(localStorage.getItem('wh40kCart')) || [];
    
    // Функция генерации случайного пятизначного кода отслеживания
    function generateTrackingCode() {
        return Math.floor(10000 + Math.random() * 90000);
    }
    
    // Функция для отображения модального окна ввода адреса
    function showAddressModal() {
        return new Promise((resolve) => {
            // Создаем модальное окно
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100%';
            modal.style.height = '100%';
            modal.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
            modal.style.display = 'flex';
            modal.style.justifyContent = 'center';
            modal.style.alignItems = 'center';
            modal.style.zIndex = '1000';
            
            // Содержимое модального окна
            modal.innerHTML = `
                <div style="background: #1a1a1a; padding: 30px; border-radius: 10px; border: 2px solid #8B0000; max-width: 500px; width: 90%;">
                    <h2 style="color: #8B0000; margin-bottom: 20px; text-align: center;">Введите адрес доставки</h2>
                    <form id="addressForm">
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; color: #e0e0e0;">ФИО:</label>
                            <input type="text" id="fullName" required 
                                   style="width: 100%; padding: 10px; background: #333; border: 1px solid #444; border-radius: 5px; color: #e0e0e0;">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; color: #e0e0e0;">Телефон:</label>
                            <input type="tel" id="phone" required 
                                   style="width: 100%; padding: 10px; background: #333; border: 1px solid #444; border-radius: 5px; color: #e0e0e0;">
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; color: #e0e0e0;">Адрес доставки:</label>
                            <textarea id="address" required rows="3" 
                                      style="width: 100%; padding: 10px; background: #333; border: 1px solid #444; border-radius: 5px; color: #e0e0e0; resize: vertical;"></textarea>
                        </div>
                        <div style="margin-bottom: 15px;">
                            <label style="display: block; margin-bottom: 5px; color: #e0e0e0;">Комментарий к заказу:</label>
                            <textarea id="comment" rows="2" 
                                      style="width: 100%; padding: 10px; background: #333; border: 1px solid #444; border-radius: 5px; color: #e0e0e0; resize: vertical;"></textarea>
                        </div>
                        <div style="display: flex; gap: 10px; margin-top: 25px;">
                            <button type="button" id="cancelBtn" class="btn btn-secondary" style="flex: 1;">Отмена</button>
                            <button type="submit" class="btn" style="flex: 1;">Подтвердить заказ</button>
                        </div>
                    </form>
                </div>
            `;
        
        document.body.appendChild(modal);
        
        // Получаем поле телефона
        const phoneInput = modal.querySelector('#phone');
        
        // Обработчик ввода для поля телефона
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value;
            
            // Разрешаем только цифры и знак + в начале
            if (value.startsWith('+')) {
                // Если начинается с +, то после него только цифры
                value = '+' + value.slice(1).replace(/[^0-9]/g, '');
            } else {
                // Если не начинается с +, то только цифры
                value = value.replace(/[^0-9]/g, '');
            }
            
            e.target.value = value;
        });
        
        // Обработчик нажатия клавиш для поля телефона
        phoneInput.addEventListener('keydown', function(e) {
            // Разрешаем: Backspace, Delete, Tab, Escape, Enter, стрелки
            if ([8, 9, 27, 13, 46].includes(e.keyCode) || 
                // Разрешаем: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
                (e.keyCode === 65 && e.ctrlKey === true) || 
                (e.keyCode === 67 && e.ctrlKey === true) ||
                (e.keyCode === 86 && e.ctrlKey === true) ||
                (e.keyCode === 88 && e.ctrlKey === true) ||
                // Разрешаем: Home, End, стрелки влево/вправо
                (e.keyCode >= 35 && e.keyCode <= 39)) {
                return;
            }
            
            // Разрешаем цифры и знак +
            if ((e.keyCode < 48 || e.keyCode > 57) && 
                (e.keyCode < 96 || e.keyCode > 105) && 
                e.keyCode !== 107 && e.keyCode !== 187) { // 107 и 187 - коды для +
                e.preventDefault();
            }
            
            // Проверяем, можно ли вводить + (только в начале)
            if ((e.keyCode === 107 || e.keyCode === 187) && this.value.length > 0) {
                e.preventDefault();
            }
        });
        
        // Обработчик вставки текста
        phoneInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            let cleanedText = pastedText.replace(/[^0-9+]/g, '');
            
            // Если вставленный текст содержит +, оставляем только первый + и цифры после него
            if (cleanedText.includes('+')) {
                cleanedText = '+' + cleanedText.replace(/[^0-9]/g, '');
            }
            
            // Вставляем очищенный текст
            const startPos = this.selectionStart;
            const endPos = this.selectionEnd;
            const currentValue = this.value;
            
            this.value = currentValue.substring(0, startPos) + 
                        cleanedText + 
                        currentValue.substring(endPos);
        });
        
        // Обработчик отправки формы
        const form = modal.querySelector('#addressForm');
        const cancelBtn = modal.querySelector('#cancelBtn');
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const addressData = {
                fullName: document.getElementById('fullName').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                comment: document.getElementById('comment').value
            };
            
            // Проверяем, что все обязательные поля заполнены
            if (!addressData.fullName || !addressData.phone || !addressData.address) {
                alert('Пожалуйста, заполните все обязательные поля!');
                return;
            }
            
            // Дополнительная проверка телефона
            if (addressData.phone.length < 10 || addressData.phone.length > 13) {
                alert('Пожалуйста, введите корректный номер телефона');
                return;
            }
            
            document.body.removeChild(modal);
            resolve(addressData);
        });
            // Обработчик отмены
            cancelBtn.addEventListener('click', function() {
                document.body.removeChild(modal);
                resolve(null);
            });
            
            // Закрытие по клику вне модального окна
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    document.body.removeChild(modal);
                    resolve(null);
                }
            });
        });
    }
    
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
            checkoutBtn.addEventListener('click', async function() {
                if (cart.length === 0) {
                    alert('Корзина пуста!');
                    return;
                }
                
                // Показываем модальное окно для ввода адреса
                const addressData = await showAddressModal();
                
                // Если пользователь ввел адрес (не нажал отмену)
                if (addressData) {
                    const trackingCode = generateTrackingCode();
                    
                    // Сохраняем информацию о заказе в localStorage
                    const order = {
                        id: Date.now(),
                        trackingCode: trackingCode,
                        items: [...cart],
                        address: addressData,
                        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                        date: new Date().toLocaleString('ru-RU')
                    };
                    
                    saveOrder(order);
                    
                    alert(`Спасибо за заказ!\n\nВаш код для отслеживания: ${trackingCode}\nАдрес доставки: ${addressData.address}\n\nСкоро с вами свяжется сервитор для подтверждения.`);
                    
                    // Очищаем корзину
                    cart = [];
                    saveCart();
                    renderCart();
                }
            });
        }
    }
    
    function saveOrder(order) {
        const orders = JSON.parse(localStorage.getItem('wh40kOrders')) || [];
        orders.push(order);
        localStorage.setItem('wh40kOrders', JSON.stringify(orders));
    }
    
    function saveCart() {
        localStorage.setItem('wh40kCart', JSON.stringify(cart));
    }
    
    // Инициализация корзины
    renderCart();
});
