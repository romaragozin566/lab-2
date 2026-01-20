// Базовый класс для всех UI-компонентов (виджетов)
export default class UIComponent {
    constructor(config = {}) {
        this.id = config.id || `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        this.title = config.title || 'Виджет';
        this.type = config.type || 'base';
        this.icon = config.icon || 'fas fa-cube';
        this.isMinimized = false;
        this.isLoaded = false;
        
        // DOM элементы
        this.element = null;
        this.headerElement = null;
        this.contentElement = null;
        
        // Конфигурация по умолчанию
        this.config = {
            color: config.color || '#4CAF50',
            ...config
        };
    }
    
    // Абстрактный метод для рендеринга содержимого виджета
    renderContent() {
        throw new Error('Метод renderContent должен быть реализован в дочернем классе');
    }
    
    // Основной метод рендеринга виджета
    render() {
        // Создаем основной контейнер виджета
        this.element = document.createElement('div');
        this.element.className = `widget widget-${this.type}`;
        this.element.id = this.id;
        this.element.dataset.widgetType = this.type;
        
        // Добавляем заголовок виджета с кнопками управления
        this.headerElement = document.createElement('div');
        this.headerElement.className = 'widget-header';
        this.headerElement.innerHTML = `
            <div class="widget-title">
                <i class="${this.icon}"></i>
                <h3>${this.title}</h3>
            </div>
            <div class="widget-controls">
                <button class="widget-btn minimize-btn" title="Свернуть">
                    <i class="fas fa-minus"></i>
                </button>
                <button class="widget-btn close-btn" title="Закрыть">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Создаем контейнер для содержимого виджета
        this.contentElement = document.createElement('div');
        this.contentElement.className = 'widget-content';
        
        // Добавляем элементы в основной контейнер
        this.element.appendChild(this.headerElement);
        this.element.appendChild(this.contentElement);
        
        // Рендерим содержимое виджета
        this.renderContent();
        
        // Добавляем обработчики событий
        this.addEventListeners();
        
        return this.element;
    }
    
    // Добавление обработчиков событий
    addEventListeners() {
        // Обработчик для кнопки сворачивания
        const minimizeBtn = this.element.querySelector('.minimize-btn');
        minimizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMinimize();
        });
        
        // Обработчик для кнопки закрытия
        const closeBtn = this.element.querySelector('.close-btn');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.destroy();
        });
        
        // Перетаскивание виджета
        this.makeDraggable();
    }
    
    // Сворачивание/разворачивание виджета
    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        
        if (this.isMinimized) {
            this.contentElement.style.display = 'none';
            this.element.classList.add('minimized');
            this.element.querySelector('.minimize-btn i').className = 'fas fa-plus';
        } else {
            this.contentElement.style.display = 'block';
            this.element.classList.remove('minimized');
            this.element.querySelector('.minimize-btn i').className = 'fas fa-minus';
        }
    }
    
    // Сделать виджет перетаскиваемым
    makeDraggable() {
        const header = this.headerElement;
        const widget = this.element;
        
        header.style.cursor = 'move';
        
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        
        header.onmousedown = dragMouseDown;
        
        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            
            // Получаем начальную позицию курсора
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        
        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            
            // Вычисляем новую позицию
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            // Устанавливаем новую позицию
            widget.style.top = (widget.offsetTop - pos2) + "px";
            widget.style.left = (widget.offsetLeft - pos1) + "px";
            widget.style.position = 'absolute';
            widget.style.zIndex = '1000';
        }
        
        function closeDragElement() {
            // Останавливаем перетаскивание
            document.onmouseup = null;
            document.onmousemove = null;
            
            // Возвращаем виджет в сетку
            setTimeout(() => {
                widget.style.position = '';
                widget.style.top = '';
                widget.style.left = '';
                widget.style.zIndex = '';
            }, 0);
        }
    }
    
    // Обновление виджета
    update(config) {
        if (config.title) {
            this.title = config.title;
            const titleElement = this.element.querySelector('.widget-title h3');
            if (titleElement) {
                titleElement.textContent = this.title;
            }
        }
        
        if (config.color) {
            this.config.color = config.color;
            this.element.style.borderTopColor = config.color;
        }
        
        // Обновляем содержимое
        if (typeof this.onUpdate === 'function') {
            this.onUpdate(config);
        }
    }
    
    // Удаление виджета
    destroy() {
        // Удаляем все обработчики событий
        const minimizeBtn = this.element.querySelector('.minimize-btn');
        const closeBtn = this.element.querySelector('.close-btn');
        
        if (minimizeBtn) {
            const newMinimizeBtn = minimizeBtn.cloneNode(true);
            minimizeBtn.parentNode.replaceChild(newMinimizeBtn, minimizeBtn);
        }
        
        if (closeBtn) {
            const newCloseBtn = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        }
        
        // Вызываем метод очистки, если он определен
        if (typeof this.cleanup === 'function') {
            this.cleanup();
        }
        
        // Удаляем элемент из DOM
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        
        // Очищаем ссылки
        this.element = null;
        this.headerElement = null;
        this.contentElement = null;
    }
}