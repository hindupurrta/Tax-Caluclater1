document.getElementById('taxForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (validateForm()) {
        calculateTax();
    }
});

function validateForm() {
    let isValid = true;
    
    // Validate vehicle class
    const vehicleClass = document.getElementById('vehicleClass');
    if (!vehicleClass.value) {
        document.getElementById('vehicleClassError').style.display = 'block';
        isValid = false;
    } else {
        document.getElementById('vehicleClassError').style.display = 'none';
    }
    
    // Validate vehicle cost
    const vehicleCost = document.getElementById('vehicleCost');
    if (!vehicleCost.value || parseFloat(vehicleCost.value) <= 0) {
        document.getElementById('vehicleCostError').style.display = 'block';
        isValid = false;
    } else {
        document.getElementById('vehicleCostError').style.display = 'none';
    }
    
    // Validate registration date
    const registrationDate = document.getElementById('registrationDate');
    if (!registrationDate.value) {
        document.getElementById('registrationDateError').style.display = 'block';
        isValid = false;
    } else {
        document.getElementById('registrationDateError').style.display = 'none';
    }
    
    // Validate NOC date
    const nocDate = document.getElementById('nocDate');
    if (!nocDate.value) {
        document.getElementById('nocDateError').style.display = 'block';
        isValid = false;
    } else {
        document.getElementById('nocDateError').style.display = 'none';
    }
    
    // Validate date logic
    if (registrationDate.value && nocDate.value) {
        const regDate = new Date(registrationDate.value);
        const nocDateObj = new Date(nocDate.value);
        const today = new Date();
        
        if (regDate > today) {
            document.getElementById('registrationDateError').textContent = 'Registration date cannot be in the future';
            document.getElementById('registrationDateError').style.display = 'block';
            isValid = false;
        } else if (nocDateObj < regDate) {
            document.getElementById('nocDateError').textContent = 'NOC date cannot be before registration date';
            document.getElementById('nocDateError').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('registrationDateError').style.display = 'none';
            document.getElementById('nocDateError').style.display = 'none';
        }
    }
    
    return isValid;
}

function calculateTax() {
    // Get form values
    const vehicleClass = document.getElementById('vehicleClass').value;
    const vehicleCost = parseFloat(document.getElementById('vehicleCost').value);
    const registrationDate = new Date(document.getElementById('registrationDate').value);
    const nocDate = new Date(document.getElementById('nocDate').value);
    const today = new Date();
    
    // Calculate vehicle age
    const age = calculateAge(registrationDate, nocDate);
    displayAge(age);
    
    // Determine tax rate based on vehicle class and age
    const taxRate = getTaxRate(vehicleClass, vehicleCost, age.years);
    
    // Calculate tax amount
    let taxAmount = (vehicleCost * taxRate) / 100;
    taxAmount = Math.round(taxAmount / 10) * 10; // Round to nearest 10
    
    // Calculate penalty (1% per month if NOC month is not current month)
    let penaltyAmount = 0;
    let penaltyMonths = 0;
    
    if (nocDate.getMonth() !== today.getMonth() || nocDate.getFullYear() !== today.getFullYear()) {
        penaltyMonths = monthDiff(nocDate, today);
        penaltyAmount = (taxAmount * 1 * penaltyMonths + 1) / 100;
        penaltyAmount = Math.round(penaltyAmount / 10) * 10; // Round to nearest 10
    }
    
    // Calculate total amount
    const totalAmount = taxAmount + penaltyAmount;
    
    // Display results
    displayResults(taxRate, taxAmount, penaltyMonths, penaltyAmount, totalAmount, age);
}

function calculateAge(startDate, endDate) {
    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    let days = endDate.getDate() - startDate.getDate();
    
    if (days < 0) {
        months--;
        // Get the last day of the previous month
        const prevMonthLastDay = new Date(
            endDate.getFullYear(),
            endDate.getMonth(),
            0
        ).getDate();
        days += prevMonthLastDay;
    }
    
    if (months < 0) {
        years--;
        months += 12;
    }
    
    return {
        years,
        months,
        days
    };
}

function monthDiff(dateFrom, dateTo) {
    return (dateTo.getFullYear() - dateFrom.getFullYear()) * 12 + 
           (dateTo.getMonth() - dateFrom.getMonth()) + 1;
}

