// Data global
let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
let userProfile = JSON.parse(localStorage.getItem('userProfile')) || { name: 'Guest', streak: 0 };
let selectedLevel = 'Otot_Perut';

// Variabel session workout
let sessionActive = false;
let sessionExercises = [];
let currentExIndex = 0;
let currentSetIndex = 0;
let sessionInterval = null;
let sessionRemainingSeconds = 0;
let originalStartBtnText = '';
let currentPlan = null;

function updateUI() {
    const welcomeName = document.getElementById('welcomeName');
    const streakSpan = document.getElementById('streakValue');
    const greetingSpan = document.getElementById('userGreeting');
    if (isLoggedIn) {
        welcomeName.innerText = `Hello, ${userProfile.name}`;
        streakSpan.innerText = userProfile.streak;
        greetingSpan.innerText = `${userProfile.name}`;
    } else {
        welcomeName.innerText = `Hello, Guest`;
        streakSpan.innerText = '0';
        greetingSpan.innerText = `Guest`;
    }
}

function renderTodayActivity() {
    const container = document.getElementById('todayActivity');
    if (!isLoggedIn) {
        container.innerHTML = `<h3 class="section-title">Today's Activity</h3><p>Login to see your workout plan.</p>`;
        return;
    }
    let workoutPlans = JSON.parse(localStorage.getItem('workoutPlans')) || [];
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const todayPlan = workoutPlans.find(p => p.day === today);
    currentPlan = todayPlan;
    
    if (todayPlan && todayPlan.exercises && todayPlan.exercises.length > 0) {
        let exercisesHtml = todayPlan.exercises.map((ex, idx) => `
            <div class="exercise-item" data-exercise-index="${idx}" data-sets="${ex.sets}" data-reps="${ex.reps}">
                <span class="exercise-name">${ex.name}</span>
                <span class="exercise-sets-info">${ex.sets}x${ex.reps}</span>
            </div>
        `).join('');
        container.innerHTML = `
            <h3 class="section-title">Today's Activity</h3>
            <div><strong>${todayPlan.sectionName || 'Workout'}</strong></div>
            <div class="exercise-list" id="exerciseList">
                ${exercisesHtml}
            </div>
            <button class="btn" id="startWorkoutBtn" style="margin-top:12px;">Start Workout</button>
        `;
        const startBtn = document.getElementById('startWorkoutBtn');
        if (startBtn) {
            startBtn.removeEventListener('click', startWorkoutSession);
            startBtn.addEventListener('click', startWorkoutSession);
        }
    } else {
        container.innerHTML = `<h3 class="section-title">Today's Activity</h3><p>No workout planned for today. Create one in Workout tab.</p>`;
    }
}

function startWorkoutSession() {
    let timerMinutes = parseInt(localStorage.getItem('workoutTimer')) || 0;
    if (timerMinutes === 0) {
        alert('Please set timer first');
        return;
    }
    
    if (!currentPlan || !currentPlan.exercises || currentPlan.exercises.length === 0) {
        alert('No exercises in today\'s plan');
        return;
    }
    
    sessionActive = true;
    sessionExercises = [...currentPlan.exercises];
    currentExIndex = 0;
    currentSetIndex = 0;
    sessionRemainingSeconds = timerMinutes * 60;
    
    // Ubah tombol Start menjadi Next Set
    const startBtn = document.getElementById('startWorkoutBtn');
    if (startBtn) {
        originalStartBtnText = startBtn.innerText;
        startBtn.innerText = 'Next Set ➡';
        startBtn.removeEventListener('click', startWorkoutSession);
        startBtn.addEventListener('click', nextSet);
    }
    
    // Mulai timer countdown (memanfaatkan timer yang sudah ada di card timer)
    startGlobalTimer();
    
    // Highlight latihan pertama dan update info set
    highlightCurrentExercise();
    updateSetInfoOnActiveExercise();
}

function startGlobalTimer() {
    if (sessionInterval) clearInterval(sessionInterval);
    
    sessionInterval = setInterval(() => {
        if (sessionRemainingSeconds <= 0) {
            clearInterval(sessionInterval);
            sessionInterval = null;
            finishWorkoutSession('timeout');
        } else {
            sessionRemainingSeconds--;
            // Update display timer di card timer ( jika ada elemen timerDisplay )
            const timerDisplay = document.getElementById('timerDisplay');
            if (timerDisplay) {
                const hours = Math.floor(sessionRemainingSeconds / 60);
                const mins = sessionRemainingSeconds % 60;
                timerDisplay.innerText = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
                timerDisplay.classList.add('has-value');
            }
            // Juga update di localStorage agar konsisten
            localStorage.setItem('workoutTimer', Math.floor(sessionRemainingSeconds / 60));
        }
    }, 1000);
}

