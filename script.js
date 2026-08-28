const STORAGE_KEYS = {
  users: 'nexuscyberspot_users',
  activities: 'nexuscyberspot_activities',
  files: 'nexuscyberspot_files',
  currentUser: 'nexuscyberspot_current_user',
  adminSession: 'nexuscyberspot_admin_session',
};

const defaultAdmin = {
  fullName: 'Admin',
  email: 'admin@nexuscyberspot.co.ke',
  password: 'admin123',
  role: 'admin',
};

const defaultActivities = [
  'Website opened successfully.',
  'Admin access ready for secure monitoring.',
  'Google Drive export package is available.',
];

const defaultFiles = [
  {
    id: 1,
    name: 'receipt_template.pdf',
    size: '310 KB',
    uploadedAt: new Date().toISOString(),
  },
];

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureInitialData() {
  const users = safeParse(STORAGE_KEYS.users, []);
  const activities = safeParse(STORAGE_KEYS.activities, defaultActivities);
  const files = safeParse(STORAGE_KEYS.files, defaultFiles);

  if (!users.some((user) => user.email === defaultAdmin.email)) {
    users.push(defaultAdmin);
    saveJson(STORAGE_KEYS.users, users);
  }

  if (!activities.length) {
    saveJson(STORAGE_KEYS.activities, defaultActivities);
  }

  if (!files.length) {
    saveJson(STORAGE_KEYS.files, defaultFiles);
  }
}

function logActivity(message) {
  const activityFeed = safeParse(STORAGE_KEYS.activities, []);
  activityFeed.unshift(`${new Date().toLocaleString()} - ${message}`);
  saveJson(STORAGE_KEYS.activities, activityFeed);
  renderActivities();
}

function renderActivities() {
  const activityList = document.getElementById('activityList');
  const items = safeParse(STORAGE_KEYS.activities, []);

  if (!activityList) return;

  activityList.innerHTML = items
    .slice(0, 12)
    .map(
      (item) => `
        <li class="activity-item">
          <div>
            <strong>System activity</strong>
            <small>${item}</small>
          </div>
        </li>
      `
    )
    .join('');
}

function renderFiles() {
  const wrapper = document.getElementById('uploadedFilesList');
  const files = safeParse(STORAGE_KEYS.files, []);

  if (!wrapper) return;

  wrapper.innerHTML = files.length
    ? files
        .map(
          (file) => `
            <div class="file-item">
              <div>
                <strong>${file.name}</strong>
                <small>${file.size} · ${new Date(file.uploadedAt).toLocaleString()}</small>
              </div>
              <button class="download-button" data-file-name="${file.name}" type="button">Download</button>
            </div>
          `
        )
        .join('')
    : '<p class="empty-state">No files uploaded yet.</p>';

  wrapper.querySelectorAll('.download-button').forEach((button) => {
    button.addEventListener('click', () => {
      const fileName = button.dataset.fileName;
      const selected = safeParse(STORAGE_KEYS.files, []).find((file) => file.name === fileName);
      if (!selected || !selected.dataUrl) return;

      const link = document.createElement('a');
      link.href = selected.dataUrl;
      link.download = selected.name;
      link.click();
      logActivity(`Downloaded receipt: ${selected.name}`);
    });
  });
}

function getCurrentUser() {
  return safeParse(STORAGE_KEYS.currentUser, null);
}

function setCurrentUser(user) {
  saveJson(STORAGE_KEYS.currentUser, user);
  const status = document.getElementById('sessionStatus');
  if (status) {
    status.textContent = user ? `${user.fullName} (${user.email})` : 'Not signed in';
  }
}

function updateSessionStatus() {
  const currentUser = getCurrentUser();
  const status = document.getElementById('sessionStatus');
  if (status) {
    status.textContent = currentUser ? `${currentUser.fullName} (${currentUser.email})` : 'Not signed in';
  }
}

