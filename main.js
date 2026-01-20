import Dashboard from './js/Dashboard.js';

// Инициализация приложения
class FitnessDashboardApp {
    constructor() {
        this.dashboard = new Dashboard('widgetsContainer');
        this.initEventListeners();
        this.addDemoWidgetsOnFirstLoad();
    }
    
    initEventListeners() {
        // Кнопки добавления виджетов
        const widgetButtons = document.querySelectorAll('.widget-btn');
        widgetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const widgetType = e.currentTarget.dataset.type;
                this.dashboard.addWidget(widgetType);
            });
        });
        
        // Кнопка сброса панели
        const resetButton = document.getElementById('resetDashboard');
        if (resetButton) {
            resetButton.addEventListener('click', () => {
                if (confirm('Вы уверены, что хотите сбросить панель? Все виджеты будут удалены.')) {
                    this.dashboard.clearDashboard();
                }
            });
        }
        
        // Кнопка сохранения настроек
        const saveButton = document.getElementById('saveDashboard');
        if (saveButton) {
            saveButton.addEventListener('click', () => {
                this.dashboard.saveToLocalStorage();
                this.dashboard.showNotification('Настройки сохранены!');
            });
        }
        
        // Кнопки переключения вида
        const gridViewBtn = document.getElementById('gridView');
        const listViewBtn = document.getElementById('listView');
        
        if (gridViewBtn) {
            gridViewBtn.addEventListener('click', () => {
                this.dashboard.switchToGridView();
                gridViewBtn.classList.add('active');
                listViewBtn.classList.remove('active');
            });
        }
        
        if (listViewBtn) {
            listViewBtn.addEventListener('click', () => {
                this.dashboard.switchToListView();
                listViewBtn.classList.add('active');
                gridViewBtn.classList.remove('active');
            });
        }
        
        // Кнопка экспорта данных
        const exportButton = document.getElementById('exportData');
        if (exportButton) {
            exportButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.dashboard.exportData();
            });
        }
        
        // Добавление демо-виджетов при первом запуске
        const addDemoButton = document.getElementById('addDemoWidgets');
        if (addDemoButton) {
            addDemoButton.addEventListener('click', () => {
                this.addDemoWidgets();
            });
        }
    }
    
    // Добавление демо-виджетов при первом запуске
    addDemoWidgetsOnFirstLoad() {
        // Проверяем, первый ли это запуск (нет сохраненных данных)
        const isFirstLoad = !localStorage.getItem('fitnessDashboard');
        
        if (isFirstLoad && this.dashboard.widgets.length === 0) {
            // Ждем немного, чтобы пользователь увидел интерфейс
            setTimeout(() => {
                if (confirm('Хотите добавить демо-виджеты для знакомства с функционалом?')) {
                    this.addDemoWidgets();
                }
            }, 1000);
        }
    }
    
    // Добавление набора демо-виджетов
    addDemoWidgets() {
        // Добавляем несколько виджетов для демонстрации
        this.dashboard.addWidget('stepCounter', {
            steps: 5247,
            goal: 10000
        });
        
        this.dashboard.addWidget('weather', {
            city: 'Москва'
        });
        
        this.dashboard.addWidget('quote');
        
        this.dashboard.addWidget('nutrition', {
            meals: [
                { id: 1, name: 'Завтрак', calories: 350, time: '08:00', completed: true },
                { id: 2, name: 'Обед', calories: 550, time: '13:00', completed: true },
                { id: 3, name: 'Ужин', calories: 400, time: '19:00', completed: false },
                { id: 4, name: 'Перекус', calories: 150, time: '16:00', completed: false }
            ],
            dailyGoal: 2000
        });
        
        this.dashboard.addWidget('water', {
            currentIntake: 750,
            dailyGoal: 2000,
            intakeHistory: [
                { time: '08:00', amount: 250 },
                { time: '10:30', amount: 250 },
                { time: '12:00', amount: 250 }
            ]
        });
        
        this.dashboard.showNotification('Демо-виджеты добавлены!');
    }
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    const app = new FitnessDashboardApp();
    
    // Для отладки - добавляем в глобальную область видимости
    window.app = app;
});