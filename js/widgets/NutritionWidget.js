import UIComponent from '../UIComponent.js';

export default class NutritionWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Питание',
            icon: 'fas fa-apple-alt',
            type: 'nutrition',
            color: '#9C27B0',
            ...config
        });
        
        this.meals = config.meals || [
            { id: 1, name: 'Завтрак', calories: 350, time: '08:00', completed: true },
            { id: 2, name: 'Обед', calories: 550, time: '13:00', completed: false },
            { id: 3, name: 'Ужин', calories: 400, time: '19:00', completed: false },
            { id: 4, name: 'Перекус', calories: 150, time: '16:00', completed: false }
        ];
        
        this.dailyGoal = config.dailyGoal || 2000;
        this.consumedCalories = this.calculateConsumedCalories();
    }
    
    calculateConsumedCalories() {
        return this.meals
            .filter(meal => meal.completed)
            .reduce((total, meal) => total + meal.calories, 0);
    }
    
    renderContent() {
        const progress = Math.min((this.consumedCalories / this.dailyGoal) * 100, 100);
        const remainingCalories = this.dailyGoal - this.consumedCalories;
        
        this.contentElement.innerHTML = `
            <div class="nutrition-content">
                <div class="nutrition-summary">
                    <div class="calories-display">
                        <div class="calories-consumed">
                            <span class="calories-number">${this.consumedCalories}</span>
                            <span class="calories-label">ккал потреблено</span>
                        </div>
                        <div class="calories-remaining">
                            <span class="calories-label">Осталось:</span>
                            <span class="calories-number">${remainingCalories}</span>
                            <span class="calories-label">ккал</span>
                        </div>
                    </div>
                    
                    <div class="calories-goal">
                        <span class="goal-label">Дневная цель:</span>
                        <span class="goal-number">${this.dailyGoal}</span>
                        <span class="goal-label">ккал</span>
                    </div>
                    
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div class="progress-text">${progress.toFixed(1)}% от цели</div>
                    </div>
                </div>
                
                <div class="meals-list">
                    <h4>Приемы пищи сегодня</h4>
                    <div class="meals-container">
                        ${this.meals.map(meal => this.renderMealItem(meal)).join('')}
                    </div>
                </div>
                
                <div class="add-meal-section">
                    <h4>Добавить прием пищи</h4>
                    <div class="add-meal-form">
                        <input type="text" class="meal-name-input" placeholder="Название (например, Обед)">
                        <input type="number" class="meal-calories-input" placeholder="Ккал" min="0" max="5000">
                        <button class="action-btn add-meal-btn">
                            <i class="fas fa-plus"></i> Добавить
                        </button>
                    </div>
                </div>
                
                <div class="nutrition-tips">
                    <h4>Совет по питанию</h4>
                    <div class="tip-content">
                        <i class="fas fa-lightbulb"></i>
                        <p>${this.getRandomTip()}</p>
                    </div>
                </div>
            </div>
        `;
        
        this.addNutritionListeners();
    }
    
    renderMealItem(meal) {
        return `
            <div class="meal-item ${meal.completed ? 'completed' : ''}" data-id="${meal.id}">
                <div class="meal-checkbox">
                    <input type="checkbox" ${meal.completed ? 'checked' : ''}>
                </div>
                <div class="meal-info">
                    <div class="meal-name">${meal.name}</div>
                    <div class="meal-time">${meal.time}</div>
                </div>
                <div class="meal-calories">${meal.calories} ккал</div>
                <div class="meal-actions">
                    <button class="meal-action-btn delete-meal" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }
    
    getRandomTip() {
        const tips = [
            "Пейте воду перед каждым приемом пищи — это помогает контролировать аппетит.",
            "Ешьте медленно, тщательно пережевывая пищу — это улучшает пищеварение.",
            "Включайте в каждый прием пищи белки, жиры и углеводы.",
            "Старайтесь не пропускать завтрак — это самый важный прием пищи.",
            "Ешьте больше овощей — они богаты клетчаткой и витаминами.",
            "Ограничьте потребление сахара и обработанных продуктов.",
            "Планируйте приемы пищи заранее — это помогает придерживаться здорового питания."
        ];
        
        return tips[Math.floor(Math.random() * tips.length)];
    }
    
    addNutritionListeners() {
        // Чекбоксы завершения приема пищи
        const checkboxes = this.contentElement.querySelectorAll('.meal-item input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const mealId = parseInt(e.target.closest('.meal-item').dataset.id);
                this.toggleMealCompletion(mealId);
            });
        });
        
        // Кнопки удаления приема пищи
        const deleteButtons = this.contentElement.querySelectorAll('.delete-meal');
        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const mealId = parseInt(e.target.closest('.meal-item').dataset.id);
                this.deleteMeal(mealId);
            });
        });
        
        // Кнопка добавления приема пищи
        const addButton = this.contentElement.querySelector('.add-meal-btn');
        if (addButton) {
            addButton.addEventListener('click', () => {
                this.addNewMeal();
            });
        }
        
        // Ввод в поле калорий
        const caloriesInput = this.contentElement.querySelector('.meal-calories-input');
        if (caloriesInput) {
            caloriesInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addNewMeal();
                }
            });
        }
    }
    
    toggleMealCompletion(mealId) {
        const meal = this.meals.find(m => m.id === mealId);
        if (meal) {
            meal.completed = !meal.completed;
            this.consumedCalories = this.calculateConsumedCalories();
            this.updateNutritionDisplay();
        }
    }
    
    deleteMeal(mealId) {
        this.meals = this.meals.filter(m => m.id !== mealId);
        this.consumedCalories = this.calculateConsumedCalories();
        this.renderContent();
    }
    
    addNewMeal() {
        const nameInput = this.contentElement.querySelector('.meal-name-input');
        const caloriesInput = this.contentElement.querySelector('.meal-calories-input');
        
        const name = nameInput.value.trim();
        const calories = parseInt(caloriesInput.value);
        
        if (!name || isNaN(calories) || calories <= 0) {
            this.showError('Введите название и корректное количество калорий');
            return;
        }
        
        const newMeal = {
            id: Date.now(),
            name: name,
            calories: calories,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            completed: false
        };
        
        this.meals.push(newMeal);
        
        // Очищаем поля ввода
        nameInput.value = '';
        caloriesInput.value = '';
        
        this.consumedCalories = this.calculateConsumedCalories();
        this.renderContent();
        
        this.showNotification(`Прием пищи "${name}" добавлен!`);
    }
    
    updateNutritionDisplay() {
        const progress = Math.min((this.consumedCalories / this.dailyGoal) * 100, 100);
        const remainingCalories = this.dailyGoal - this.consumedCalories;
        
        // Обновляем отображение калорий
        const caloriesNumber = this.contentElement.querySelector('.calories-number');
        if (caloriesNumber) {
            caloriesNumber.textContent = this.consumedCalories;
        }
        
        const remainingNumber = this.contentElement.querySelector('.calories-remaining .calories-number');
        if (remainingNumber) {
            remainingNumber.textContent = remainingCalories;
        }
        
        // Обновляем прогресс
        const progressFill = this.contentElement.querySelector('.progress-fill');
        const progressText = this.contentElement.querySelector('.progress-text');
        
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (progressText) progressText.textContent = `${progress.toFixed(1)}% от цели`;
    }
    
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        const form = this.contentElement.querySelector('.add-meal-form');
        if (form) {
            form.appendChild(errorDiv);
            
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 3000);
        }
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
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
}