function isAdminLoggedIn() {
  return safeParse(STORAGE_KEYS.adminSession, false) === true;
}

function setAdminLoggedIn(value) {
  saveJson(STORAGE_KEYS.adminSession, value);
  const dashboard = document.getElementById('adminDashboard');
  if (dashboard) {
    dashboard.classList.toggle('hidden', !value);
  }
}

function showTab(tabName) {
  const tabs = document.querySelectorAll('.tab-button');
  const forms = document.querySelectorAll('.auth-form');

  tabs.forEach((button) => {
    const active = button.dataset.tab === tabName;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });

  forms.forEach((form) => {
    form.classList.toggle('active-form', form.id === `${tabName}Form`);
  });
}

function registerAccount(event) {
  event.preventDefault();
  const fullName = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value;

  if (!fullName || !email || !password) {
    alert('Please complete all fields to create an account.');
    return;
  }

  const users = safeParse(STORAGE_KEYS.users, []);
  const existing = users.find((user) => user.email.toLowerCase() === email.toLowerCase());

  if (existing) {
    alert('An account with this email already exists. Please log in instead.');
    return;
  }

  const newUser = { fullName, email, password, role: 'user' };
  users.push(newUser);
  saveJson(STORAGE_KEYS.users, users);
  setCurrentUser(newUser);
  logActivity(`New account created: ${email}`);
  event.target.reset();
  showTab('login');
  alert('Account created successfully.');
}

function loginAccount(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    alert('Email and password are required.');
    return;
  }

  const users = safeParse(STORAGE_KEYS.users, []);
  const matchedUser = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
  );

  if (!matchedUser) {
    alert('Invalid email or password.');
    return;
  }

  setCurrentUser(matchedUser);
  logActivity(`User logged in: ${email}`);
  event.target.reset();
  alert(`Welcome back, ${matchedUser.fullName}!`);
}

function resetPassword(event) {
  event.preventDefault();
  const email = document.getElementById('resetEmail').value.trim();
  const newPassword = document.getElementById('resetPassword').value;

  const users = safeParse(STORAGE_KEYS.users, []);
  const userIndex = users.findIndex((user) => user.email.toLowerCase() === email.toLowerCase());

  if (userIndex === -1) {
    alert('No account matching this email was found.');
    return;
  }

  users[userIndex].password = newPassword;
  saveJson(STORAGE_KEYS.users, users);
  logActivity(`Password reset for: ${email}`);
  event.target.reset();
  showTab('login');
  alert('Password updated successfully.');
}

function deleteAccount(event) {
  event.preventDefault();
  const email = document.getElementById('deleteEmail').value.trim();
  const password = document.getElementById('deletePassword').value;

  const users = safeParse(STORAGE_KEYS.users, []);
  const index = users.findIndex(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
  );

  if (index === -1) {
    alert('Account not found or password is incorrect.');
    return;
  }

  users.splice(index, 1);
  saveJson(STORAGE_KEYS.users, users);
  setCurrentUser(null);
  logActivity(`Account deleted: ${email}`);
  event.target.reset();
  showTab('login');
  alert('Account deleted successfully.');
}

function adminLogin(event) {
  event.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  if (email.toLowerCase() === defaultAdmin.email && password === defaultAdmin.password) {
    setAdminLoggedIn(true);
    logActivity(`Admin logged in: ${email}`);
    event.target.reset();
    alert('Admin session started.');
    return;
  }

  alert('Admin credentials are invalid.');
}

function handleFileUpload(event) {
  const uploadedFiles = Array.from(event.target.files || []);
  if (!uploadedFiles.length) return;

  const files = safeParse(STORAGE_KEYS.files, []);

  uploadedFiles.forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      files.unshift({
        id: Date.now() + Math.random(),
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        uploadedAt: new Date().toISOString(),
        dataUrl: reader.result,
      });

      saveJson(STORAGE_KEYS.files, files);
      renderFiles();
      logActivity(`File uploaded by admin: ${file.name}`);
    };
    reader.readAsDataURL(file);
  });

  event.target.value = '';
}

