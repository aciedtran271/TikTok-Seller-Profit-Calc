document.addEventListener('DOMContentLoaded', () => {
    // Input elements
    const priceInput = document.getElementById('price');
    const affiliateInput = document.getElementById('affiliate');
    
    // Config elements
    const toggleConfigBtn = document.getElementById('toggle-config');
    const configSection = document.getElementById('advanced-config');
    
    // Percentages and fixed inputs
    const feeTransactionInput = document.getElementById('fee-transaction');
    const feeCommissionInput = document.getElementById('fee-commission');
    const feeVatInput = document.getElementById('fee-vat');
    const feePitInput = document.getElementById('fee-pit');
    const feeFixedInput = document.getElementById('fee-fixed');
    const feeSfrInput = document.getElementById('fee-sfr');
    
    // Result elements
    const totalResultEl = document.getElementById('total-result');
    const profitMarginEl = document.getElementById('profit-margin');
    
    // Breakdown elements
    const valTransaction = document.getElementById('val-transaction');
    const valCommission = document.getElementById('val-commission');
    const valVat = document.getElementById('val-vat');
    const valPit = document.getElementById('val-pit');
    const valFixed = document.getElementById('val-fixed');
    const valSfr = document.getElementById('val-sfr');
    const valAffiliate = document.getElementById('val-affiliate');
    const valTotalFees = document.getElementById('val-total-fees');
    
    // Badges 
    const badgeTransaction = document.getElementById('badge-transaction');
    const badgeCommission = document.getElementById('badge-commission');
    const badgeVat = document.getElementById('badge-vat');
    const badgePit = document.getElementById('badge-pit');
    
    // Progress bar
    const barReceive = document.getElementById('bar-receive');
    const barFees = document.getElementById('bar-fees');

    // Toggle Config
    toggleConfigBtn.addEventListener('click', () => {
        configSection.classList.toggle('collapsed');
        if (configSection.classList.contains('collapsed')) {
            toggleConfigBtn.innerHTML = '⚙️ Cài đặt thuế, phí (Mặc định)';
        } else {
            toggleConfigBtn.innerHTML = '⚙️ Ẩn cài đặt';
        }
    });

    // Formatting tools
    const formatNumber = (num) => {
        return num.toLocaleString('en-US');
    };

    const parseNumber = (str) => {
        return parseFloat(str.replace(/,/g, '')) || 0;
    };

    // Apply formatting to input on typing
    const applyInputFormat = (e) => {
        const val = parseNumber(e.target.value);
        if (val === 0 && e.target.value.trim() === '') {
            e.target.value = '';
        } else {
            e.target.value = formatNumber(val);
        }
        calculateProfit();
    };

    priceInput.addEventListener('input', applyInputFormat);
    affiliateInput.addEventListener('input', applyInputFormat);

    // Add listeners to config inputs
    const configInputs = [feeTransactionInput, feeCommissionInput, feeVatInput, feePitInput, feeFixedInput, feeSfrInput];
    configInputs.forEach(input => {
        input.addEventListener('input', calculateProfit);
    });
    
    // Trigger animation helper
    const triggerAnimation = (element) => {
        element.classList.remove('anim-update');
        void element.offsetWidth; // trigger reflow
        element.classList.add('anim-update');
    };

    // Main logic
    function calculateProfit() {
        const price = parseNumber(priceInput.value);
        const affiliateFee = parseNumber(affiliateInput.value);
        
        // Get configs
        const pctTransaction = parseFloat(feeTransactionInput.value) || 0;
        const pctCommission = parseFloat(feeCommissionInput.value) || 0;
        const pctVat = parseFloat(feeVatInput.value) || 0;
        const pctPit = parseFloat(feePitInput.value) || 0;
        const fixedFee = parseFloat(feeFixedInput.value) || 0;
        const sfrFee = parseFloat(feeSfrInput.value) || 0;
        
        // Update badges
        badgeTransaction.innerText = `${pctTransaction}%`;
        badgeCommission.innerText = `${pctCommission}%`;
        badgeVat.innerText = `${pctVat}%`;
        badgePit.innerText = `${pctPit}%`;
        
        // Return if price is 0 to avoid messy display
        if (price === 0) {
            resetDisplay();
            return;
        }

        // Calculate values
        const valTx = Math.round(price * (pctTransaction / 100));
        const valComm = Math.round(price * (pctCommission / 100));
        const valVt = Math.round(price * (pctVat / 100));
        const valPt = Math.round(price * (pctPit / 100));
        
        const totalFees = valTx + valComm + valVt + valPt + fixedFee + sfrFee + affiliateFee;
        let actualReceive = price - totalFees;
        if (actualReceive < 0) actualReceive = 0; // Prevent negative display in main area

        // Margin
        const margin = ((actualReceive / price) * 100).toFixed(1);

        // Update DOM
        valTransaction.innerText = `- ${formatNumber(valTx)} VNĐ`;
        valCommission.innerText = `- ${formatNumber(valComm)} VNĐ`;
        valVat.innerText = `- ${formatNumber(valVt)} VNĐ`;
        valPit.innerText = `- ${formatNumber(valPt)} VNĐ`;
        valFixed.innerText = `- ${formatNumber(fixedFee)} VNĐ`;
        valSfr.innerText = `- ${formatNumber(sfrFee)} VNĐ`;
        valAffiliate.innerText = `- ${formatNumber(affiliateFee)} VNĐ`;
        
        valTotalFees.innerText = `${formatNumber(totalFees)} VNĐ`;
        
        totalResultEl.innerHTML = `${formatNumber(actualReceive)} <span class="currency">VNĐ</span>`;
        profitMarginEl.innerText = `Biên lợi nhuận: ${margin}%`;
        
        // Color update for margin
        if (margin > 60) profitMarginEl.style.color = '#25F4EE';
        else if (margin > 30) profitMarginEl.style.color = '#fff';
        else profitMarginEl.style.color = '#FE2C55';

        // Update progress bar
        const receivePercent = (actualReceive / price) * 100;
        const feePercent = (totalFees / price) * 100;
        
        barReceive.style.width = `${receivePercent > 100 ? 100 : receivePercent}%`;
        barFees.style.width = `${feePercent > 100 ? 100 : feePercent}%`;

        triggerAnimation(totalResultEl);
    }

    function resetDisplay() {
        valTransaction.innerText = `- 0 VNĐ`;
        valCommission.innerText = `- 0 VNĐ`;
        valVat.innerText = `- 0 VNĐ`;
        valPit.innerText = `- 0 VNĐ`;
        valFixed.innerText = `- ${formatNumber(parseFloat(feeFixedInput.value) || 0)} VNĐ`;
        valSfr.innerText = `- ${formatNumber(parseFloat(feeSfrInput.value) || 0)} VNĐ`;
        valAffiliate.innerText = `- 0 VNĐ`;
        valTotalFees.innerText = `0 VNĐ`;
        
        totalResultEl.innerHTML = `0 <span class="currency">VNĐ</span>`;
        profitMarginEl.innerText = `Biên lợi nhuận: 0%`;
        
        barReceive.style.width = `100%`;
        barFees.style.width = `0%`;
    }

    // Initialize display
    resetDisplay();
});
