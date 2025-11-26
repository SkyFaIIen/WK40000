// Скрипт для интерактивной ленты
document.addEventListener('DOMContentLoaded', function() {
    const ribbonContainer = document.getElementById('ribbonContainer');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    // Функция для прокрутки ленты
    function scrollRibbon(direction) {
        const scrollAmount = 300;
        ribbonContainer.scrollBy({
            left: direction * scrollAmount,
            behavior: 'smooth'
        });
    }
    
    // Обработчики для кнопок навигации
    prevBtn.addEventListener('click', () => scrollRibbon(-1));
    nextBtn.addEventListener('click', () => scrollRibbon(1));
    
    // Обработчик для формы
    document.querySelector('.form').addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Спасибо за ваше сообщение! Император защищает!');
        this.reset();
    });
});
