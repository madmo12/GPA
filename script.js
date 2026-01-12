// GPA Calculator - Arabic RTL Version
// Pure JavaScript implementation

// Define GPA systems with their grade mappings
const gpaSystems = {
    '4.0': {
        name: 'نظام 4.0',
        grades: [
            { label: 'A+', value: 4.0 },
            { label: 'A', value: 4.0 },
            { label: 'A-', value: 3.7 },
            { label: 'B+', value: 3.3 },
            { label: 'B', value: 3.0 },
            { label: 'B-', value: 2.7 },
            { label: 'C+', value: 2.3 },
            { label: 'C', value: 2.0 },
            { label: 'C-', value: 1.7 },
            { label: 'D+', value: 1.3 },
            { label: 'D', value: 1.0 },
            { label: 'F', value: 0.0 }
        ],
        maxValue: 4.0,
        inputType: 'select'
    },
    '5.0': {
        name: 'نظام 5.0',
        grades: [
            { label: 'A+', value: 5.0 },
            { label: 'A', value: 5.0 },
            { label: 'A-', value: 4.5 },
            { label: 'B+', value: 4.0 },
            { label: 'B', value: 3.5 },
            { label: 'B-', value: 3.0 },
            { label: 'C+', value: 2.5 },
            { label: 'C', value: 2.0 },
            { label: 'C-', value: 1.5 },
            { label: 'D+', value: 1.0 },
            { label: 'D', value: 0.5 },
            { label: 'F', value: 0.0 }
        ],
        maxValue: 5.0,
        inputType: 'select'
    },
    'percentage': {
        name: 'نظام النسبة المئوية',
        grades: null,
        maxValue: 100,
        inputType: 'number'
    }
};

// Current selected system
let currentSystem = '4.0';
let courseCounter = 0;
let semesterGPA = 0;
let totalHours = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadFromStorage();
});

// Initialize app functionality
function initializeApp() {
    // System selection buttons
    const systemButtons = document.querySelectorAll('.system-btn');
    systemButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const system = this.getAttribute('data-system');
            selectSystem(system);
        });
    });

    // Add course button
    document.getElementById('add-course-btn').addEventListener('click', addCourse);

    // Calculate semester GPA button
    document.getElementById('calculate-semester-btn').addEventListener('click', calculateSemesterGPA);

    // Reset semester button
    document.getElementById('reset-semester-btn').addEventListener('click', resetSemester);

    // Calculate cumulative GPA button
    document.getElementById('calculate-cumulative-btn').addEventListener('click', calculateCumulativeGPA);

    // Theme toggle button
    document.getElementById('theme-btn').addEventListener('click', toggleTheme);

    // Load theme preference
    loadTheme();

    // Add initial course
    addCourse();
}

// Select GPA system
function selectSystem(system) {
    currentSystem = system;
    
    // Update active button
    document.querySelectorAll('.system-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-system') === system) {
            btn.classList.add('active');
        }
    });

    // Rebuild all course inputs with new system
    const coursesContainer = document.getElementById('courses-container');
    const existingCourses = Array.from(coursesContainer.children);
    
    existingCourses.forEach(courseItem => {
        const courseId = courseItem.getAttribute('data-course-id');
        rebuildCourseInput(courseItem, courseId);
    });

    // Clear results
    clearResults();
    saveToStorage();
}

