// Data profil default
let userProfile = {
    name: "John Graham",
    gender: "Male",
    weight: "78 kg",
    height: "175 cm",
    fitnessLevel: "Beginner",
    mainGoal: "Build Muscle",
    workoutDays: "3 Days / Week",
    streak: 7,
    avatar: "../asset/default-avatar.png"
};

// Load dari localStorage
function loadProfile() {
    const saved = localStorage.getItem('userProfile');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (isLoggedIn && saved) {
        try {
            const parsed = JSON.parse(saved);
            userProfile = { ...userProfile, ...parsed };
        } catch(e) {}
    }
    
    // Update UI
    document.getElementById('profileName').innerText = userProfile.name;
    document.getElementById('streakValue').innerText = userProfile.streak;
    document.getElementById('genderValue').innerText = userProfile.gender;
    document.getElementById('weightValue').innerText = userProfile.weight;
    document.getElementById('heightValue').innerText = userProfile.height;
    document.getElementById('fitnessValue').innerText = userProfile.fitnessLevel;
    document.getElementById('goalValue').innerText = userProfile.mainGoal;
    document.getElementById('workoutDaysValue').innerText = userProfile.workoutDays;
    
    // Update rank berdasarkan streak
    let rank = "Bronze";
    if (userProfile.streak >= 30) rank = "Gold";
    else if (userProfile.streak >= 14) rank = "Silver";
    document.getElementById('rankValue').innerText = rank;
    
    // Update avatar
    const avatarImg = document.getElementById('profileImage');
    if (avatarImg && userProfile.avatar) {
        avatarImg.src = userProfile.avatar;
    }
}

// Simpan ke localStorage
function saveProfile() {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    localStorage.setItem('userName', userProfile.name);
    loadProfile();
    updateGreeting();
}

// Update user greeting
function updateGreeting() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userName = localStorage.getItem('userName') || userProfile.name;
    const greetingSpan = document.getElementById('userGreeting');
    if (greetingSpan) {
        greetingSpan.innerText = isLoggedIn ? userName : 'Guest';
    }
}

// Edit modal untuk berbagai field
function showEditModal(field, currentValue, options = null) {
    const modal = document.getElementById('editModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalContent = document.getElementById('modalContent');
    
    modalTitle.innerText = `Edit ${field}`;
    
    if (options && Array.isArray(options)) {
        // Select dropdown untuk pilihan
        modalContent.innerHTML = `
            <select id="editInput" class="edit-select">
                ${options.map(opt => `<option value="${opt}" ${currentValue === opt ? 'selected' : ''}>${opt}</option>`).join('')}
            </select>
        `;
    } else {
        // Text input
        modalContent.innerHTML = `
            <input type="text" id="editInput" value="${currentValue}" placeholder="Enter ${field}">
        `;
    }
    
    modal.classList.add('active');
    
    // Simpan data sementara
    modal.dataset.field = field;
    modal.dataset.currentValue = currentValue;
}

// Close modal
function closeModal() {
    const modal = document.getElementById('editModal');
    modal.classList.remove('active');
}

// Save from modal
function saveModal() {
    const modal = document.getElementById('editModal');
    const field = modal.dataset.field;
    const input = document.getElementById('editInput');
    let newValue = input.value;
    
    if (!newValue) return;
    
    // Update sesuai field
    switch(field) {
        case 'Gender':
            userProfile.gender = newValue;
            break;
        case 'Weight':
            userProfile.weight = newValue;
            break;
        case 'Height':
            userProfile.height = newValue;
            break;
        case 'Fitness Level':
            userProfile.fitnessLevel = newValue;
            break;
        case 'Main Goal':
            userProfile.mainGoal = newValue;
            break;
        case 'Workout Days':
            userProfile.workoutDays = newValue;
            break;
        default:
            break;
    }
    
    saveProfile();
    closeModal();
}

// Event listeners untuk detail cards
document.querySelectorAll('.detail-card').forEach(card => {
    card.addEventListener('click', () => {
        const field = card.dataset.field;
        let currentValue = '';
        let options = null;
        
        switch(field) {
            case 'gender':
                currentValue = userProfile.gender;
                options = ['Male', 'Female', 'Other'];
                showEditModal('Gender', currentValue, options);
                break;
            case 'weight':
                currentValue = userProfile.weight;
                showEditModal('Weight', currentValue);
                break;
            case 'height':
                currentValue = userProfile.height;
                showEditModal('Height', currentValue);
                break;
            case 'fitnessLevel':
                currentValue = userProfile.fitnessLevel;
                options = ['Beginner', 'Intermediate', 'Advanced'];
                showEditModal('Fitness Level', currentValue, options);
                break;
            case 'mainGoal':
                currentValue = userProfile.mainGoal;
                options = ['Build Muscle', 'Lose Fat', 'Increase Endurance', 'Improve Flexibility'];
                showEditModal('Main Goal', currentValue, options);
                break;
            case 'workoutDays':
                currentValue = userProfile.workoutDays;
                options = ['1 Day / Week', '2 Days / Week', '3 Days / Week', '4 Days / Week', '5 Days / Week', '6 Days / Week', '7 Days / Week'];
                showEditModal('Workout Days', currentValue, options);
                break;
        }
    });
});

// Edit name
document.getElementById('editNameBtn')?.addEventListener('click', () => {
    const modal = document.getElementById('editModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalContent = document.getElementById('modalContent');
    
    modalTitle.innerText = 'Edit Name';
    modalContent.innerHTML = `<input type="text" id="editInput" value="${userProfile.name}" placeholder="Enter name">`;
    modal.classList.add('active');
    modal.dataset.field = 'name';
});

// Edit avatar
document.getElementById('editAvatarBtn')?.addEventListener('click', () => {
    // Simulasi upload gambar
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                userProfile.avatar = event.target.result;
                saveProfile();
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userName');
    localStorage.removeItem('user_email');
    window.location.href = '../login/login.html';
});

// Modal event listeners
document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
document.getElementById('cancelModalBtn')?.addEventListener('click', closeModal);
document.getElementById('saveModalBtn')?.addEventListener('click', () => {
    const modal = document.getElementById('editModal');
    const field = modal.dataset.field;
    
    if (field === 'name') {
        const input = document.getElementById('editInput');
        if (input.value) {
            userProfile.name = input.value;
            saveProfile();
            closeModal();
        }
    } else {
        saveModal();
    }
});

// Close modal on outside click
document.getElementById('editModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'editModal') closeModal();
});

// Initialize
loadProfile();
updateGreeting();