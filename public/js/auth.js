document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotPasswordLink = document.getElementById('forgot-password');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', handleForgotPassword);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        email: formData.get('email'),
        password: formData.get('password')
    };

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            window.location.href = '/dashboard.html'; // ¡CORREGIDO!
        } else {
            alert(result.message || 'Error en el login');
        }
    } catch (error) {
        alert('Error de conexión: ' + error.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        acceptTerms: formData.get('acceptTerms') === 'on'
    };

    if (formData.get('password') !== formData.get('confirm-password')) {
        alert('Las contraseñas no coinciden');
        return;
    }

    if (!data.acceptTerms) {
        alert('Debes aceptar los términos y condiciones');
        return;
    }

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            alert('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
            window.location.href = '/login.html';
        } else {
            alert(result.message || 'Error en el registro');
        }
    } catch (error) {
        alert('Error de conexión: ' + error.message);
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    const email = prompt('Por favor ingresa tu email para recuperar tu contraseña:');
    
    if (email) {
        try {
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: email })
            });

            const result = await response.json();
            alert(result.message);
        } catch (error) {
            alert('Error de conexión');
        }
    }
}