/* Органик Авто — главная: включает анимации вступления; если home.js не загрузился за 3 с, показывает всё без анимаций. */
document.documentElement.classList.add('js');
setTimeout(function () { if (!window.__oaHome) document.documentElement.classList.remove('js'); }, 3000);
