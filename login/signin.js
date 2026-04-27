document.getElementById('signInBtn').addEventListener('click', function() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    if (email && password) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userName', email.split('@')[0]);
        localStorage.setItem('user_email', email);
        window.location.href = '../home/home.html';
    } else {
        alert('Harap isi email dan password');
    }
});