// Rebuild course input based on current system
function rebuildCourseInput(courseItem, courseId) {
    const gradeContainer = courseItem.querySelector('.grade-container');
    const currentGrade = gradeContainer.querySelector('input, select')?.value || '';
    
    // Clear grade container
    gradeContainer.innerHTML = '';
    
    const system = gpaSystems[currentSystem];
    
    if (system.inputType === 'select') {
        // Create select dropdown
        const select = document.createElement('select');
        select.className = 'grade-select';
        select.setAttribute('data-course-id', courseId);
        
        // Add default option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'اختر التقدير';
        select.appendChild(defaultOption);
        
        // Add grade options
        system.grades.forEach(grade => {
            const option = document.createElement('option');
            option.value = grade.value;
            option.textContent = grade.label;
            if (currentGrade === grade.value.toString()) {
                option.selected = true;
            }
            select.appendChild(option);
        });
        
        select.addEventListener('change', saveToStorage);
        gradeContainer.appendChild(select);
    } else {
        // Create number input for percentage
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'grade-input';
        input.setAttribute('data-course-id', courseId);
        input.min = '0';
        input.max = '100';
        input.step = '0.01';
        input.placeholder = 'أدخل النسبة (0-100)';
        if (currentGrade) {
            input.value = currentGrade;
        }
        
        input.addEventListener('input', saveToStorage);
        gradeContainer.appendChild(input);
    }
}

// Add a new course
function addCourse() {
    courseCounter++;
    const coursesContainer = document.getElementById('courses-container');
    
    const courseItem = document.createElement('div');
    courseItem.className = 'course-item';
    courseItem.setAttribute('data-course-id', courseCounter);
    
    const system = gpaSystems[currentSystem];
    
    // Added: Course name input
    const nameContainer = document.createElement('div');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'course-name-input';
    nameInput.setAttribute('data-course-id', courseCounter);
    nameInput.placeholder = 'اسم المادة';
    nameInput.addEventListener('input', saveToStorage);
    nameContainer.appendChild(nameInput);
    
    // Grade input/select
    const gradeContainer = document.createElement('div');
    gradeContainer.className = 'grade-container';
    
    if (system.inputType === 'select') {
        const select = document.createElement('select');
        select.className = 'grade-select';
        select.setAttribute('data-course-id', courseCounter);
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'اختر التقدير';
        select.appendChild(defaultOption);
        
        system.grades.forEach(grade => {
            const option = document.createElement('option');
            option.value = grade.value;
            option.textContent = grade.label;
            select.appendChild(option);
        });
        
        select.addEventListener('change', saveToStorage);
        gradeContainer.appendChild(select);
    } else {
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'grade-input';
        input.setAttribute('data-course-id', courseCounter);
        input.min = '0';
        input.max = '100';
        input.step = '0.01';
        input.placeholder = 'أدخل النسبة (0-100)';
        
        input.addEventListener('input', saveToStorage);
        gradeContainer.appendChild(input);
    }
    
    // Credit hours input
    const hoursContainer = document.createElement('div');
    const hoursLabel = document.createElement('label');
    hoursLabel.textContent = 'عدد الساعات:';
    hoursLabel.setAttribute('for', `hours-${courseCounter}`);
    
    const hoursInput = document.createElement('input');
    hoursInput.type = 'number';
    hoursInput.id = `hours-${courseCounter}`;
    hoursInput.className = 'hours-input';
    hoursInput.setAttribute('data-course-id', courseCounter);
    hoursInput.min = '0';
    hoursInput.step = '0.5';
    hoursInput.placeholder = 'مثال: 3';
    hoursInput.addEventListener('input', saveToStorage);
    
    hoursContainer.appendChild(hoursLabel);
    hoursContainer.appendChild(hoursInput);
    
    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'حذف';
    deleteBtn.addEventListener('click', function() {
        courseItem.remove();
        clearResults();
        saveToStorage();
    });
    
    // Assemble course item
    courseItem.appendChild(nameContainer); // Added: Course name input
    courseItem.appendChild(gradeContainer);
    courseItem.appendChild(hoursContainer);
    courseItem.appendChild(deleteBtn);
    
    coursesContainer.appendChild(courseItem);
    saveToStorage();
}

