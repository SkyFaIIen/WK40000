document.addEventListener('DOMContentLoaded', function() {
    // Корзина
    let cart = JSON.parse(localStorage.getItem('wh40kCart')) || [];
    const cartSummary = document.getElementById('cartSummary');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const goToCartBtn = document.getElementById('goToCartBtn');
    
    // Функция сохранения корзины в localStorage
    function saveCartToStorage() {
        localStorage.setItem('wh40kCart', JSON.stringify(cart));
    }
    
    // Функция обновления корзины
    function updateCart() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        cartItems.textContent = `Товаров: ${totalItems}`;
        cartTotal.textContent = `Сумма: ${totalPrice} руб.`;
        
        if (totalItems > 0) {
            cartSummary.style.display = 'block';
        } else {
            cartSummary.style.display = 'none';
        }
        
        saveCartToStorage();
    }
    
    // Добавление товара в корзину
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const id = this.getAttribute('data-id');
            const name = this.getAttribute('data-name');
            const price = parseInt(this.getAttribute('data-price'));
            const image = this.getAttribute('data-image');
            
            // Проверяем, есть ли товар уже в корзине
            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1,
                    image: image
                });
            }
            
            updateCart();
        });
    });
    
    // Переход в корзину
    goToCartBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'cart.html';
    });
    
    // Функция сортировки товаров
    function sortMerch() {
        const sortValue = document.getElementById('sort').value;
        const merchContainer = document.querySelector('.merch-grid');
        const merchItems = Array.from(document.querySelectorAll('.merch-item'));
        
        // Сортируем массив товаров
        merchItems.sort((a, b) => {
            const priceA = parseInt(a.querySelector('.price').textContent.replace(/\D/g, ''));
            const priceB = parseInt(b.querySelector('.price').textContent.replace(/\D/g, ''));
            const nameA = a.querySelector('h3').textContent.toLowerCase();
            const nameB = b.querySelector('h3').textContent.toLowerCase();
            
            switch(sortValue) {
                case 'price-low':
                    return priceA - priceB; // Дешевые сначала
                case 'price-high':
                    return priceB - priceA; // Дорогие сначала
                case 'name':
                    return nameA.localeCompare(nameB); // А-Я
                default:
                    return 0; // Исходный порядок
            }
        });
        
        // Очищаем контейнер и добавляем отсортированные товары
        merchContainer.innerHTML = '';
        merchItems.forEach(item => {
            merchContainer.appendChild(item);
        });
        
        // Обновляем обработчики событий для кнопок
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                const id = this.getAttribute('data-id');
                const name = this.getAttribute('data-name');
                const price = parseInt(this.getAttribute('data-price'));
                const image = this.getAttribute('data-image');
                
                const existingItem = cart.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({
                        id: id,
                        name: name,
                        price: price,
                        quantity: 1,
                        image: image
                    });
                }
                
                updateCart();
                alert(`Товар "${name}" добавлен в корзину!`);
            });
        });
    }
    
    // Фильтр
    const categoryFilter = document.getElementById('category');
    const factionFilter = document.getElementById('faction');
    const sortFilter = document.getElementById('sort');
    const merchItems = document.querySelectorAll('.merch-item');
    
    function filterMerch() {
        const categoryValue = categoryFilter.value;
        const factionValue = factionFilter.value;
        
        merchItems.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            const itemFaction = item.getAttribute('data-faction');
            
            const categoryMatch = categoryValue === 'all' || itemCategory === categoryValue;
            const factionMatch = factionValue === 'all' || itemFaction === factionValue;
            
            if (categoryMatch && factionMatch) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
        
        // Сортировка ссаная
        sortMerch();
    }
    
    categoryFilter.addEventListener('change', filterMerch);
    factionFilter.addEventListener('change', filterMerch);
    sortFilter.addEventListener('change', sortMerch);
    
    // Обработчик для формы обратной связи
    document.querySelector('.form').addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Спасибо за ваше сообщение! Император защищает!');
        this.reset();
    });
    
    // Инициализация корзины при загрузке
    updateCart();
});