function highlightCurrentExercise() {
    // Reset semua exercise item
    document.querySelectorAll('.exercise-item').forEach(item => {
        item.style.border = '';
        item.style.background = '';
        item.style.transform = '';
        item.style.borderRadius = '';
        item.style.padding = '';
    });
    
    // Highlight item aktif
    const currentItem = document.querySelector(`.exercise-item[data-exercise-index="${currentExIndex}"]`);
    if (currentItem) {
        currentItem.style.border = '2px solid #D4FF33';
        currentItem.style.borderRadius = '16px';
        currentItem.style.transform = 'scale(1.01)';
        currentItem.style.transition = 'all 0.2s';
        currentItem.style.background = 'transparent'; // tidak ada warna fill
        currentItem.style.padding = '12px'; // agar konten tidak terlalu mepet
    }
}

function updateSetInfoOnActiveExercise() {
    const currentExercise = sessionExercises[currentExIndex];
    const currentSet = currentSetIndex + 1;
    const totalSets = currentExercise.sets;
    
    const currentItem = document.querySelector(`.exercise-item[data-exercise-index="${currentExIndex}"]`);
    if (currentItem) {
        const setsSpan = currentItem.querySelector('.exercise-sets-info');
        if (setsSpan) {
            setsSpan.innerText = `${currentExercise.sets}x${currentExercise.reps} (Set ${currentSet}/${totalSets})`;
        }
    }
}

function nextSet() {
    if (!sessionActive) return;
    
    const currentExercise = sessionExercises[currentExIndex];
    const totalSets = currentExercise.sets;
    
    if (currentSetIndex + 1 < totalSets) {
        // Pindah ke set berikutnya
        currentSetIndex++;
        updateSetInfoOnActiveExercise();
    } else {
        // Pindah ke latihan berikutnya
        if (currentExIndex + 1 < sessionExercises.length) {
            currentExIndex++;
            currentSetIndex = 0;
            highlightCurrentExercise();
            updateSetInfoOnActiveExercise();
        } else {
            // Selesai semua latihan
            finishWorkoutSession('complete');
            return;
        }
    }
}

function finishWorkoutSession(reason) {
    if (sessionInterval) {
        clearInterval(sessionInterval);
        sessionInterval = null;
    }
    
    const elapsedSeconds = (parseInt(localStorage.getItem('workoutTimer')) || 0) * 60 - sessionRemainingSeconds;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    const elapsedSecondsRemain = elapsedSeconds % 60;
    
    let message = '';
    if (reason === 'complete') {
        message = `Congratulations! \nYou completed your workout!\n Time: ${elapsedMinutes} min ${elapsedSecondsRemain} sec`;
    } else if (reason === 'timeout') {
        message = `Time's up!\nYou worked out for ${elapsedMinutes} min ${elapsedSecondsRemain} sec.\nGreat job!`;
    } else {
        message = `Workout finished.\nTime: ${elapsedMinutes} min ${elapsedSecondsRemain} sec`;
    }
    
    alert(message);
    
    // Update streak
    let currentStreak = parseInt(localStorage.getItem('streak')) || 0;
    currentStreak++;
    localStorage.setItem('streak', currentStreak);
    
    let profile = JSON.parse(localStorage.getItem('userProfile')) || { name: 'Guest', streak: 0 };
    profile.streak = currentStreak;
    localStorage.setItem('userProfile', JSON.stringify(profile));
    userProfile = profile;
    
    // Reset session
    resetSession();
    updateUI();
    renderTodayActivity();
}

function resetSession() {
    sessionActive = false;
    sessionExercises = [];
    currentExIndex = 0;
    currentSetIndex = 0;
    sessionRemainingSeconds = 0;
    if (sessionInterval) {
        clearInterval(sessionInterval);
        sessionInterval = null;
    }
    // Kembalikan tombol ke Start Workout
    const startBtn = document.getElementById('startWorkoutBtn');
    if (startBtn && originalStartBtnText) {
        startBtn.innerText = originalStartBtnText;
        startBtn.removeEventListener('click', nextSet);
        startBtn.addEventListener('click', startWorkoutSession);
    }
    // Hapus highlight
    document.querySelectorAll('.exercise-item').forEach(item => {
        item.style.background = '';
        item.style.border = '';
        item.style.transform = '';
        // Kembalikan teks set ke format awal
        const setsSpan = item.querySelector('.exercise-sets-info');
        if (setsSpan) {
            const exIdx = item.dataset.exerciseIndex;
            if (currentPlan && currentPlan.exercises && currentPlan.exercises[exIdx]) {
                const ex = currentPlan.exercises[exIdx];
                setsSpan.innerText = `${ex.sets}x${ex.reps}`;
            }
        }
    });
}