// Calculate semester GPA
function calculateSemesterGPA() {
    const courses = document.querySelectorAll('.course-item');
    let totalPoints = 0;
    let totalCreditHours = 0;
    const errors = [];
    
    if (courses.length === 0) {
        showError('يجب إضافة مادة واحدة على الأقل');
        return;
    }
    
    courses.forEach(courseItem => {
        const courseId = courseItem.getAttribute('data-course-id');
        const gradeInput = courseItem.querySelector('.grade-select, .grade-input');
        const hoursInput = courseItem.querySelector('.hours-input');
        
        if (!gradeInput || !hoursInput) return;
        
        const gradeValue = parseFloat(gradeInput.value);
        const hours = parseFloat(hoursInput.value);
        
        // Validation
        if (isNaN(gradeValue) || gradeValue === '') {
            errors.push(`المادة ${courseId}: يرجى اختيار التقدير`);
            return;
        }
        
        if (isNaN(hours) || hours <= 0) {
            errors.push(`المادة ${courseId}: يرجى إدخال عدد الساعات`);
            return;
        }
        
        // Convert percentage to GPA if needed
        let gradePoints = gradeValue;
        if (currentSystem === 'percentage') {
            // Convert percentage to 4.0 scale for calculation
            if (gradeValue >= 90) gradePoints = 4.0;
            else if (gradeValue >= 85) gradePoints = 3.7;
            else if (gradeValue >= 80) gradePoints = 3.3;
            else if (gradeValue >= 75) gradePoints = 3.0;
            else if (gradeValue >= 70) gradePoints = 2.7;
            else if (gradeValue >= 65) gradePoints = 2.3;
            else if (gradeValue >= 60) gradePoints = 2.0;
            else if (gradeValue >= 55) gradePoints = 1.7;
            else if (gradeValue >= 50) gradePoints = 1.3;
            else if (gradeValue >= 45) gradePoints = 1.0;
            else gradePoints = 0.0;
        }
        
        totalPoints += gradePoints * hours;
        totalCreditHours += hours;
    });
    
    if (errors.length > 0) {
        showError(errors.join('<br>'));
        return;
    }
    
    if (totalCreditHours === 0) {
        showError('يجب إدخال ساعات معتمدة');
        return;
    }
    
    // Calculate GPA
    semesterGPA = totalPoints / totalCreditHours;
    totalHours = totalCreditHours;
    
    // Display results
    document.getElementById('total-hours').textContent = totalCreditHours.toFixed(1);
    document.getElementById('semester-gpa').textContent = semesterGPA.toFixed(2);
    document.getElementById('semester-results').classList.remove('hidden');
    
    // Clear any errors
    hideError();
    saveToStorage();
}

// Calculate cumulative GPA
function calculateCumulativeGPA() {
    const previousGPA = parseFloat(document.getElementById('previous-gpa').value);
    const previousHours = parseFloat(document.getElementById('previous-hours').value);
    
    // Validation
    if (isNaN(previousGPA) || previousGPA < 0) {
        showError('يرجى إدخال GPA التراكمي السابق بشكل صحيح');
        return;
    }
    
    if (isNaN(previousHours) || previousHours < 0) {
        showError('يرجى إدخال عدد الساعات السابقة بشكل صحيح');
        return;
    }
    
    if (totalHours === 0 || semesterGPA === 0) {
        showError('يجب حساب GPA الترم أولاً');
        return;
    }
    
    // Calculate new cumulative GPA
    // Formula: (Old GPA × Old Hours + Semester GPA × Semester Hours) / (Old Hours + Semester Hours)
    const newCumulativeGPA = (previousGPA * previousHours + semesterGPA * totalHours) / (previousHours + totalHours);
    
    // Display result
    document.getElementById('cumulative-gpa').textContent = newCumulativeGPA.toFixed(2);
    document.getElementById('cumulative-results').classList.remove('hidden');
    
    // Clear any errors
    hideError();
    saveToStorage();
}

// Reset semester
function resetSemester() {
    if (confirm('هل أنت متأكد من مسح كل المواد؟')) {
        document.getElementById('courses-container').innerHTML = '';
        courseCounter = 0;
        semesterGPA = 0;
        totalHours = 0;
        clearResults();
        addCourse();
        saveToStorage();
    }
}

