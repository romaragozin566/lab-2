import UIComponent from '../UIComponent.js';

export default class StepCounterWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Счётчик шагов',
            icon: 'fas fa-walking',
            type: 'stepCounter',
            color: '#4CAF50',
            ...config
        });
        
        this.steps = config.steps || 0;
        this.goal = config.goal || 10000;
        this.lastUpdated = config.lastUpdated || new Date().toLocaleDateString();
        
        // Данные для графика (последние 7 дней)
        this.weeklyData = config.weeklyData || this.generateWeeklyData();
    }
    
    generateWeeklyData() {
        const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        return days.map(day => ({
            day,
            steps: Math.floor(Math.random() * 5000) + 5000
        }));
    }
    
    renderContent() {
        const progress = Math.min((this.steps / this.goal) * 100, 100);
        
        this.contentElement.innerHTML = `
            <div class="step-counter-content">
                <div class="steps-display">
                    <div class="steps-current">
                        <span class="steps-number">${this.steps.toLocaleString()}</span>
                        <span class="steps-label">шагов сегодня</span>
                    </div>
                    <div class="steps-goal">
                        <span class="goal-label">Цель:</span>
                        <span class="goal-number">${this.goal.toLocaleString()}</span>
                    </div>
                </div>
                
                <div class="progress-container">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="progress-text">${progress.toFixed(1)}% от цели</div>
                </div>
                
                <div class="steps-controls">
                    <button class="action-btn add-steps" data-amount="1000">
                        <i class="fas fa-plus"></i> +1,000 шагов
                    </button>
                    <button class="action-btn add-steps" data-amount="500">
                        <i class="fas fa-plus"></i> +500 шагов
                    </button>
                    <button class="action-btn reset-steps">
                        <i class="fas fa-redo"></i> Сбросить
                    </button>
                </div>
                
                <div class="weekly-chart">
                    <h4>Активность за неделю</h4>
                    <div class="chart-bars">
                        ${this.weeklyData.map(day => `
                            <div class="chart-bar-container">
                                <div class="chart-bar" style="height: ${(day.steps / 15000) * 100}%"></div>
                                <div class="chart-label">${day.day}</div>
                                <div class="chart-value">${day.steps.toLocaleString()}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="last-updated">
                    <i class="far fa-clock"></i> Обновлено: ${this.lastUpdated}
                </div>
            </div>
        `;
        
        this.addStepCounterListeners();
    }
    
    addStepCounterListeners() {
        // Кнопки добавления шагов
        const addButtons = this.contentElement.querySelectorAll('.add-steps');
        addButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const amount = parseInt(e.target.dataset.amount || e.target.parentNode.dataset.amount);
                this.addSteps(amount);
            });
        });
        
        // Кнопка сброса
        const resetButton = this.contentElement.querySelector('.reset-steps');
        resetButton.addEventListener('click', () => {
            this.resetSteps();
        });
    }
    
    addSteps(amount) {
        this.steps += amount;
        this.lastUpdated = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        this.renderContent();
        
        // Обновляем прогресс
        const progress = Math.min((this.steps / this.goal) * 100, 100);
        const progressFill = this.contentElement.querySelector('.progress-fill');
        const progressText = this.contentElement.querySelector('.progress-text');
        
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (progressText) progressText.textContent = `${progress.toFixed(1)}% от цели`;
        
        // Обновляем отображение шагов
        const stepsNumber = this.contentElement.querySelector('.steps-number');
        if (stepsNumber) stepsNumber.textContent = this.steps.toLocaleString();
        
        // Обновляем дату
        const lastUpdated = this.contentElement.querySelector('.last-updated');
        if (lastUpdated) lastUpdated.innerHTML = `<i class="far fa-clock"></i> Обновлено: ${this.lastUpdated}`;
    }
    
    resetSteps() {
        this.steps = 0;
        this.lastUpdated = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        this.renderContent();
    }
    
    // Метод для обновления данных (может быть вызван извне)
    updateSteps(newSteps) {
        this.steps = newSteps;
        this.lastUpdated = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        this.renderContent();
    }
}