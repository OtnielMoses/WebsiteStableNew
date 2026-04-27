document.getElementById('continuePassword').onclick = () => window.location.href = 'signin.html';
document.getElementById('googleBtn').onclick = () => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userName', 'GoogleUser');
    window.location.href = '../home/home.html';
};
document.getElementById('appleBtn').onclick = () => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userName', 'AppleUser');
    window.location.href = '../home/home.html';
};