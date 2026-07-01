/* ================================================================
   ALL JAVASCRIPT BELOW IS COMMENTED STEP BY STEP SO YOU CAN SEE
   EXACTLY WHAT EACH PART OF THE VALIDATION LOGIC IS DOING.
   ================================================================ */

/* ---------- 1. Grab references to every element we need ---------- */
const loginTabBtn   = document.getElementById('loginTabBtn');
const signupTabBtn  = document.getElementById('signupTabBtn');
const loginForm     = document.getElementById('loginForm');
const signupForm    = document.getElementById('signupForm');

// Login fields
const loginEmail     = document.getElementById('loginEmail');
const loginPassword  = document.getElementById('loginPassword');
const loginEmailHint = document.getElementById('loginEmailHint');
const loginPasswordHint = document.getElementById('loginPasswordHint');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');
const loginBanner    = document.getElementById('loginBanner');

// Signup fields
const signupName      = document.getElementById('signupName');
const signupEmail     = document.getElementById('signupEmail');
const signupPassword  = document.getElementById('signupPassword');
const signupConfirm   = document.getElementById('signupConfirm');
const agreeTerms      = document.getElementById('agreeTerms');
const signupNameHint     = document.getElementById('signupNameHint');
const signupEmailHint    = document.getElementById('signupEmailHint');
const signupPasswordHint = document.getElementById('signupPasswordHint');
const signupConfirmHint  = document.getElementById('signupConfirmHint');
const strengthFill    = document.getElementById('strengthFill');
const signupSubmitBtn = document.getElementById('signupSubmitBtn');
const signupBanner    = document.getElementById('signupBanner');

/* ---------- 2. Tab switching logic ---------- */
// Clicking a tab button shows that form and hides the other,
// and also updates which button looks "active".
loginTabBtn.addEventListener('click', () => {
  loginTabBtn.classList.add('active');
  signupTabBtn.classList.remove('active');
  loginForm.classList.add('active-form');
  signupForm.classList.remove('active-form');
});

signupTabBtn.addEventListener('click', () => {
  signupTabBtn.classList.add('active');
  loginTabBtn.classList.remove('active');
  signupForm.classList.add('active-form');
  loginForm.classList.remove('active-form');
});

/* ---------- 3. Small reusable helper functions ---------- */

// Checks whether a string looks like a valid email address.
// This is a practical regex (not 100% RFC-perfect, but covers
// real-world cases: name@domain.tld)
function isValidEmail(value) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(value.trim());
}

// Applies a "valid" or "invalid" look to an input box,
// and writes a message into its hint <span>.
function setFieldState(inputEl, hintEl, state, message) {
  inputEl.classList.remove('valid', 'invalid');
  hintEl.classList.remove('error', 'success');

  if (state === 'valid') {
    inputEl.classList.add('valid');
    hintEl.classList.add('success');
  } else if (state === 'invalid') {
    inputEl.classList.add('invalid');
    hintEl.classList.add('error');
  }
  hintEl.textContent = message || '';
}

// Measures password strength on a 0-4 scale based on:
// length, lowercase+uppercase mix, numbers, special characters.
// Returns { score, label } so we can show both a bar and a word.
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

/* ---------- 4. LOGIN form: real-time validation ---------- */

// Re-checks both login fields every time the user types,
// and enables/disables the submit button accordingly.
function validateLoginForm() {
  let emailOk = false;
  let passwordOk = false;

  // --- Email field ---
  if (loginEmail.value.trim() === '') {
    setFieldState(loginEmail, loginEmailHint, 'neutral', '');
  } else if (!isValidEmail(loginEmail.value)) {
    setFieldState(loginEmail, loginEmailHint, 'invalid', 'Enter a valid email address.');
  } else {
    setFieldState(loginEmail, loginEmailHint, 'valid', 'Looks good.');
    emailOk = true;
  }

  // --- Password field (login just checks "not empty" + min length) ---
  if (loginPassword.value === '') {
    setFieldState(loginPassword, loginPasswordHint, 'neutral', '');
  } else if (loginPassword.value.length < 6) {
    setFieldState(loginPassword, loginPasswordHint, 'invalid', 'Password must be at least 6 characters.');
  } else {
    setFieldState(loginPassword, loginPasswordHint, 'valid', '');
    passwordOk = true;
  }

  // Submit button only becomes clickable once BOTH fields pass.
  loginSubmitBtn.disabled = !(emailOk && passwordOk);
}