// Clear results
function clearResults() {
    document.getElementById('semester-results').classList.add('hidden');
    document.getElementById('cumulative-results').classList.add('hidden');
    semesterGPA = 0;
    totalHours = 0;
}

// Show error message
function showError(message) {
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        document.querySelector('.container').insertBefore(errorDiv, document.querySelector('section'));
    }
    errorDiv.innerHTML = message;
    errorDiv.classList.add('show');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

// Hide error message
function hideError() {
    const errorDiv = document.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.classList.remove('show');
    }
}

// Toggle theme (light/dark)
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update button text
    const themeBtn = document.getElementById('theme-btn');
    themeBtn.textContent = newTheme === 'dark' ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
}

// Load theme preference
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeBtn = document.getElementById('theme-btn');
    themeBtn.textContent = savedTheme === 'dark' ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
}

// Save data to localStorage
function saveToStorage() {
    const data = {
        system: currentSystem,
        courses: [],
        previousGPA: document.getElementById('previous-gpa').value,
        previousHours: document.getElementById('previous-hours').value,
        semesterGPA: semesterGPA,
        totalHours: totalHours
    };
    
    // Save courses
    document.querySelectorAll('.course-item').forEach(courseItem => {
        const courseId = courseItem.getAttribute('data-course-id');
        const nameInput = courseItem.querySelector('.course-name-input'); // Added: Course name input
        const gradeInput = courseItem.querySelector('.grade-select, .grade-input');
        const hoursInput = courseItem.querySelector('.hours-input');
        
        if (gradeInput && hoursInput) {
            data.courses.push({
                id: courseId,
                name: nameInput ? nameInput.value : '', // Added: Course name input
                grade: gradeInput.value,
                hours: hoursInput.value
            });
        }
    });
    
    localStorage.setItem('gpaCalculatorData', JSON.stringify(data));
}

// Load data from localStorage
function loadFromStorage() {
    const savedData = localStorage.getItem('gpaCalculatorData');
    if (!savedData) return;
    
    try {
        const data = JSON.parse(savedData);
        
        // Restore system
        if (data.system && gpaSystems[data.system]) {
            selectSystem(data.system);
        }
        
        // Restore courses
        if (data.courses && data.courses.length > 0) {
            document.getElementById('courses-container').innerHTML = '';
            courseCounter = 0;
            
            data.courses.forEach(courseData => {
                courseCounter = Math.max(courseCounter, parseInt(courseData.id));
                addCourse();
                
                const courseItem = document.querySelector(`[data-course-id="${courseData.id}"]`);
                if (courseItem) {
                    const nameInput = courseItem.querySelector('.course-name-input'); // Added: Course name input
                    const gradeInput = courseItem.querySelector('.grade-select, .grade-input');
                    const hoursInput = courseItem.querySelector('.hours-input');
                    
                    if (nameInput) nameInput.value = courseData.name || ''; // Added: Course name input
                    if (gradeInput) gradeInput.value = courseData.grade || '';
                    if (hoursInput) hoursInput.value = courseData.hours || '';
                }
            });
            
            courseCounter++; // Increment for next new course
        }
        
        // Restore previous GPA and hours
        if (data.previousGPA) {
            document.getElementById('previous-gpa').value = data.previousGPA;
        }
        if (data.previousHours) {
            document.getElementById('previous-hours').value = data.previousHours;
        }
        
        // Restore results if valid
        if (data.semesterGPA > 0 && data.totalHours > 0) {
            semesterGPA = data.semesterGPA;
            totalHours = data.totalHours;
            document.getElementById('total-hours').textContent = data.totalHours.toFixed(1);
            document.getElementById('semester-gpa').textContent = data.semesterGPA.toFixed(2);
            document.getElementById('semester-results').classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error loading saved data:', error);
    }
}
