// ============================================
// Auth Page Logic
// Handles Login and Register form submissions
// Supports role-based login and registration
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();

    // If user is already logged in, redirect based on role
    if (isLoggedIn()) {
        redirectByRole();
        return;
    }

    // --- Login Form ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // Get the role from a hidden field or data attribute
        const roleInput = document.getElementById('loginRole');

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const role = roleInput ? roleInput.value : 'buyer';

            if (!email || !password) {
                showToast('Please fill in all fields.', 'error');
                return;
            }

            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner" style="width:20px;height:20px;border-width:2px;margin:0"></span> Signing in...';

            const result = await apiPost('/auth/login', { email, password, role });

            if (result && result.success) {
                saveAuth(result.token, result.user);
                showToast(`Welcome back, ${result.user.name}!`, 'success');
                setTimeout(() => redirectByRole(), 800);
            } else {
                showToast(result?.message || 'Login failed.', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Sign In';
            }
        });
    }

    // --- Register Form ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const roleSelect = document.getElementById('roleSelect');
            const role = roleSelect ? roleSelect.value : 'buyer';

            if (!name || !email || !password || !confirmPassword) {
                showToast('Please fill in all fields.', 'error');
                return;
            }
            if (password !== confirmPassword) {
                showToast('Passwords do not match.', 'error');
                return;
            }
            if (password.length < 6) {
                showToast('Password must be at least 6 characters.', 'error');
                return;
            }

            const submitBtn = registerForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner" style="width:20px;height:20px;border-width:2px;margin:0"></span> Creating account...';

            const result = await apiPost('/auth/register', { name, email, password, role });

            if (result && result.success) {
                saveAuth(result.token, result.user);
                showToast('Account created!', 'success');
                setTimeout(() => redirectByRole(), 800);
            } else {
                showToast(result?.message || 'Registration failed.', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Create Account';
            }
        });
    }
});

/**
 * Redirect user to appropriate page based on their role
 */
function redirectByRole() {
    const role = getUserRole();
    switch (role) {
        case 'admin': window.location.href = 'admin.html'; break;
        case 'seller': window.location.href = 'my-books.html'; break;
        case 'buyer': window.location.href = 'books.html'; break;
        default: window.location.href = 'index.html';
    }
}