function getTaxRate(vehicleClass, vehicleCost, ageYears) {
    switch (vehicleClass) {
        case 'motorcycle':
            if (vehicleCost <= 50000) {
                if (ageYears <= 1) return 8;
                if (ageYears <= 2) return 7;
                if (ageYears <= 3) return 6;
                if (ageYears <= 4) return 5;
                if (ageYears <= 5) return 4;
                if (ageYears <= 6) return 3.5;
                if (ageYears <= 7) return 3;
                if (ageYears <= 8) return 2.5;
                if (ageYears <= 9) return 2;
                if (ageYears <= 10) return 1.5;
                if (ageYears <= 11) return 1;
                return 0;
            } else {
                if (ageYears <= 1) return 11;
                if (ageYears <= 2) return 10;
                if (ageYears <= 3) return 9;
                if (ageYears <= 4) return 8;
                if (ageYears <= 5) return 7;
                if (ageYears <= 6) return 6.5;
                if (ageYears <= 7) return 6;
                if (ageYears <= 8) return 5.5;
                if (ageYears <= 9) return 5;
                if (ageYears <= 10) return 4.5;
                if (ageYears <= 11) return 4;
                return 0;
            }
            
        case 'car':
            if (vehicleCost < 500000) {
                if (ageYears <= 1) return 12;
                if (ageYears <= 2) return 11.5;
                if (ageYears <= 3) return 11;
                if (ageYears <= 4) return 10.5;
                if (ageYears <= 5) return 10;
                if (ageYears <= 6) return 9.5;
                if (ageYears <= 7) return 9;
                if (ageYears <= 8) return 8.5;
                if (ageYears <= 9) return 8;
                if (ageYears <= 10) return 7.5;
                if (ageYears <= 11) return 7;
                return 6.5;
            } else if (vehicleCost >= 500000 && vehicleCost < 1000000) {
                if (ageYears <= 1) return 13;
                if (ageYears <= 2) return 12.5;
                if (ageYears <= 3) return 12;
                if (ageYears <= 4) return 11.5;
                if (ageYears <= 5) return 11;
                if (ageYears <= 6) return 10.5;
                if (ageYears <= 7) return 10;
                if (ageYears <= 8) return 9.5;
                if (ageYears <= 9) return 9;
                if (ageYears <= 10) return 8.5;
                if (ageYears <= 11) return 8;
                return 7.5;
            } else if (vehicleCost >= 1000000 && vehicleCost < 2000000) {
                if (ageYears <= 1) return 16;
                if (ageYears <= 2) return 15.5;
                if (ageYears <= 3) return 15;
                if (ageYears <= 4) return 14.5;
                if (ageYears <= 5) return 14;
                if (ageYears <= 6) return 13.5;
                if (ageYears <= 7) return 13;
                if (ageYears <= 8) return 12.5;
                if (ageYears <= 9) return 12;
                if (ageYears <= 10) return 11.5;
                if (ageYears <= 11) return 11;
                return 10.5;
            } else {
                if (ageYears <= 1) return 17;
                if (ageYears <= 2) return 16.5;
                if (ageYears <= 3) return 16;
                if (ageYears <= 4) return 15.5;
                if (ageYears <= 5) return 15;
                if (ageYears <= 6) return 14.5;
                if (ageYears <= 7) return 14;
                if (ageYears <= 8) return 13.5;
                if (ageYears <= 9) return 13;
                if (ageYears <= 10) return 12.5;
                if (ageYears <= 11) return 12;
                return 11.5;
            }
            
        case 'goods':
            if (ageYears < 3) return 6.5;
	    if (ageYears < 6) return 5;
            return 4;
            
        case 'construction':
            if (ageYears < 3) return 6.5;
            if (ageYears < 6) return 5;
            if (ageYears < 9) return 4;
            return 1;
            
        default:
            return 0;
    }
}

function displayAge(age) {
    document.getElementById('ageDisplay').style.display = 'block';
    document.getElementById('ageYears').textContent = age.years;
    document.getElementById('ageMonths').textContent = age.months;
    document.getElementById('ageDays').textContent = age.days;
}

function displayResults(taxRate, taxAmount, penaltyMonths, penaltyAmount, totalAmount, age) {
    // Format numbers with Indian comma separators
    const formatter = new Intl.NumberFormat('en-IN');
    
    document.getElementById('resultAgeYears').textContent = age.years;
    document.getElementById('resultAgeMonths').textContent = age.months;
    document.getElementById('resultAgeDays').textContent = age.days;
    
    document.getElementById('taxRate').textContent = taxRate;
    document.getElementById('taxAmount').textContent = formatter.format(taxAmount);
    
    if (penaltyMonths > 0) {
        document.getElementById('penaltyRow').style.display = 'flex';
        document.getElementById('penaltyRate').textContent = penaltyMonths;
        document.getElementById('penaltyAmount').textContent = formatter.format(penaltyAmount);
    } else {
        document.getElementById('penaltyRow').style.display = 'none';
    }
    
    document.getElementById('totalAmount').textContent = formatter.format(totalAmount);
    document.getElementById('results').style.display = 'block';
}

// Initialize date fields with today's date
document.addEventListener('DOMContentLoaded', function() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    document.getElementById('nocDate').value = todayStr;
    
    // Set registration date to 1 year ago by default
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    const oneYearAgoStr = oneYearAgo.toISOString().split('T')[0];
    document.getElementById('registrationDate').value = oneYearAgoStr;
});