function cancelWorkoutSession() {
    if (confirm('Cancel your workout?')) {
        resetSession();
        updateUI();
        renderTodayActivity();
    }
}

// Fungsi lain (renderDailyChallenge, renderWorkoutList, timer popup, dll) tetap sama seperti sebelumnya
function renderDailyChallenge() {
    const challenges = [
        { title: "Push Day", image: "../asset/push.jpg", description: "Build chest & triceps" },
        { title: "Pull Day", image: "../asset/pull.jpeg", description: "Strengthen back & biceps" },
        { title: "Leg Day", image: "../asset/leg.jpg", description: "Squats, lunges, and more" },
        { title: "Upper Body", image: "../asset/upper.jpg", description: "Complete upper workout" },
        { title: "HIIT", image: "../asset/hiit.webp", description: "High intensity interval" }
    ];

    const container = document.getElementById('dailyChallenge');
    if (!container) return;
    container.innerHTML = `
        <div class="challenge-list">
            ${challenges.map(ch => `
                <div class="challenge-card" style="background-image: url('${ch.image}'); background-size: cover; background-position: center;">
                    <div class="challenge-title">${ch.title}</div>
                    <div class="challenge-desc">${ch.description}</div>
                    <button class="btn challenge-start" data-title="${ch.title}">Start</button>
                </div>
            `).join('')}
        </div>
    `;
    document.querySelectorAll('.challenge-start').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            alert('Starting challenge! (simulasi)');
        });
    });
}

