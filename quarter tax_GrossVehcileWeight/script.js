// Store calculation data for export
let calculationData = {
    baseTax: 0,
    originalTax: 0,
    weight: 0,
    highPenalty: false,
    isArticulated: false,
    quarters: [],
    totals: {}
};

function calculateTax() {
    // Get input values
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    const weight = parseFloat(document.getElementById('vehicleWeight').value);
    const highPenalty = document.getElementById('highPenaltyCheckbox').checked;
    const isArticulated = document.getElementById('articulatedCheckbox').checked;
    
    // Validate inputs
    if (!startDate || !endDate || isNaN(weight) || weight <= 0) {
        alert("Please enter valid dates and weight");
        return;
    }
    if (startDate >= endDate) {
        alert("End date must be after start date");
        return;
    }
    
    // Calculate base tax rate
    const originalTax = getTaxRate(weight);
    let baseTaxRate = originalTax;
    
    // Apply 25% discount for articulated vehicles
    if (isArticulated) {
        baseTaxRate = originalTax * 0.75;
    }
    
    const quarters = getQuarters(startDate, endDate);
    
    // Update calculation data
    calculationData = {
        baseTax: baseTaxRate,
        originalTax: originalTax,
        weight: weight,
        highPenalty: highPenalty,
        isArticulated: isArticulated,
        quarters: [],
        totals: {
            calculatedTax: 0,
            penalty: 0,
            total: 0
        }
    };
    
    // Display summary info
    document.getElementById('summaryInfo').innerHTML = `
        <div><strong>Original Tax:</strong> Rs. ${originalTax.toFixed(2)}</div>
        <div><strong>Base Tax:</strong> Rs. ${baseTaxRate.toFixed(2)} ${isArticulated ? '(25% discount applied)' : ''}</div>
        <div><strong>Laden Weight:</strong> ${weight} kg</div>
        <div><strong>Vehicle Type:</strong> ${isArticulated ? 'Articulated' : 'Standard'}</div>
        <div><strong>Penalty Mode:</strong> ${highPenalty ? '200% (Detection Case)' : 'Standard'}</div>
    `;
    
    // Display results
    const resultsBody = document.getElementById('resultsBody');
    resultsBody.innerHTML = '';
    
    quarters.forEach((q, index) => {
        const months = countMonths(q.startDate, q.endDate);
        let calculatedTax = baseTaxRate;
        
        // Apply pro-rata tax for first quarter only
        if (index === 0) {
            if (months === 1) {
                calculatedTax = baseTaxRate / 3;
            } else if (months === 2) {
                calculatedTax = (baseTaxRate * 2) / 3;
            }
            // else (3 months) - full tax
        }
        
        // Calculate penalty
        let penaltyRate = highPenalty ? 2.0 : // 200% penalty if checked
            quarters.length === 1 ? 
                (months === 1 ? 0 : 
                 months === 2 ? 0.25 : 0.5) : 
            0.5;
        
        const penalty = calculatedTax * penaltyRate;
        const quarterTotal = calculatedTax + penalty;
        
        calculationData.totals.calculatedTax += calculatedTax;
        calculationData.totals.penalty += penalty;
        calculationData.totals.total += quarterTotal;
        
        // Store quarter data for export
        calculationData.quarters.push({
            quarter: q.quarter,
            period: `${formatDate(q.startDate)} to ${formatDate(q.endDate)}`,
            months: months,
            calculatedTax: calculatedTax,
            penalty: penalty,
            total: quarterTotal,
            penaltyRate: penaltyRate * 100
        });
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>Q${q.quarter}</td>
            <td>${formatDate(q.startDate)} to ${formatDate(q.endDate)}</td>
            <td class="month-count">${months}</td>
            <td>Rs. ${calculatedTax.toFixed(2)}</td>
            <td>Rs. ${penalty.toFixed(2)} (${penaltyRate * 100}%)</td>
            <td>Rs. ${quarterTotal.toFixed(2)}</td>
        `;
        resultsBody.appendChild(row);
    });
    
    // Show total
    const totalRow = document.createElement('tr');
    totalRow.style.fontWeight = 'bold';
    totalRow.style.backgroundColor = '#f2f2f2';
    totalRow.innerHTML = `
        <td colspan="3">Total Quarters: ${quarters.length}</td>
        <td>Rs. ${calculationData.totals.calculatedTax.toFixed(2)}</td>
        <td>Rs. ${calculationData.totals.penalty.toFixed(2)}</td>
        <td>Rs. ${calculationData.totals.total.toFixed(2)}</td>
    `;
    resultsBody.appendChild(totalRow);
    
    // Show results and export button
    document.getElementById('resultSection').style.display = 'block';
    document.getElementById('exportBtn').style.display = 'block';
}

function exportToExcel() {
    // Create CSV content
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add summary info
    csvContent += "Goods Carrier Tax Calculation\r\n\r\n";
    csvContent += `Original Tax,Rs. ${calculationData.originalTax.toFixed(2)}\r\n`;
    csvContent += `Base Tax,Rs. ${calculationData.baseTax.toFixed(2)} ${calculationData.isArticulated ? '(25% discount applied)' : ''}\r\n`;
    csvContent += `Laden Weight,${calculationData.weight} kg\r\n`;
    csvContent += `Vehicle Type,${calculationData.isArticulated ? 'Articulated' : 'Standard'}\r\n`;
    csvContent += `Penalty Mode,${calculationData.highPenalty ? '200% (Detection Case)' : 'Standard'}\r\n\r\n`;
    
    // Add table headers
    csvContent += "Quarter,Period,Months,Calculated Tax (Rs.),Penalty (Rs.),Penalty Rate,Total (Rs.)\r\n";
    
    // Add quarter data
    calculationData.quarters.forEach(q => {
        csvContent += `Q${q.quarter},"${q.period}",${q.months},${q.calculatedTax.toFixed(2)},${q.penalty.toFixed(2)},${q.penaltyRate}%,${q.total.toFixed(2)}\r\n`;
    });
    
    // Add totals
    csvContent += `\r\nTotal Quarters,${calculationData.quarters.length},,,,,\r\n`;
    csvContent += `Total,,,${calculationData.totals.calculatedTax.toFixed(2)},${calculationData.totals.penalty.toFixed(2)},,${calculationData.totals.total.toFixed(2)}\r\n`;
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `goods_carrier_tax_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    
    // Trigger download
    link.click();
    
    // Clean up
    document.body.removeChild(link);
}

function countMonths(start, end) {
    const startYear = start.getFullYear();
    const startMonth = start.getMonth();
    const endYear = end.getFullYear();
    const endMonth = end.getMonth();
    
    // If dates are in same month
    if (startYear === endYear && startMonth === endMonth) return 1;
    
    // Calculate month difference
    let months = (endYear - startYear) * 12;
    months += endMonth - startMonth;
    
    // If end day is not at month end, count as partial month
    if (end.getDate() < new Date(endYear, endMonth + 1, 0).getDate()) {
        months += 1;
    }
    
    // For quarters, maximum is 3 months
    return Math.min(3, months + 1);
}

function getTaxRate(weight) {
    if (weight <= 300) return 535;
    if (weight <= 1000) return 665;
    if (weight <= 1500) return 930;
    if (weight <= 3000) return 1060;
    if (weight <= 4500) return 1200;
    if (weight <= 5500) return 1595;
    if (weight <= 9000) return 2435;
    if (weight <= 12000) return 3050;
    if (weight <= 15000) return 3710;
    
    // For weights > 15000kg
    const excess = weight - 15000;
    return 3710 + Math.ceil(excess / 250) * 90;
}

function getQuarters(startDate, endDate) {
    const quarters = [];
    let current = new Date(startDate);
    
    while (current <= endDate) {
        const year = current.getFullYear();
        const month = current.getMonth();
        let quarter, quarterStart, quarterEnd;
        
        if (month >= 3 && month < 6) { // Q1: Apr-Jun
            quarter = 1;
            quarterStart = new Date(year, 3, 1);
            quarterEnd = new Date(year, 5, 30);
        } else if (month >= 6 && month < 9) { // Q2: Jul-Sep
            quarter = 2;
            quarterStart = new Date(year, 6, 1);
            quarterEnd = new Date(year, 8, 30);
        } else if (month >= 9 || month < 0) { // Q3: Oct-Dec
            quarter = 3;
            quarterStart = new Date(year, 9, 1);
            quarterEnd = new Date(year, 11, 31);
        } else { // Q4: Jan-Mar
            quarter = 4;
            quarterStart = new Date(year, 0, 1);
            quarterEnd = new Date(year, 2, 31);
        }
        
        // Adjust dates to calculation period
        quarterStart = quarterStart < startDate ? new Date(startDate) : quarterStart;
        quarterEnd = quarterEnd > endDate ? new Date(endDate) : quarterEnd;
        
        quarters.push({
            quarter: quarter,
            startDate: quarterStart,
            endDate: quarterEnd
        });
        
        // Move to next quarter
        current = new Date(quarterEnd);
        current.setDate(current.getDate() + 1);
    }
    
    return quarters;
}

function formatDate(date) {
    return date.toLocaleDateString('en-IN');
}

function resetForm() {
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    document.getElementById('vehicleWeight').value = '';
    document.getElementById('highPenaltyCheckbox').checked = false;
    document.getElementById('articulatedCheckbox').checked = false;
    document.getElementById('resultSection').style.display = 'none';
    document.getElementById('exportBtn').style.display = 'none';
}