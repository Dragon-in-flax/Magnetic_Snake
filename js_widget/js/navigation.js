
// Находит кнопку мобильного меню
const burger = document.getElementById('burger');

// Находит само мобильное меню
const mobileMenu = document.getElementById('mobile-menu');

// Проверяет, что оба элемента существуют
if (burger && mobileMenu) {

    // Открывает или закрывает меню при нажатии
    burger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
    });

    // Закрывает меню после перехода по ссылке
    const menuLinks = mobileMenu.querySelectorAll('.mobile-link');

    menuLinks.forEach((link) => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
        });
    });

}