function renderWorkoutList() {
    const demoWorkouts = [
        { title: "OTOT PERUT PEMULA", level: "Otot_Perut", image: "../asset/abs1.jpg", duration: "45 min", exercises: "12 exercises" },
        { title: "OTOT PERUT MENENGAH", level: "Otot_Perut", image: "../asset/abs2.jpg", duration: "45 min", exercises: "12 exercises" },
        { title: "OTOT PERUT LANJUTAN", level: "Otot_Perut", image: "../asset/abs.webp", duration: "45 min", exercises: "12 exercises" },
        { title: "BAHU & PUNGGUNG PEMULA", level: "Otot_Bahu", image: "../asset/back1.png", duration: "50 min", exercises: "14 exercises" },
        { title: "BAHU & PUNGGUNG MENENGAH", level: "Otot_Bahu", image: "../asset/back2.png", duration: "50 min", exercises: "14 exercises" },
        { title: "BAHU & PUNGGUNG LANJUTAN", level: "Otot_Bahu", image: "../asset/back.webp", duration: "50 min", exercises: "14 exercises" },
        { title: "OTOT LENGAN PEMULA", level: "Otot_Lengan", image: "../asset/arm1.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT LENGAN MENENGAH", level: "Otot_Lengan", image: "../asset/arm2.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT LENGAN LANJURAN", level: "Otot_Lengan", image: "../asset/arm3.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT DADA PEMULA", level: "Otot_Dada", image: "../asset/chest1.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT DADA MENENGAH", level: "Otot_Dada", image: "../asset/chest2.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT DADA LANJUTAN", level: "Otot_Dada", image: "../asset/chest3.png", duration: "65 min", exercises: "18 exercises" },
        { title: "OTOT KAKI PEMULA", level: "Otot_Kaki", image: "../asset/leg1.png", duration: "78 min", exercises: "28 exercises" },
        { title: "OTOT KAKI MENENGAH", level: "Otot_Kaki", image: "../asset/leg3.png", duration: "78 min", exercises: "28 exercises" },
        { title: "OTOT KAKI LANJUTAN", level: "Otot_Kaki", image: "../asset/leg2.png", duration: "78 min", exercises: "28 exercises" }
    ];
    
    const filtered = demoWorkouts.filter(w => w.level === selectedLevel);
    const container = document.getElementById('workoutList');
    if (filtered.length === 0) {
        container.innerHTML = `<div class="workout-card-large" style="justify-content:center; text-align:center; padding:40px;">No workouts available for this category.</div>`;
        return;
    }
    container.innerHTML = filtered.map(w => `
        <div class="workout-card-large">
            <div class="workout-card-image" style="background-image: url('${w.image}');"></div>
            <div class="workout-card-content">
                <h3 class="workout-card-title">${w.title}</h3>
                <div class="workout-card-stats">
                    <span>${w.duration}</span>
                    <span>${w.exercises}</span>
                </div>
                <button class="btn workout-start-btn">Start Workout</button>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.workout-start-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            let timer = localStorage.getItem('workoutTimer');
            if (timer) {
                alert('Start workout simulation');
            } else {
                alert('Please set timer first');
            }
        });
    });
}

// Timer popup
function showTimerPopup() {
    const overlay = document.createElement('div');
    overlay.className = 'timer-overlay';
    
    let currentMinutes = parseInt(localStorage.getItem('workoutTimer')) || 10;
    let hours = Math.floor(currentMinutes / 60);
    let minutes = currentMinutes % 60;
    
    overlay.innerHTML = `
        <div class="timer-modal">
            <div class="timer-modal-header">
                <h3>Set Workout Timer</h3>
                <button class="timer-modal-close">&times;</button>
            </div>
            <div class="timer-modal-body">
                <div class="timer-picker">
                    <div class="timer-picker-item">
                        <label>Hours</label>
                        <input type="number" id="timerHours" min="0" max="23" value="${hours}" step="1">
                        <span class="timer-unit">hr</span>
                    </div>
                    <div class="timer-picker-separator">:</div>
                    <div class="timer-picker-item">
                        <label>Minutes</label>
                        <input type="number" id="timerMinutes" min="0" max="59" value="${minutes}" step="1">
                        <span class="timer-unit">min</span>
                    </div>
                </div>
                <div class="timer-presets">
                    <button class="preset-btn" data-minutes="5">5 min</button>
                    <button class="preset-btn" data-minutes="10">10 min</button>
                    <button class="preset-btn" data-minutes="15">15 min</button>
                    <button class="preset-btn" data-minutes="20">20 min</button>
                    <button class="preset-btn" data-minutes="30">30 min</button>
                    <button class="preset-btn" data-minutes="45">45 min</button>
                    <button class="preset-btn" data-minutes="60">60 min</button>
                </div>
            </div>
            <div class="timer-modal-footer">
                <button class="btn-cancel" id="timerCancelBtn">Cancel</button>
                <button class="btn-save" id="timerSaveBtn">Set Timer</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    const closeBtn = overlay.querySelector('.timer-modal-close');
    const cancelBtn = overlay.querySelector('#timerCancelBtn');
    const saveBtn = overlay.querySelector('#timerSaveBtn');
    const hoursInput = overlay.querySelector('#timerHours');
    const minutesInput = overlay.querySelector('#timerMinutes');
    const presetBtns = overlay.querySelectorAll('.preset-btn');
    
    const closeModal = () => overlay.remove();
    
    closeBtn.onclick = closeModal;
    cancelBtn.onclick = closeModal;
    
    presetBtns.forEach(btn => {
        btn.onclick = () => {
            const totalMinutes = parseInt(btn.dataset.minutes);
            hoursInput.value = Math.floor(totalMinutes / 60);
            minutesInput.value = totalMinutes % 60;
        };
    });
    
    hoursInput.addEventListener('change', () => {
        let val = parseInt(hoursInput.value);
        if (isNaN(val)) val = 0;
        if (val < 0) hoursInput.value = 0;
        if (val > 23) hoursInput.value = 23;
    });
    
    minutesInput.addEventListener('change', () => {
        let val = parseInt(minutesInput.value);
        if (isNaN(val)) val = 0;
        if (val < 0) minutesInput.value = 0;
        if (val > 59) minutesInput.value = 59;
    });
    
    saveBtn.onclick = () => {
        let hours = parseInt(hoursInput.value) || 0;
        let minutes = parseInt(minutesInput.value) || 0;
        let totalMinutes = (hours * 60) + minutes;
        
        if (totalMinutes === 0 && hours === 0 && minutes === 0) {
            closeModal();
            return;
        }
        
        localStorage.setItem('workoutTimer', totalMinutes);
        updateTimerUI(totalMinutes);
        closeModal();
    };
    
    setTimeout(() => overlay.classList.add('active'), 10);
}

function updateTimerUI(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const timerDisplay = document.getElementById('timerDisplay');
    const resetBtn = document.getElementById('resetTimerBtn');
    
    if (timerDisplay) {
        if (totalMinutes > 0) {
            timerDisplay.innerText = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            timerDisplay.classList.add('has-value');
        } else {
            timerDisplay.innerText = '00:00';
            timerDisplay.classList.remove('has-value');
        }
    }
    
    if (resetBtn) {
        resetBtn.style.display = totalMinutes > 0 ? 'flex' : 'none';
    }
}

// Calendar dates
function generateCalendarDates() {
    const container = document.getElementById('calendarDates');
    if (!container) return;
    
    const today = new Date();
    const dates = [];
    for (let i = -7; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dates.push(date);
    }
    const daysName = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    container.innerHTML = dates.map(date => {
        const isToday = date.toDateString() === today.toDateString();
        const dayName = daysName[date.getDay()];
        const dateNum = date.getDate();
        return `
            <div class="date-item ${isToday ? 'active' : ''}" data-date="${date.toISOString()}">
                <span class="date-item-day">${dayName}</span>
                <span class="date-item-number">${dateNum}</span>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.date-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.date-item').forEach(d => d.classList.remove('active'));
            item.classList.add('active');
            const selectedDate = new Date(item.dataset.date);
            loadWorkoutForSelectedDate(selectedDate);
        });
    });
}

async function loadWorkoutForSelectedDate(selectedDate) {
    const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
    let workoutPlans = JSON.parse(localStorage.getItem('workoutPlans')) || [];
    const plan = workoutPlans.find(p => p.day === dayName);
    const container = document.getElementById('todayActivity');
    if (plan && plan.exercises && plan.exercises.length > 0) {
        currentPlan = plan;
        let exercisesHtml = plan.exercises.map((ex, idx) => `
            <div class="exercise-item" data-exercise-index="${idx}" data-sets="${ex.sets}" data-reps="${ex.reps}">
                <span class="exercise-name">${ex.name}</span>
                <span class="exercise-sets-info">${ex.sets}x${ex.reps}</span>
            </div>
        `).join('');
        container.innerHTML = `
            <h3 class="section-title">Today's Activity - ${dayName}</h3>
            <div><strong>${plan.sectionName || 'Workout'}</strong></div>
            <div class="exercise-list" id="exerciseList">
                ${exercisesHtml}
            </div>
            <button class="btn" id="startWorkoutBtn" style="margin-top:12px;">Start Workout</button>
        `;
        const startBtn = document.getElementById('startWorkoutBtn');
        if (startBtn) {
            startBtn.removeEventListener('click', startWorkoutSession);
            startBtn.addEventListener('click', startWorkoutSession);
        }
    } else {
        container.innerHTML = `<h3 class="section-title">Today's Activity - ${dayName}</h3><p>No workout planned for ${dayName}. Create one in Workout tab.</p>`;
    }
}

function renderTimerCard() {
    const timerContainer = document.querySelector('.timer-card');
    if (timerContainer && !timerContainer.querySelector('#resetTimerBtn')) {
        const buttonWrapper = timerContainer.querySelector('.timer-button-wrapper');
        if (buttonWrapper && !document.getElementById('resetTimerBtn')) {
            const resetBtn = document.createElement('button');
            resetBtn.id = 'resetTimerBtn';
            resetBtn.className = 'timer-btn-sport';
            resetBtn.innerHTML = '<span class="timer-icon">⟳</span> RESET';
            resetBtn.style.display = 'none';
            buttonWrapper.appendChild(resetBtn);
            resetBtn.addEventListener('click', () => {
                localStorage.removeItem('workoutTimer');
                updateTimerUI(0);
                if (sessionActive) cancelWorkoutSession();
            });
        }
    }
}

function updateDateCircle() {
    const now = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const dayName = days[now.getDay()];
    const dateNumber = now.getDate();
    const dateDayElement = document.getElementById('dateDay');
    const dateNumberElement = document.getElementById('dateNumber');
    if (dateDayElement) dateDayElement.innerText = dayName;
    if (dateNumberElement) dateNumberElement.innerText = dateNumber;
}

function loadSavedTimer() {
    let totalMinutes = parseInt(localStorage.getItem('workoutTimer')) || 0;
    updateTimerUI(totalMinutes);
}

document.getElementById('setTimerBtn')?.addEventListener('click', showTimerPopup);
document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        selectedLevel = chip.dataset.level;
        renderWorkoutList();
    });
});

updateUI();
updateDateCircle();
generateCalendarDates();
renderTodayActivity();
renderDailyChallenge();
renderWorkoutList();
renderTimerCard();
loadSavedTimer();