// Run validation on every keystroke ("input" event = real-time)
loginEmail.addEventListener('input', validateLoginForm);
loginPassword.addEventListener('input', validateLoginForm);

// Handle the actual login submission
loginForm.addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading

  // In a real app you'd send loginEmail.value / loginPassword.value
  // to your backend here with fetch(). We simulate success.
  loginBanner.textContent = 'Logged in successfully!';
  loginBanner.className = 'banner show ok';
  loginForm.reset();
  loginSubmitBtn.disabled = true;
  // clear field highlight states after reset
  [loginEmail, loginPassword].forEach(el => el.classList.remove('valid', 'invalid'));
});

/* ---------- 5. SIGN UP form: real-time validation ---------- */

function validateSignupForm() {
  let nameOk = false, emailOk = false, passwordOk = false, confirmOk = false;

  // --- Full name: require at least 2 characters, letters/spaces only ---
  const nameVal = signupName.value.trim();
  if (nameVal === '') {
    setFieldState(signupName, signupNameHint, 'neutral', '');
  } else if (nameVal.length < 2) {
    setFieldState(signupName, signupNameHint, 'invalid', 'Name is too short.');
  } else if (!/^[A-Za-z\s'-]+$/.test(nameVal)) {
    setFieldState(signupName, signupNameHint, 'invalid', 'Only letters, spaces, and hyphens allowed.');
  } else {
    setFieldState(signupName, signupNameHint, 'valid', '');
    nameOk = true;
  }

  // --- Email ---
  if (signupEmail.value.trim() === '') {
    setFieldState(signupEmail, signupEmailHint, 'neutral', '');
  } else if (!isValidEmail(signupEmail.value)) {
    setFieldState(signupEmail, signupEmailHint, 'invalid', 'Enter a valid email address.');
  } else {
    setFieldState(signupEmail, signupEmailHint, 'valid', 'Looks good.');
    emailOk = true;
  }

  // --- Password + live strength meter ---
  const pwd = signupPassword.value;
  if (pwd === '') {
    setFieldState(signupPassword, signupPasswordHint, 'neutral', '');
    strengthFill.style.width = '0%';
    strengthFill.style.background = 'var(--coral)';
  } else {
    const { score, label } = getPasswordStrength(pwd);

    // Update the visual strength bar (0-4 mapped to 0-100%)
    strengthFill.style.width = (score / 4 * 100) + '%';
    // Colour shifts from coral (weak) -> amber (mid) -> mint (strong)
    strengthFill.style.background =
      score <= 1 ? 'var(--coral)' : score <= 2 ? 'var(--amber)' : 'var(--mint)';

    if (pwd.length < 8) {
      setFieldState(signupPassword, signupPasswordHint, 'invalid', 'Use at least 8 characters.');
    } else if (score < 2) {
      setFieldState(signupPassword, signupPasswordHint, 'invalid', 'Add uppercase, numbers, or symbols. (' + label + ')');
    } else {
      setFieldState(signupPassword, signupPasswordHint, 'valid', label + ' password.');
      passwordOk = true;
    }
  }

  // --- Confirm password: must match exactly ---
  if (signupConfirm.value === '') {
    setFieldState(signupConfirm, signupConfirmHint, 'neutral', '');
  } else if (signupConfirm.value !== signupPassword.value) {
    setFieldState(signupConfirm, signupConfirmHint, 'invalid', 'Passwords do not match.');
  } else {
    setFieldState(signupConfirm, signupConfirmHint, 'valid', 'Passwords match.');
    confirmOk = true;
  }

  // --- Final button state: every field must pass AND terms must be checked ---
  signupSubmitBtn.disabled = !(nameOk && emailOk && passwordOk && confirmOk && agreeTerms.checked);
}

// Real-time listeners — fire validation on every relevant change
[signupName, signupEmail, signupPassword, signupConfirm].forEach(el => {
  el.addEventListener('input', validateSignupForm);
});
agreeTerms.addEventListener('change', validateSignupForm);

// Handle the actual sign-up submission
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // In a real app: POST signupName/email/password to your backend here.
  signupBanner.textContent = 'Account created! You can now log in.';
  signupBanner.className = 'banner show ok';
  signupForm.reset();
  strengthFill.style.width = '0%';
  signupSubmitBtn.disabled = true;
  [signupName, signupEmail, signupPassword, signupConfirm].forEach(el => el.classList.remove('valid', 'invalid'));
});
