// Initialize Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand();

// State management
let state = {
    selectedPlan: null,
    selectedBlockchains: [],
    selectedPayment: null,
    maxBlockchains: 0
};

// DOM elements
const planElements = document.querySelectorAll('.plan');
const blockchainOptions = document.querySelectorAll('.blockchain-option');
const paymentOptions = document.querySelectorAll('.payment-option');
const confirmBtn = document.getElementById('confirm-btn');
const addressDisplay = document.getElementById('address-display');
const cryptoAddress = document.getElementById('crypto-address');

// Crypto addresses
const cryptoAddresses = {
    'BTC': 'bc1qsfk4k2djhfet7qw55tqf6725vd495qsdmnuzrs',
    'ETH': '0x08D5CF0651EDc3915F46de87Ef8E3B2E75220A12',
    'BNB': '0x08D5CF0651EDc3915F46de87Ef8E3B2E75220A12',
    'SOL': '2TeDJQZa4xkkApXtjZZCDPiwqQs52ZkiZUphfAX9DrMS'
};

// Update summary
function updateSummary() {
    document.getElementById('selected-plan').textContent = state.selectedPlan ? 
        formatPlanName(state.selectedPlan) : 'None';
    
    document.getElementById('selected-price').textContent = state.selectedPlan ? 
        `$${getPlanPrice(state.selectedPlan)}` : '$0';
    
    document.getElementById('selected-blockchains').textContent = 
        `${state.selectedBlockchains.length}/${state.maxBlockchains}`;
    
    document.getElementById('selected-chains').textContent = 
        state.selectedBlockchains.length > 0 ? state.selectedBlockchains.join(', ') : 'None';
    
    // Enable/disable confirm button
    confirmBtn.disabled = !(state.selectedPlan && state.selectedBlockchains.length > 0 && state.selectedPayment);
}

// Helper functions
function formatPlanName(plan) {
    const names = {
        '1month': '1 Month',
        '3month': '3 Months',
        '6month': '6 Months',
        'lifetime': 'Lifetime'
    };
    return names[plan] || plan;
}

function getPlanPrice(plan) {
    const prices = {
        '1month': '199',
        '3month': '399',
        '6month': '999',
        'lifetime': '1999'
    };
    return prices[plan] || '0';
}

// Plan selection
planElements.forEach(plan => {
    plan.addEventListener('click', () => {
        // Remove selected class from all plans
        planElements.forEach(p => p.classList.remove('selected'));
        
        // Add selected class to clicked plan
        plan.classList.add('selected');
        
        // Update state
        state.selectedPlan = plan.dataset.plan;
        state.maxBlockchains = parseInt(plan.dataset.blockchains);
        
        // Reset blockchain selection if exceeds new limit
        if (state.selectedBlockchains.length > state.maxBlockchains) {
            state.selectedBlockchains = state.selectedBlockchains.slice(0, state.maxBlockchains);
            
            // Update blockchain UI
            blockchainOptions.forEach(option => {
                if (state.selectedBlockchains.includes(option.dataset.chain)) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }
            });
        }
        
        updateSummary();
    });
});

// Blockchain selection
blockchainOptions.forEach(option => {
    option.addEventListener('click', () => {
        const chain = option.dataset.chain;
        
        if (option.classList.contains('selected')) {
            // Deselect
            option.classList.remove('selected');
            state.selectedBlockchains = state.selectedBlockchains.filter(c => c !== chain);
        } else {
            // Select if under limit
            if (state.selectedBlockchains.length < state.maxBlockchains) {
                option.classList.add('selected');
                state.selectedBlockchains.push(chain);
            } else {
                alert(`You can only select ${state.maxBlockchains} blockchains for this plan.`);
            }
        }
        
        updateSummary();
    });
});

// Payment selection
paymentOptions.forEach(option => {
    option.addEventListener('click', () => {
        // Remove selected class from all payment options
        paymentOptions.forEach(p => p.classList.remove('selected'));
        
        // Add selected class to clicked option
        option.classList.add('selected');
        
        // Update state
        state.selectedPayment = option.dataset.currency;
        
        // Show address
        addressDisplay.style.display = 'block';
        
        // Set address based on currency
        cryptoAddress.textContent = cryptoAddresses[state.selectedPayment];
        
        updateSummary();
    });
});

// Confirm purchase
confirmBtn.addEventListener('click', () => {
    if (!state.selectedPlan || !state.selectedBlockchains.length || !state.selectedPayment) {
        alert('Please complete your selection before confirming.');
        return;
    }

    // Prepare order data
    const orderData = {
        plan: state.selectedPlan,
        price: getPlanPrice(state.selectedPlan),
        blockchains: state.selectedBlockchains,
        paymentCurrency: state.selectedPayment,
        paymentAddress: cryptoAddresses[state.selectedPayment],
        userId: tg.initDataUnsafe?.user?.id || 'unknown',
        userFirstName: tg.initDataUnsafe?.user?.first_name || 'unknown',
        timestamp: new Date().toISOString()
    };

    // Send data to Telegram bot (you can modify this to send to your backend)
    tg.sendData(JSON.stringify(orderData));
    
    // Show confirmation message
    const confirmationMessage = `
Thank you for your purchase!

Plan: ${formatPlanName(orderData.plan)}
Price: $${orderData.price}
Blockchains: ${orderData.blockchains.join(', ')}

Please send $${orderData.price} worth of ${orderData.paymentCurrency} to:
${orderData.paymentAddress}

After we verify your payment (usually within 15-30 minutes), you will receive access to the mining app.

Transaction ID: ${Date.now()}
    `;
    
    alert(confirmationMessage);
    
    // Close the web app
    tg.close();
});

// Initialize
updateSummary();