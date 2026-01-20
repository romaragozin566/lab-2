import StepCounterWidget from './widgets/StepCounterWidget.js';
import WeatherWidget from './widgets/WeatherWidget.js';
import QuoteWidget from './widgets/QuoteWidget.js';
import NutritionWidget from './widgets/NutritionWidget.js';
import WaterIntakeWidget from './widgets/WaterIntakeWidget.js';

export default class Dashboard {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.widgets = [];
        this.widgetCount = 0;
        this.isGridView = true;
        
        // Инициализация
        this.init();
    }
    
    init() {
        if (!this.container) {
            console.error('Контейнер для виджетов не найден!');
            return;
        }
        
        // Загружаем сохраненные виджеты из localStorage
        this.loadFromLocalStorage();
        
        // Обновляем счетчик виджетов
        this.updateWidgetCount();
        
        // Если нет сохраненных виджетов, показываем сообщение
        if (this.widgets.length === 0) {
            this.showEmptyMessage();
        }
    }
    
    // Добавление виджета
    addWidget(widgetType, config = {}) {
        let widget;
        
        switch (widgetType) {
            case 'stepCounter':
                widget = new StepCounterWidget({
                    id: `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    ...config
                });
                break;
                
            case 'weather':
                widget = new WeatherWidget({
                    id: `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    ...config
                });
                break;
                
            case 'quote':
                widget = new QuoteWidget({
                    id: `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    ...config
                });
                break;
                
            case 'nutrition':
                widget = new NutritionWidget({
                    id: `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    ...config
                });
                break;
                
            case 'water':
                widget = new WaterIntakeWidget({
                    id: `widget-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    ...config
                });
                break;
                
            default:
                console.error('Неизвестный тип виджета:', widgetType);
                return null;
        }
        
        // Добавляем виджет в массив
        this.widgets.push(widget);
        
        // Скрываем сообщение о пустой панели
        this.hideEmptyMessage();
        
        // Рендерим виджет
        const widgetElement = widget.render();
        
        // Добавляем виджет в контейнер
        this.container.appendChild(widgetElement);
        
        // Обновляем счетчик виджетов
        this.updateWidgetCount();
        
        // Сохраняем в localStorage
        this.saveToLocalStorage();
        
        // Показываем уведомление
        this.showNotification(`Виджет "${widget.title}" добавлен!`);
        
        return widget;
    }
    
    // Удаление виджета
    removeWidget(widgetId) {
        const widgetIndex = this.widgets.findIndex(w => w.id === widgetId);
        
        if (widgetIndex !== -1) {
            const widget = this.widgets[widgetIndex];
            
            // Вызываем метод destroy виджета
            widget.destroy();
            
            // Удаляем из массива
            this.widgets.splice(widgetIndex, 1);
            
            // Обновляем счетчик виджетов
            this.updateWidgetCount();
            
            // Сохраняем в localStorage
            this.saveToLocalStorage();
            
            // Если виджетов нет, показываем сообщение
            if (this.widgets.length === 0) {
                this.showEmptyMessage();
            }
            
            // Показываем уведомление
            this.showNotification(`Виджет "${widget.title}" удален!`);
            
            return true;
        }
        
        return false;
    }
    
    // Получение виджета по ID
    getWidget(widgetId) {
        return this.widgets.find(w => w.id === widgetId);
    }
    
    // Очистка всех виджетов
    clearDashboard() {
        // Удаляем все виджеты
        this.widgets.forEach(widget => {
            widget.destroy();
        });
        
        // Очищаем массив
        this.widgets = [];
        
        // Обновляем счетчик
        this.updateWidgetCount();
        
        // Показываем сообщение о пустой панели
        this.showEmptyMessage();
        
        // Очищаем localStorage
        localStorage.removeItem('fitnessDashboard');
        
        // Показываем уведомление
        this.showNotification('Панель сброшена!');
    }
    
    // Сохранение в localStorage
    saveToLocalStorage() {
        try {
            // Подготавливаем данные для сохранения
            const saveData = {
                widgets: this.widgets.map(widget => ({
                    type: widget.type,
                    config: {
                        id: widget.id,
                        title: widget.title,
                        color: widget.config.color,
                        // Сохраняем специфичные данные для каждого типа виджета
                        ...this.getWidgetSaveData(widget)
                    }
                })),
                layout: this.isGridView ? 'grid' : 'list'
            };
            
            localStorage.setItem('fitnessDashboard', JSON.stringify(saveData));
        } catch (error) {
            console.error('Ошибка при сохранении в localStorage:', error);
        }
    }
    
    // Получение данных для сохранения виджета
    getWidgetSaveData(widget) {
        switch (widget.type) {
            case 'stepCounter':
                return {
                    steps: widget.steps,
                    goal: widget.goal,
                    lastUpdated: widget.lastUpdated,
                    weeklyData: widget.weeklyData
                };
                
            case 'weather':
                return {
                    city: widget.city,
                    weatherData: widget.weatherData,
                    lastFetchTime: widget.lastFetchTime
                };
                
            case 'quote':
                return {
                    quote: widget.currentQuote
                };
                
            case 'nutrition':
                return {
                    meals: widget.meals,
                    dailyGoal: widget.dailyGoal
                };
                
            case 'water':
                return {
                    currentIntake: widget.currentIntake,
                    dailyGoal: widget.dailyGoal,
                    intakeHistory: widget.intakeHistory
                };
                
            default:
                return {};
        }
    }
    
    // Загрузка из localStorage
    loadFromLocalStorage() {
        try {
            const savedData = localStorage.getItem('fitnessDashboard');
            
            if (savedData) {
                const data = JSON.parse(savedData);
                
                // Восстанавливаем виджеты
                data.widgets.forEach(widgetData => {
                    this.addWidget(widgetData.type, widgetData.config);
                });
                
                // Восстанавливаем layout
                if (data.layout === 'list') {
                    this.switchToListView();
                } else {
                    this.switchToGridView();
                }
            }
        } catch (error) {
            console.error('Ошибка при загрузке из localStorage:', error);
        }
    }
    
    // Переключение на вид сетки
    switchToGridView() {
        this.isGridView = true;
        this.container.classList.remove('list-view');
        this.container.classList.add('grid-view');
    }
    
    // Переключение на вид списка
    switchToListView() {
        this.isGridView = false;
        this.container.classList.remove('grid-view');
        this.container.classList.add('list-view');
    }
    
    // Показ сообщения о пустой панели
    showEmptyMessage() {
        // Удаляем существующее сообщение, если есть
        const existingMessage = this.container.querySelector('.empty-dashboard');
        if (existingMessage) {
            return;
        }
        
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-dashboard';
        emptyMessage.innerHTML = `
            <i class="fas fa-plus-circle"></i>
            <h3>Добавьте первый виджет</h3>
            <p>Используйте боковую панель, чтобы добавить виджеты на панель управления</p>
        `;
        
        this.container.appendChild(emptyMessage);
    }
    
    // Скрытие сообщения о пустой панели
    hideEmptyMessage() {
        const emptyMessage = this.container.querySelector('.empty-dashboard');
        if (emptyMessage) {
            emptyMessage.remove();
        }
    }
    
    // Обновление счетчика виджетов
    updateWidgetCount() {
        const countElement = document.getElementById('widgetCount');
        if (countElement) {
            countElement.textContent = this.widgets.length;
        }
    }
    
    // Показать уведомление
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'dashboard-notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Экспорт данных
    exportData() {
        const exportData = {
            dashboard: {
                widgetsCount: this.widgets.length,
                exportDate: new Date().toISOString()
            },
            widgets: this.widgets.map(widget => ({
                type: widget.type,
                title: widget.title,
                data: this.getWidgetExportData(widget)
            }))
        };
        
        // Создаем файл для скачивания
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `fitness-dashboard-${new Date().toISOString().slice(0,10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        // Показываем уведомление
        this.showNotification('Данные экспортированы!');
    }
    
    // Получение данных для экспорта виджета
    getWidgetExportData(widget) {
        switch (widget.type) {
            case 'stepCounter':
                return {
                    steps: widget.steps,
                    goal: widget.goal,
                    progress: `${Math.min((widget.steps / widget.goal) * 100, 100).toFixed(1)}%`
                };
                
            case 'weather':
                return {
                    city: widget.city,
                    temperature: widget.weatherData ? `${Math.round(widget.weatherData.main.temp - 273.15)}°C` : 'Нет данных',
                    condition: widget.weatherData ? widget.weatherData.weather[0].description : 'Нет данных'
                };
                
            case 'quote':
                return {
                    text: widget.currentQuote ? widget.currentQuote.text : 'Нет данных',
                    author: widget.currentQuote ? widget.currentQuote.author : 'Нет данных'
                };
                
            case 'nutrition':
                return {
                    consumedCalories: widget.consumedCalories,
                    dailyGoal: widget.dailyGoal,
                    meals: widget.meals.length,
                    completedMeals: widget.meals.filter(m => m.completed).length
                };
                
            case 'water':
                return {
                    currentIntake: widget.currentIntake,
                    dailyGoal: widget.dailyGoal,
                    progress: `${Math.min((widget.currentIntake / widget.dailyGoal) * 100, 100).toFixed(1)}%`
                };
                
            default:
                return {};
        }
    }
}