function exportDrivePackage() {
  const payload = {
    exportedAt: new Date().toISOString(),
    users: safeParse(STORAGE_KEYS.users, []),
    activities: safeParse(STORAGE_KEYS.activities, []),
    files: safeParse(STORAGE_KEYS.files, []),
    contact: {
      email: 'jobotwane094@gmail.com',
      phone: '+254100507151',
      name: 'NEXUS CYBER SPOT AI HUB',
    },
    payment: {
      tillNumber: '3512424',
      storeNumber: '4744759',
      accountName: 'JOB OTWANE ETYANG',
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nexuscyberspot-drive-package.json';
  link.click();
  URL.revokeObjectURL(url);

  logActivity('Exported Google Drive-ready data package.');
  alert('Google Drive-ready export downloaded successfully.');
}

function bindNavigationButtons() {
  document.querySelectorAll('[data-show]').forEach((button) => {
    button.addEventListener('click', () => {
      const section = document.getElementById(button.dataset.show);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function bindAuthTabs() {
  document.querySelectorAll('.tab-button').forEach((button) => {
    button.addEventListener('click', () => showTab(button.dataset.tab));
  });
}

function bindVirtualAssistant() {
  const toggle = document.getElementById('assistantToggle');
  const panel = document.getElementById('assistantPanel');
  const close = document.getElementById('assistantClose');
  const form = document.getElementById('assistantForm');
  const messages = document.getElementById('assistantMessages');
  const input = document.getElementById('assistantInput');

  const addMessage = (text, type = 'assistant') => {
    const item = document.createElement('div');
    item.className = `message ${type}-message`;
    item.textContent = text;
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  };

  const generateReply = (message) => {
    const text = message.toLowerCase();

    if (text.includes('pricing') || text.includes('price')) return 'Our services start from KES 10 for slides and go up to business support packages, with payment details available on the website.';
    if (text.includes('account') || text.includes('login')) return 'Use the Account section to create a new account, log in, reset a password, or delete an account.';
    if (text.includes('admin')) return 'Admin login uses the secure admin account and lets you upload files, download receipts, and review activity logs.';
    if (text.includes('google') || text.includes('drive')) return 'A Google Drive-ready JSON export is available from the admin dashboard for backup and future syncing.';
    if (text.includes('contact')) return 'Contact details: jobotwane094@gmail.com and +254100507151.';
    return 'I can help with pricing, account access, payment details, admin support, or contact information.';
  };

  toggle.addEventListener('click', () => {
    panel.classList.toggle('hidden');
  });

  close.addEventListener('click', () => {
    panel.classList.add('hidden');
  });

  document.querySelectorAll('.quick-answer').forEach((button) => {
    button.addEventListener('click', () => {
      addMessage(button.dataset.answer, 'user');
      addMessage(generateReply(button.dataset.answer), 'assistant');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    addMessage(value, 'user');
    addMessage(generateReply(value), 'assistant');
    input.value = '';
  });
}

function setupForms() {
  document.getElementById('registerForm').addEventListener('submit', registerAccount);
  document.getElementById('loginForm').addEventListener('submit', loginAccount);
  document.getElementById('resetForm').addEventListener('submit', resetPassword);
  document.getElementById('deleteForm').addEventListener('submit', deleteAccount);
  document.getElementById('adminLoginForm').addEventListener('submit', adminLogin);
  document.getElementById('fileUploadInput').addEventListener('change', handleFileUpload);
  document.getElementById('driveExportButton').addEventListener('click', exportDrivePackage);
}

function initialiseApp() {
  ensureInitialData();
  renderActivities();
  renderFiles();
  updateSessionStatus();
  setAdminLoggedIn(isAdminLoggedIn());
  bindNavigationButtons();
  bindAuthTabs();
  bindVirtualAssistant();
  setupForms();
  showTab('login');
}

initialiseApp();
