// DOM Elements
const amountInput = document.getElementById('amount');
const fromCurrencySelect = document.getElementById('from-currency');
const toCurrencySelect = document.getElementById('to-currency');
const fromFlag = document.getElementById('from-flag');
const toFlag = document.getElementById('to-flag');
const swapBtn = document.getElementById('swap-btn');
const convertBtn = document.getElementById('convert-btn');
const resultDiv = document.getElementById('result');
const resultAmount = document.getElementById('result-amount');
const resultRate = document.getElementById('result-rate');
const lastUpdated = document.getElementById('last-updated');

// Currency symbols mapping
const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CAD: 'C$',
    AUD: 'A$',
    CHF: 'CHF',
    CNY: '¥',
    INR: '₹',
    BRL: 'R$'
};

// Exchange rates (using a free API)
const API_KEY = 'YOUR_API_KEY'; // You can get a free API key from exchangerate-api.com
const API_BASE_URL = 'https://v6.exchangerate-api.com/v6';

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Set default values
    amountInput.value = '1';
    
    // Add event listeners
    convertBtn.addEventListener('click', convertCurrency);
    swapBtn.addEventListener('click', swapCurrencies);
    amountInput.addEventListener('input', validateInput);
    
    // Convert on Enter key
    amountInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            convertCurrency();
        }
    });
    
    // Auto-convert when currencies change
    fromCurrencySelect.addEventListener('change', function() {
        updateFlag(fromCurrencySelect, fromFlag);
        convertCurrency();
    });
    toCurrencySelect.addEventListener('change', function() {
        updateFlag(toCurrencySelect, toFlag);
        convertCurrency();
    });
    
    // Initial conversion
    convertCurrency();
});

// Validate input
function validateInput() {
    const amount = parseFloat(amountInput.value);
    if (amount < 0) {
        amountInput.value = Math.abs(amount);
    }
}

// Update flag image
function updateFlag(selectElement, flagElement) {
    const selectedOption = selectElement.options[selectElement.selectedIndex];
    const flagCode = selectedOption.getAttribute('data-flag');
    if (flagCode) {
        flagElement.src = `https://flagcdn.com/w40/${flagCode}.png`;
        flagElement.alt = `${flagCode.toUpperCase()} Flag`;
    }
}

// Swap currencies
function swapCurrencies() {
    const fromValue = fromCurrencySelect.value;
    const toValue = toCurrencySelect.value;
    
    fromCurrencySelect.value = toValue;
    toCurrencySelect.value = fromValue;
    
    // Update flags
    updateFlag(fromCurrencySelect, fromFlag);
    updateFlag(toCurrencySelect, toFlag);
    
    // Trigger conversion
    convertCurrency();
}

// Convert currency
async function convertCurrency() {
    const amount = parseFloat(amountInput.value);
    const fromCurrency = fromCurrencySelect.value;
    const toCurrency = toCurrencySelect.value;
    
    if (!amount || amount <= 0) {
        showError('Please enter a valid amount');
        return;
    }
    
    if (fromCurrency === toCurrency) {
        showResult(amount, 1, fromCurrency, toCurrency);
        return;
    }
    
    // Show loading state
    setLoadingState(true);
    
    try {
        // Try to get real-time rates first
        const rate = await getExchangeRate(fromCurrency, toCurrency);
        showResult(amount, rate, fromCurrency, toCurrency);
    } catch (error) {
        console.error('Error fetching exchange rate:', error);
        
        // Fallback to mock rates for demo purposes
        const mockRate = getMockExchangeRate(fromCurrency, toCurrency);
        showResult(amount, mockRate, fromCurrency, toCurrency);
        showWarning('Using demo rates - for real-time rates, please get an API key');
    } finally {
        setLoadingState(false);
    }
}

// Get exchange rate from API
async function getExchangeRate(fromCurrency, toCurrency) {
    if (API_KEY === 'YOUR_API_KEY') {
        throw new Error('API key not configured');
    }
    
    const response = await fetch(`${API_BASE_URL}/${API_KEY}/pair/${fromCurrency}/${toCurrency}`);
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.conversion_rate;
}

