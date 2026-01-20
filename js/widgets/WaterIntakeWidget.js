import UIComponent from '../UIComponent.js';

export default class WaterIntakeWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Потребление воды',
            icon: 'fas fa-tint',
            type: 'water',
            color: '#00BCD4',
            ...config
        });
        
        this.currentIntake = config.currentIntake || 0; // в мл
        this.dailyGoal = config.dailyGoal || 2000; // в мл
        this.glassSize = 250; // стандартный стакан 250 мл
        
        // История потребления воды
        this.intakeHistory = config.intakeHistory || [
            { time: '08:00', amount: 250 },
            { time: '10:30', amount: 250 },
            { time: '12:00', amount: 250 }
        ];
    }
    
    renderContent() {
        const progress = Math.min((this.currentIntake / this.dailyGoal) * 100, 100);
        const remaining = this.dailyGoal - this.currentIntake;
        const glasses = Math.floor(this.currentIntake / this.glassSize);
        const totalGlasses = Math.floor(this.dailyGoal / this.glassSize);
        
        this.contentElement.innerHTML = `
            <div class="water-content">
                <div class="water-summary">
                    <div class="water-amount">
                        <div class="amount-display">
                            <span class="amount-number">${this.currentIntake}</span>
                            <span class="amount-unit">мл</span>
                        </div>
                        <div class="amount-label">выпито сегодня</div>
                    </div>
                    
                    <div class="water-goal">
                        <div class="goal-info">
                            <span class="goal-label">Цель:</span>
                            <span class="goal-number">${this.dailyGoal}</span>
                            <span class="goal-unit">мл</span>
                        </div>
                        <div class="remaining-info">
                            <span class="remaining-label">Осталось:</span>
                            <span class="remaining-number">${remaining}</span>
                            <span class="remaining-unit">мл</span>
                        </div>
                    </div>
                    
                    <div class="water-progress">
                        <div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress-fill" style="height: ${progress}%"></div>
                            </div>
                            <div class="progress-text">${progress.toFixed(0)}%</div>
                        </div>
                        
                        <div class="glasses-display">
                            <div class="glasses-count">
                                ${this.renderGlasses(glasses, totalGlasses)}
                            </div>
                            <div class="glasses-text">
                                ${glacesText = glasses === 1 ? 'стакан' : glasses < 5 ? 'стакана' : 'стаканов'} из ${totalGlacesText = totalGlasses === 1 ? 'стакана' : 'стаканов'}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="water-controls">
                    <h4>Добавить воду</h4>
                    <div class="water-buttons">
                        <button class="water-btn" data-amount="250">
                            <i class="fas fa-glass-whiskey"></i> Стакан (250 мл)
                        </button>
                        <button class="water-btn" data-amount="500">
                            <i class="fas fa-wine-bottle"></i> Бутылка (500 мл)
                        </button>
                        <button class="water-btn" data-amount="1000">
                            <i class="fas fa-wine-bottle"></i> Литр (1000 мл)
                        </button>
                    </div>
                    
                    <div class="custom-amount">
                        <input type="number" class="custom-input" placeholder="Другое количество (мл)" min="0" max="5000">
                        <button class="action-btn add-custom">
                            <i class="fas fa-plus"></i> Добавить
                        </button>
                    </div>
                </div>
                
                <div class="water-history">
                    <h4>История потребления</h4>
                    <div class="history-list">
                        ${this.intakeHistory.length > 0 ? 
                            this.intakeHistory.map(record => `
                                <div class="history-item">
                                    <div class="history-time">${record.time}</div>
                                    <div class="history-amount">${record.amount} мл</div>
                                    <div class="history-icon">
                                        <i class="fas fa-tint"></i>
                                    </div>
                                </div>
                            `).join('') : 
                            '<div class="empty-history">Нет записей о потреблении воды</div>'
                        }
                    </div>
                </div>
                
                <div class="water-tips">
                    <h4>Совет</h4>
                    <p>${this.getWaterTip()}</p>
                </div>
            </div>
        `;
        
        this.addWaterListeners();
    }
    
    renderGlasses(current, total) {
        let glassesHtml = '';
        
        for (let i = 0; i < total; i++) {
            if (i < current) {
                glassesHtml += '<div class="glass full"><i class="fas fa-tint"></i></div>';
            } else {
                glassesHtml += '<div class="glass empty"><i class="fas fa-tint"></i></div>';
            }
        }
        
        return glassesHtml;
    }
    
    getWaterTip() {
        const tips = [
            "Начните день со стакана воды натощак — это запускает метаболизм.",
            "Пейте воду за 30 минут до еды — это поможет контролировать аппетит.",
            "Не ждите чувства жажды — пейте воду регулярно в течение дня.",
            "Используйте приложение или установите напоминания, чтобы не забывать пить воду.",
            "Добавьте в воду лимон, огурец или мяту для вкуса и дополнительной пользы."
        ];
        
        return tips[Math.floor(Math.random() * tips.length)];
    }
    
    addWaterListeners() {
        // Кнопки добавления воды
        const waterButtons = this.contentElement.querySelectorAll('.water-btn');
        waterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const amount = parseInt(e.target.dataset.amount || e.target.parentNode.dataset.amount);
                this.addWater(amount);
            });
        });
        
        // Кнопка добавления произвольного количества
        const customButton = this.contentElement.querySelector('.add-custom');
        if (customButton) {
            customButton.addEventListener('click', () => {
                this.addCustomWater();
            });
        }
        
        // Ввод в поле произвольного количества
        const customInput = this.contentElement.querySelector('.custom-input');
        if (customInput) {
            customInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addCustomWater();
                }
            });
        }
    }
    
    addWater(amount) {
        this.currentIntake += amount;
        
        // Добавляем запись в историю
        const now = new Date();
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        this.intakeHistory.unshift({
            time: timeString,
            amount: amount
        });
        
        // Ограничиваем историю 10 последними записями
        if (this.intakeHistory.length > 10) {
            this.intakeHistory = this.intakeHistory.slice(0, 10);
        }
        
        this.updateWaterDisplay();
        
        // Показываем уведомление
        this.showNotification(`Добавлено ${amount} мл воды!`);
    }
    
    addCustomWater() {
        const input = this.contentElement.querySelector('.custom-input');
        const amount = parseInt(input.value);
        
        if (isNaN(amount) || amount <= 0 || amount > 5000) {
            this.showError('Введите корректное количество воды (1-5000 мл)');
            return;
        }
        
        this.addWater(amount);
        input.value = '';
    }
    
    updateWaterDisplay() {
        const progress = Math.min((this.currentIntake / this.dailyGoal) * 100, 100);
        const remaining = this.dailyGoal - this.currentIntake;
        const glasses = Math.floor(this.currentIntake / this.glassSize);
        const totalGlasses = Math.floor(this.dailyGoal / this.glassSize);
        
        // Обновляем отображение количества
        const amountNumber = this.contentElement.querySelector('.amount-number');
        if (amountNumber) {
            amountNumber.textContent = this.currentIntake;
        }
        
        const remainingNumber = this.contentElement.querySelector('.remaining-number');
        if (remainingNumber) {
            remainingNumber.textContent = remaining;
        }
        
        // Обновляем прогресс
        const progressFill = this.contentElement.querySelector('.progress-fill');
        const progressText = this.contentElement.querySelector('.progress-text');
        
        if (progressFill) progressFill.style.height = `${progress}%`;
        if (progressText) progressText.textContent = `${progress.toFixed(0)}%`;
        
        // Обновляем стаканы
        const glassesCount = this.contentElement.querySelector('.glasses-count');
        if (glassesCount) {
            glassesCount.innerHTML = this.renderGlasses(glasses, totalGlasses);
        }
        
        // Обновляем историю
        const historyList = this.contentElement.querySelector('.history-list');
        if (historyList) {
            historyList.innerHTML = this.intakeHistory.map(record => `
                <div class="history-item">
                    <div class="history-time">${record.time}</div>
                    <div class="history-amount">${record.amount} мл</div>
                    <div class="history-icon">
                        <i class="fas fa-tint"></i>
                    </div>
                </div>
            `).join('');
        }
    }
    
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        const customInput = this.contentElement.querySelector('.custom-amount');
        if (customInput) {
            customInput.appendChild(errorDiv);
            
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