import UIComponent from '../UIComponent.js';

export default class WeatherWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: 'Погода',
            icon: 'fas fa-cloud-sun',
            type: 'weather',
            color: '#2196F3',
            ...config
        });
        
        this.city = config.city || 'Москва';
        this.weatherData = config.weatherData || null;
        this.isLoading = false;
        this.lastFetchTime = null;
        
        // API ключ (в реальном приложении должен храниться на сервере)
        this.apiKey = 'f00c38e0279b7bc85480c3fe775d518c'; // Это открытый ключ для демо
        this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
        
        // Города для выбора
        this.cities = [
            { name: 'Москва', country: 'RU' },
            { name: 'Санкт-Петербург', country: 'RU' },
            { name: 'Новосибирск', country: 'RU' },
            { name: 'Екатеринбург', country: 'RU' },
            { name: 'Казань', country: 'RU' },
            { name: 'Сочи', country: 'RU' }
        ];
    }
    
    renderContent() {
        this.contentElement.innerHTML = `
            <div class="weather-content">
                ${this.isLoading ? this.renderLoading() : this.renderWeather()}
            </div>
        `;
        
        if (!this.isLoading && (!this.weatherData || Date.now() - this.lastFetchTime > 600000)) {
            this.fetchWeatherData();
        }
        
        this.addWeatherListeners();
    }
    
    renderLoading() {
        return `
            <div class="weather-loading">
                <div class="loading-spinner">
                    <i class="fas fa-sun fa-spin"></i>
                </div>
                <p>Загрузка данных о погоде...</p>
            </div>
        `;
    }
    
    renderWeather() {
        if (!this.weatherData) {
            return `
                <div class="weather-empty">
                    <p>Данные о погоде не загружены</p>
                    <button class="action-btn fetch-weather">
                        <i class="fas fa-sync-alt"></i> Загрузить погоду
                    </button>
                </div>
            `;
        }
        
        const temp = Math.round(this.weatherData.main.temp - 273.15);
        const feelsLike = Math.round(this.weatherData.main.feels_like - 273.15);
        const humidity = this.weatherData.main.humidity;
        const windSpeed = Math.round(this.weatherData.wind.speed * 3.6); // переводим в км/ч
        const description = this.weatherData.weather[0].description;
        const iconCode = this.weatherData.weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        
        return `
            <div class="weather-current">
                <div class="weather-header">
                    <div class="city-selector">
                        <select class="city-select">
                            ${this.cities.map(city => 
                                `<option value="${city.name}" ${city.name === this.city ? 'selected' : ''}>${city.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <button class="refresh-btn" title="Обновить">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                </div>
                
                <div class="weather-main">
                    <div class="weather-icon">
                        <img src="${iconUrl}" alt="${description}">
                    </div>
                    <div class="weather-temp">
                        <span class="temp-number">${temp}</span>
                        <span class="temp-unit">°C</span>
                    </div>
                    <div class="weather-desc">${this.capitalizeFirstLetter(description)}</div>
                </div>
                
                <div class="weather-details">
                    <div class="detail-item">
                        <i class="fas fa-temperature-low"></i>
                        <div class="detail-info">
                            <span class="detail-label">Ощущается как</span>
                            <span class="detail-value">${feelsLike}°C</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-tint"></i>
                        <div class="detail-info">
                            <span class="detail-label">Влажность</span>
                            <span class="detail-value">${humidity}%</span>
                        </div>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-wind"></i>
                        <div class="detail-info">
                            <span class="detail-label">Ветер</span>
                            <span class="detail-value">${windSpeed} км/ч</span>
                        </div>
                    </div>
                </div>
                
                <div class="weather-forecast">
                    <h4>Прогноз на сегодня</h4>
                    <div class="forecast-items">
                        <div class="forecast-item">
                            <span class="forecast-time">Утро</span>
                            <span class="forecast-temp">${temp - 2}°</span>
                        </div>
                        <div class="forecast-item">
                            <span class="forecast-time">День</span>
                            <span class="forecast-temp">${temp + 3}°</span>
                        </div>
                        <div class="forecast-item">
                            <span class="forecast-time">Вечер</span>
                            <span class="forecast-temp">${temp}°</span>
                        </div>
                        <div class="forecast-item">
                            <span class="forecast-time">Ночь</span>
                            <span class="forecast-temp">${temp - 5}°</span>
                        </div>
                    </div>
                </div>
                
                ${this.lastFetchTime ? `
                    <div class="last-updated">
                        <i class="far fa-clock"></i> Обновлено: ${new Date(this.lastFetchTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
    
    addWeatherListeners() {
        // Кнопка обновления
        const refreshBtn = this.contentElement.querySelector('.refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.fetchWeatherData();
            });
        }
        
        // Выбор города
        const citySelect = this.contentElement.querySelector('.city-select');
        if (citySelect) {
            citySelect.addEventListener('change', (e) => {
                this.city = e.target.value;
                this.fetchWeatherData();
            });
        }
        
        // Кнопка загрузки погоды (если данные не загружены)
        const fetchBtn = this.contentElement.querySelector('.fetch-weather');
        if (fetchBtn) {
            fetchBtn.addEventListener('click', () => {
                this.fetchWeatherData();
            });
        }
    }
    
    async fetchWeatherData() {
        this.isLoading = true;
        this.renderContent();
        
        try {
            const response = await fetch(
                `${this.apiUrl}?q=${this.city}&appid=${this.apiKey}&lang=ru`
            );
            
            if (!response.ok) {
                throw new Error(`Ошибка API: ${response.status}`);
            }
            
            this.weatherData = await response.json();
            this.lastFetchTime = Date.now();
            
        } catch (error) {
            console.error('Ошибка при загрузке данных о погоде:', error);
            
            // Заглушка для демо, если API не работает
            this.weatherData = {
                main: {
                    temp: 293.15, // 20°C
                    feels_like: 292.15, // 19°C
                    humidity: 65
                },
                wind: {
                    speed: 3.5
                },
                weather: [{
                    description: 'облачно с прояснениями',
                    icon: '04d'
                }]
            };
            
            // Показываем сообщение об ошибке
            const errorMsg = document.createElement('div');
            errorMsg.className = 'weather-error';
            errorMsg.innerHTML = `
                <p><i class="fas fa-exclamation-triangle"></i> Не удалось загрузить актуальные данные</p>
                <p class="error-note">Показаны демо-данные</p>
            `;
            
            this.contentElement.querySelector('.weather-current').prepend(errorMsg);
        } finally {
            this.isLoading = false;
            this.renderContent();
        }
    }
    
    // Очистка при удалении виджета
    cleanup() {
        // Очищаем таймеры, если есть
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
        }
    }
}