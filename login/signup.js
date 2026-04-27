document.getElementById('signUpBtn').addEventListener('click', function() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const genderElem = document.querySelector('input[name="gender"]:checked');
    if (name && email && password && genderElem) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userName', name);
        localStorage.setItem('user_email', email);
        let userProfile = {
            name: name,
            gender: genderElem.value,
            weight: '70 kg',
            height: '170 cm',
            streak: 0
        };
        localStorage.setItem('userProfile', JSON.stringify(userProfile));
        window.location.href = '../home/home.html';
    } else {
        alert('Isi semua data termasuk gender');
    }
});