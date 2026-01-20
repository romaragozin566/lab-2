import UIComponent from '../UIComponent.js';

export default class QuoteWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Мотивирующая цитата',
            icon: 'fas fa-quote-left',
            type: 'quote',
            color: '#FF9800',
            ...config
        });
        
        this.currentQuote = config.quote || null;
        this.isLoading = false;
        
        // API для цитат (используем два разных источника для надежности)
        this.quoteApis = [
            'https://api.quotable.io/random',
            'https://type.fit/api/quotes'
        ];
        
        // Локальные цитаты на случай, если API не работают
        this.localQuotes = [
            {
                text: "Здоровье — это главная жизненная ценность.",
                author: "Древняя мудрость"
            },
            {
                text: "Двигайтесь больше, сидите меньше.",
                author: "Современные врачи"
            },
            {
                text: "Успех — это сумма небольших усилий, повторяющихся изо дня в день.",
                author: "Роберт Кольер"
            },
            {
                text: "Единственный способ сделать что-то очень хорошо — любить то, что ты делаешь.",
                author: "Стив Джобс"
            },
            {
                text: "Ваше тело может выдержать почти все. Ваша задача — убедить в этом свой разум.",
                author: "Неизвестный спортсмен"
            },
            {
                text: "Не важно, как медленно ты продвигаешься. Главное — ты не останавливаешься.",
                author: "Брюс Ли"
            }
        ];
    }
    
    renderContent() {
        this.contentElement.innerHTML = `
            <div class="quote-content">
                ${this.isLoading ? this.renderLoading() : this.renderQuote()}
            </div>
        `;
        
        // Если цитаты нет, загружаем
        if (!this.currentQuote && !this.isLoading) {
            this.fetchQuote();
        }
        
        this.addQuoteListeners();
    }
    
    renderLoading() {
        return `
            <div class="quote-loading">
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                </div>
                <p>Загрузка цитаты...</p>
            </div>
        `;
    }
    
    renderQuote() {
        if (!this.currentQuote) {
            return `
                <div class="quote-empty">
                    <p>Цитата не загружена</p>
                    <button class="action-btn fetch-quote">
                        <i class="fas fa-sync-alt"></i> Загрузить цитату
                    </button>
                </div>
            `;
        }
        
        return `
            <div class="quote-card">
                <div class="quote-text">
                    <i class="fas fa-quote-left quote-icon-left"></i>
                    ${this.currentQuote.text}
                    <i class="fas fa-quote-right quote-icon-right"></i>
                </div>
                <div class="quote-author">
                    — ${this.currentQuote.author || 'Неизвестный автор'}
                </div>
                
                <div class="quote-controls">
                    <button class="action-btn new-quote">
                        <i class="fas fa-sync-alt"></i> Новая цитата
                    </button>
                    <button class="action-btn copy-quote" title="Копировать">
                        <i class="far fa-copy"></i>
                    </button>
                    <button class="action-btn favorite-quote" title="В избранное">
                        <i class="far fa-star"></i>
                    </button>
                </div>
                
                <div class="quote-tags">
                    ${this.currentQuote.tags ? this.currentQuote.tags.map(tag => 
                        `<span class="quote-tag">${tag}</span>`
                    ).join('') : '<span class="quote-tag">мотивация</span>'}
                </div>
            </div>
        `;
    }
    
    addQuoteListeners() {
        // Кнопка новой цитаты
        const newQuoteBtn = this.contentElement.querySelector('.new-quote');
        if (newQuoteBtn) {
            newQuoteBtn.addEventListener('click', () => {
                this.fetchQuote();
            });
        }
        
        // Кнопка копирования
        const copyBtn = this.contentElement.querySelector('.copy-quote');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                this.copyQuoteToClipboard();
            });
        }
        
        // Кнопка избранного
        const favoriteBtn = this.contentElement.querySelector('.favorite-quote');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => {
                this.toggleFavorite();
            });
        }
        
        // Кнопка загрузки цитаты (если нет данных)
        const fetchBtn = this.contentElement.querySelector('.fetch-quote');
        if (fetchBtn) {
            fetchBtn.addEventListener('click', () => {
                this.fetchQuote();
            });
        }
    }
    
    async fetchQuote() {
        this.isLoading = true;
        this.renderContent();
        
        try {
            // Пробуем первый API
            const response = await fetch(this.quoteApis[0]);
            
            if (response.ok) {
                const data = await response.json();
                
                // Форматируем данные для первого API
                this.currentQuote = {
                    text: data.content,
                    author: data.author,
                    tags: data.tags
                };
            } else {
                // Если первый API не сработал, пробуем второй
                const response2 = await fetch(this.quoteApis[1]);
                
                if (response2.ok) {
                    const data = await response2.json();
                    const randomQuote = data[Math.floor(Math.random() * data.length)];
                    
                    // Форматируем данные для второго API
                    this.currentQuote = {
                        text: randomQuote.text,
                        author: randomQuote.author ? randomQuote.author.replace(', type.fit', '') : 'Неизвестный автор'
                    };
                } else {
                    // Если API не работают, используем локальные цитаты
                    throw new Error('API не доступны');
                }
            }
        } catch (error) {
            console.error('Ошибка при загрузке цитаты:', error);
            
            // Используем случайную локальную цитату
            const randomIndex = Math.floor(Math.random() * this.localQuotes.length);
            this.currentQuote = this.localQuotes[randomIndex];
            
            // Показываем сообщение об ошибке
            const errorMsg = document.createElement('div');
            errorMsg.className = 'quote-error';
            errorMsg.innerHTML = `
                <p><i class="fas fa-exclamation-triangle"></i> Используются локальные цитаты</p>
            `;
            
            setTimeout(() => {
                if (this.contentElement.querySelector('.quote-card')) {
                    this.contentElement.querySelector('.quote-card').prepend(errorMsg);
                }
            }, 100);
        } finally {
            this.isLoading = false;
            this.renderContent();
        }
    }
    
    copyQuoteToClipboard() {
        if (!this.currentQuote) return;
        
        const quoteText = `"${this.currentQuote.text}" — ${this.currentQuote.author}`;
        
        navigator.clipboard.writeText(quoteText)
            .then(() => {
                // Показываем уведомление об успешном копировании
                const copyBtn = this.contentElement.querySelector('.copy-quote');
                if (copyBtn) {
                    const originalHtml = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i>';
                    copyBtn.classList.add('copied');
                    
                    setTimeout(() => {
                        copyBtn.innerHTML = originalHtml;
                        copyBtn.classList.remove('copied');
                    }, 1500);
                }
            })
            .catch(err => {
                console.error('Ошибка при копировании:', err);
            });
    }
    
    toggleFavorite() {
        const favoriteBtn = this.contentElement.querySelector('.favorite-quote');
        if (favoriteBtn) {
            const isFavorite = favoriteBtn.classList.contains('favorited');
            
            if (isFavorite) {
                favoriteBtn.innerHTML = '<i class="far fa-star"></i>';
                favoriteBtn.classList.remove('favorited');
                favoriteBtn.title = 'В избранное';
            } else {
                favoriteBtn.innerHTML = '<i class="fas fa-star"></i>';
                favoriteBtn.classList.add('favorited');
                favoriteBtn.title = 'Удалить из избранного';
                
                // Показываем уведомление
                this.showNotification('Цитата добавлена в избранное!');
            }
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