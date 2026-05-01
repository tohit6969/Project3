document.addEventListener('DOMContentLoaded', () => {
    // Utility function to show error message
    const showError = (form, message) => {
        const errorDiv = form.querySelector('#errorMessage');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        setTimeout(() => { errorDiv.style.display = 'none'; }, 5000);
    };

    // Dark Mode Toggle
    const applyDarkMode = (isDarkMode) => {
        if (isDarkMode === 'enable') {
            document.body.classList.add('bg-dark', 'text-light');
            document.querySelectorAll('.card').forEach(card => card.classList.add('bg-secondary', 'text-light'));
            document.querySelectorAll('.btn-primary').forEach(btn => btn.classList.add('btn-dark'));
        } else {
            document.body.classList.remove('bg-dark', 'text-light');
            document.querySelectorAll('.card').forEach(card => card.classList.remove('bg-secondary', 'text-light'));
            document.querySelectorAll('.btn-primary').forEach(btn => btn.classList.remove('btn-dark'));
        }
    };

    // Fetch user settings for dark mode
    fetch('/api/auth/profile')
        .then(response => response.json())
        .then(user => applyDarkMode(user.darkMode))
        .catch(() => applyDarkMode('disable'));

    // Pagination Utility
    const renderPagination = (pagination, container, baseUrl) => {
        container.innerHTML = `
            <ul class="pagination">
                <li class="page-item ${pagination.page === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="${baseUrl}&page=${pagination.page - 1}" aria-label="Previous">
                        <span aria-hidden="true">«</span>
                    </a>
                </li>
                ${Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => `
                    <li class="page-item ${pagination.page === page ? 'active' : ''}">
                        <a class="page-link" href="${baseUrl}&page=${page}">${page}</a>
                    </li>
                `).join('')}
                <li class="page-item ${pagination.page === pagination.pages ? 'disabled' : ''}">
                    <a class="page-link" href="${baseUrl}&page=${pagination.page + 1}" aria-label="Next">
                        <span aria-hidden="true">»</span>
                    </a>
                </li>
            </ul>
        `;
    };

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    body: new URLSearchParams(formData)
                });
                const result = await response.json();
                if (response.ok) {
                    window.location.href = '/';
                } else {
                    showError(loginForm, result.message || 'Login failed.');
                }
            } catch (error) {
                showError(loginForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Signup Form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = signupForm.querySelector('#password').value;
            const confirmPassword = signupForm.querySelector('#confirm-password').value;
            if (password !== confirmPassword) {
                showError(signupForm, 'Passwords do not match.');
                return;
            }
            const formData = new FormData(signupForm);
            try {
                const response = await fetch('/api/auth/signup', {
                    method: 'POST',
                    body: new URLSearchParams(formData)
                });
                const result = await response.json();
                if (response.ok) {
                    window.location.href = '/login';
                } else {
                    showError(signupForm, result.message || 'Signup failed.');
                }
            } catch (error) {
                showError(signupForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    body: new URLSearchParams(formData)
                });
                const result = await response.json();
                if (response.ok) {
                    alert('Message sent successfully!');
                    contactForm.reset();
                } else {
                    showError(contactForm, result.message || 'Error sending message.');
                }
            } catch (error) {
                showError(contactForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Report Form
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(reportForm);
            try {
                const response = await fetch('/api/items/report', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (response.ok) {
                    alert('Item reported successfully!');
                    reportForm.reset();
                } else {
                    showError(reportForm, result.message || 'Error reporting item.');
                }
            } catch (error) {
                showError(reportForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Edit Item Form
    const editItemForm = document.getElementById('editItemForm');
    if (editItemForm) {
        editItemForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(editItemForm);
            try {
                const response = await fetch(editItemForm.action, {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (response.ok) {
                    alert('Item updated successfully!');
                    window.location.href = `/items/${result.item._id}`;
                } else {
                    showError(editItemForm, result.message || 'Error updating item.');
                }
            } catch (error) {
                showError(editItemForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Search Form
    const searchForm = document.getElementById('searchForm');
    const searchResults = document.getElementById('searchResults');
    const paginationNav = document.getElementById('pagination');
    if (searchForm && searchResults && paginationNav) {
        searchForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(searchForm);
            const params = new URLSearchParams(formData).toString();
            try {
                const response = await fetch(`/api/items/search?${params}&page=1&limit=10`);
                const result = await response.json();
                if (response.ok) {
                    searchResults.innerHTML = result.items.map(item => `
                        <div class="col-md-4">
                            <div class="card feature-box p-3 shadow-sm">
                                <div class="card-body">
                                    <h5 class="card-title text-primary">${item.title}</h5>
                                    <p class="card-text">${item.description}</p>
                                    <p class="text-muted"><small>${item.type.charAt(0).toUpperCase() + item.type.slice(1)} - ${item.location}</small></p>
                                    <a href="/items/${item._id}" class="btn btn-outline-primary">View Details</a>
                                </div>
                            </div>
                        </div>
                    `).join('');
                    renderPagination(result.pagination, paginationNav, `/api/items/search?${params}`);
                } else {
                    searchResults.innerHTML = '<p class="text-center text-muted">No items found.</p>';
                    paginationNav.innerHTML = '';
                }
            } catch (error) {
                searchResults.innerHTML = '<p class="text-center text-danger">An error occurred. Please try again.</p>';
                paginationNav.innerHTML = '';
            }
        });
    }

    // My Reports
    const myReports = document.getElementById('myReports');
    if (myReports) {
        const paginationNav = document.getElementById('pagination');
        const fetchReports = async (page = 1) => {
            try {
                const response = await fetch(`/api/auth/my-reports?page=${page}&limit=10`);
                const result = await response.json();
                if (response.ok && result.items.length) {
                    myReports.innerHTML = result.items.map(item => `
                        <div class="col-md-4">
                            <div class="card feature-box p-3 shadow-sm">
                                <div class="card-body">
                                    <h5 class="card-title text-primary">${item.title}</h5>
                                    <p class="card-text">${item.description}</p>
                                    <p class="text-muted"><small>${item.type.charAt(0).toUpperCase() + item.type.slice(1)} - ${item.location}</small></p>
                                    <a href="/items/${item._id}" class="btn btn-outline-primary">View Details</a>
                                </div>
                            </div>
                        </div>
                    `).join('');
                    renderPagination(result.pagination, paginationNav, `/api/auth/my-reports`);
                } else {
                    myReports.innerHTML = '<p class="text-center text-muted">No items reported yet.</p>';
                    paginationNav.innerHTML = '';
                }
            } catch (error) {
                myReports.innerHTML = '<p class="text-center text-danger">An error occurred. Please try again.</p>';
                paginationNav.innerHTML = '';
            }
        };
        fetchReports();
    }

    // Settings Form
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
        settingsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(settingsForm);
            try {
                const response = await fetch('/api/auth/settings', {
                    method: 'POST',
                    body: new URLSearchParams(formData)
                });
                const result = await response.json();
                if (response.ok) {
                    alert('Settings saved successfully!');
                    applyDarkMode(result.user.darkMode);
                } else {
                    showError(settingsForm, result.message || 'Error saving settings.');
                }
            } catch (error) {
                showError(settingsForm, 'An error occurred. Please try again.');
            }
        });
    }

    // Profile Image Upload
    const profileImageForm = document.getElementById('profileImageForm');
    if (profileImageForm) {
        profileImageForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(profileImageForm);
            try {
                const response = await fetch('/api/auth/profile-image', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (response.ok) {
                    document.querySelector('.profile-image').src = result.profileImage;
                    alert('Profile image updated successfully!');
                } else {
                    showError(profileImageForm, result.message || 'Error uploading image.');
                }
            } catch (error) {
                showError(profileImageForm, 'An error occurred. Please try again.');
            }
        });
    }
});