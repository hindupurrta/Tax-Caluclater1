document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('tempRegDate').value = today;
    document.getElementById('regDate').value = today;

    document.getElementById('taxForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Reset errors
        document.querySelectorAll('.error').forEach(el => el.style.display = 'none');
        
        // Validate form
        if (!validateForm()) {
            return;
        }
        
        // Get form values
        const vehicleClass = document.getElementById('vehicleClass').value;
        const vehicleCost = parseFloat(document.getElementById('vehicleCost').value);
        const tempRegDate = new Date(document.getElementById('tempRegDate').value);
        const regDate = new Date(document.getElementById('regDate').value);
        const today = new Date();
        
        // Calculate vehicle age
        const age = calculateAge(tempRegDate, today);
        displayAge(age);
        
        // Calculate tax
        const taxInfo = calculateTax(vehicleClass, vehicleCost, age);
        
        // Calculate penalty
        const penaltyInfo = calculatePenalty(taxInfo.taxAmount, tempRegDate, today);
        
        // Display results
        displayResults(taxInfo, penaltyInfo);
    });
});

function validateForm() {
    let isValid = true;
    
    // Validate vehicle class
    const vehicleClass = document.getElementById('vehicleClass').value;
    if (!vehicleClass) {
        document.getElementById('vehicleClassError').style.display = 'block';
        isValid = false;
    }
    
    // Validate vehicle cost
    const vehicleCost = document.getElementById('vehicleCost').value;
    if (!vehicleCost || parseFloat(vehicleCost) <= 0) {
        document.getElementById('vehicleCostError').style.display = 'block';
        isValid = false;
    }
    
    // Validate dates
    const tempRegDate = document.getElementById('tempRegDate').value;
    const regDate = document.getElementById('regDate').value;
    const today = new Date().toISOString().split('T')[0];
    
    if (!tempRegDate) {
        document.getElementById('tempRegDateError').style.display = 'block';
        isValid = false;
    } else if (tempRegDate > today) {
        document.getElementById('tempRegDateError').textContent = 'Temporary registration date cannot be in the future';
        document.getElementById('tempRegDateError').style.display = 'block';
        isValid = false;
    }
    
    if (!regDate) {
        document.getElementById('regDateError').style.display = 'block';
        isValid = false;
    } else if (regDate > today) {
        document.getElementById('regDateError').textContent = 'Registration date cannot be in the future';
        document.getElementById('regDateError').style.display = 'block';
        isValid = false;
    } else if (regDate < tempRegDate) {
        document.getElementById('regDateError').textContent = 'Registration date cannot be before temporary registration date';
        document.getElementById('regDateError').style.display = 'block';
        isValid = false;
    }
    
    return isValid;
}

function calculateAge(startDate, endDate) {
    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    let days = endDate.getDate() - startDate.getDate();
    
    if (days < 0) {
        months--;
        const lastDayOfMonth = new Date(
            endDate.getFullYear(),
            endDate.getMonth(),
            0
        ).getDate();
        days += lastDayOfMonth;
    }
    
    if (months < 0) {
        years--;
        months += 12;
    }
    
    const timeDiff = endDate - startDate;
    const totalDays = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    return {
        years,
        months,
        days,
        totalDays
    };
}

function displayAge(age) {
    document.getElementById('ageYears').textContent = age.years;
    document.getElementById('ageMonths').textContent = age.months;
    document.getElementById('ageDays').textContent = age.days;
    document.getElementById('ageDisplay').style.display = 'block';
}

function calculateTax(vehicleClass, vehicleCost, age) {
    let taxRate = 0;
    
    switch(vehicleClass) {
        case 'motorcycle':
            taxRate = vehicleCost <= 50000 ? 9 : 12;
            break;
        case 'car':
            if (vehicleCost <= 500000) {
                taxRate = 13;
            } else if (vehicleCost <= 1000000) {
                taxRate = 14;
            } else if (vehicleCost <= 2000000) {
                taxRate = 17;
            } else {
                taxRate = 18;
            }
            break;
        case 'goods':
            taxRate = 7;
            break;
        case 'construction':
            taxRate = 7.5;
            break;
    }
    
    let taxAmount = (vehicleCost * taxRate / 100);
    taxAmount = Math.round(taxAmount / 10) * 10;
    
    return {
        taxRate,
        taxAmount
    };
}

function calculatePenalty(taxAmount, tempRegDate, currentDate) {
        // Calculate full months difference between dates
        let monthsDiff = (currentDate.getFullYear() - tempRegDate.getFullYear()) * 12;
        monthsDiff += currentDate.getMonth() - tempRegDate.getMonth();
        
        // Adjust if current day is earlier than temp registration day
        if (currentDate.getDate() < tempRegDate.getDate()) {
            monthsDiff--;
        }

        // Only apply penalty if at least 30 days have passed
        const timeDiff = currentDate - tempRegDate;
        const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
        
        let penaltyRate = 0;
        let penaltyAmount = 0;
        
        if (daysDiff >= 30) {
            penaltyRate = monthsDiff * 1; // 1% per month
            penaltyAmount = taxAmount * penaltyRate / 100;
            
            // Round penalty amount to nearest 10
            penaltyAmount = Math.round(penaltyAmount / 10) * 10;
        }
        
        return {
            penaltyRate,
            penaltyAmount
        };
 }

function displayResults(taxInfo, penaltyInfo) {
    const formatter = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
    
    document.getElementById('taxRate').textContent = taxInfo.taxRate;
    document.getElementById('taxAmount').textContent = formatter.format(taxInfo.taxAmount);
    
    document.getElementById('penaltyRate').textContent = penaltyInfo.penaltyRate;
    document.getElementById('penaltyAmount').textContent = formatter.format(penaltyInfo.penaltyAmount);
    
    const totalAmount = taxInfo.taxAmount + penaltyInfo.penaltyAmount;
    document.getElementById('totalAmount').textContent = formatter.format(totalAmount);
    
    document.getElementById('results').style.display = 'block';
}