// Mock exchange rates for demo (you can replace these with real rates)
function getMockExchangeRate(fromCurrency, toCurrency) {
    const rates = {
        'USD': { 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25, 'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.25 },
        'EUR': { 'USD': 1.18, 'GBP': 0.86, 'JPY': 129.4, 'CAD': 1.47, 'AUD': 1.59, 'CHF': 1.08, 'CNY': 7.59, 'INR': 87.6, 'BRL': 6.18 },
        'GBP': { 'USD': 1.37, 'EUR': 1.16, 'JPY': 150.7, 'CAD': 1.71, 'AUD': 1.85, 'CHF': 1.26, 'CNY': 8.84, 'INR': 102.1, 'BRL': 7.19 },
        'JPY': { 'USD': 0.0091, 'EUR': 0.0077, 'GBP': 0.0066, 'CAD': 0.011, 'AUD': 0.012, 'CHF': 0.0084, 'CNY': 0.059, 'INR': 0.68, 'BRL': 0.048 },
        'CAD': { 'USD': 0.80, 'EUR': 0.68, 'GBP': 0.58, 'JPY': 88.0, 'AUD': 1.08, 'CHF': 0.74, 'CNY': 5.16, 'INR': 59.6, 'BRL': 4.20 },
        'AUD': { 'USD': 0.74, 'EUR': 0.63, 'GBP': 0.54, 'JPY': 81.5, 'CAD': 0.93, 'CHF': 0.68, 'CNY': 4.78, 'INR': 55.2, 'BRL': 3.89 },
        'CHF': { 'USD': 1.09, 'EUR': 0.93, 'GBP': 0.79, 'JPY': 119.6, 'CAD': 1.36, 'AUD': 1.47, 'CNY': 7.01, 'INR': 81.0, 'BRL': 5.71 },
        'CNY': { 'USD': 0.155, 'EUR': 0.132, 'GBP': 0.113, 'JPY': 17.1, 'CAD': 0.194, 'AUD': 0.209, 'CHF': 0.143, 'INR': 11.6, 'BRL': 0.814 },
        'INR': { 'USD': 0.0134, 'EUR': 0.0114, 'GBP': 0.0098, 'JPY': 1.48, 'CAD': 0.0168, 'AUD': 0.0181, 'CHF': 0.0123, 'CNY': 0.086, 'BRL': 0.070 },
        'BRL': { 'USD': 0.190, 'EUR': 0.162, 'GBP': 0.139, 'JPY': 21.0, 'CAD': 0.238, 'AUD': 0.257, 'CHF': 0.175, 'CNY': 1.23, 'INR': 14.3 }
    };
    
    return rates[fromCurrency]?.[toCurrency] || 1;
}

// Show conversion result
function showResult(amount, rate, fromCurrency, toCurrency) {
    const convertedAmount = amount * rate;
    const fromSymbol = currencySymbols[fromCurrency] || fromCurrency;
    const toSymbol = currencySymbols[toCurrency] || toCurrency;
    
    resultAmount.textContent = `${toSymbol}${convertedAmount.toFixed(2)}`;
    resultRate.textContent = `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}`;
    lastUpdated.textContent = `Last updated: ${new Date().toLocaleString()}`;
    
    resultDiv.classList.add('show');
}

// Show error message
function showError(message) {
    resultAmount.textContent = 'Error';
    resultRate.textContent = message;
    lastUpdated.textContent = '';
    resultDiv.classList.add('show');
}

// Show warning message
function showWarning(message) {
    lastUpdated.textContent = message;
}

// Set loading state
function setLoadingState(loading) {
    if (loading) {
        convertBtn.classList.add('loading');
        convertBtn.textContent = 'Converting...';
        convertBtn.disabled = true;
    } else {
        convertBtn.classList.remove('loading');
        convertBtn.textContent = 'Convert';
        convertBtn.disabled = false;
    }
}

// Add some interactive features
document.addEventListener('DOMContentLoaded', function() {
    // Add ripple effect to buttons
    [convertBtn, swapBtn].forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // Add some CSS for ripple effect
    const style = document.createElement('style');
    style.textContent = `
        .convert-btn, .swap-btn {
            position: relative;
            overflow: hidden;
        }
        
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
        }
        
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});
