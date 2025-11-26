document.addEventListener('DOMContentLoaded', function() {
    const orderForm = document.getElementById('orderForm');
    
    orderForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Получаем значения полей формы
        const email = document.getElementById('email').value;
        const orderNumber = document.getElementById('orderNumber').value;
        
        // Проверяем, что номер заказа состоит из 5 цифр
        if (!/^\d{5}$/.test(orderNumber)) {
            alert('Номер заказа должен состоять из 5 цифр');
            return;
        }
        
        // Показываем сообщение об успешной отправке
        alert(`Мастер вокса направил вам на когитатор (${email}) сообщение о статусе вашего заказа`);
        
        // Сбрасываем форму
        this.reset();
    });
    
    // Дополнительная валидация для поля номера заказа
    const orderNumberInput = document.getElementById('orderNumber');
    orderNumberInput.addEventListener('input', function() {
        // Удаляем все нецифровые символы
        this.value = this.value.replace(/\D/g, '');
        
        // Ограничиваем длину до 5 символов
        if (this.value.length > 5) {
            this.value = this.value.slice(0, 5);
        }
    });
});