import { showModal } from "./modal.js";

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

function setFieldState(fieldEl, errorEl, isValid, message) {
  const group = fieldEl.closest(".input-group");
  if (!group) return;
  group.classList.remove("invalid", "valid");
  if (errorEl) errorEl.textContent = message || "";
  if (message) {
    group.classList.add("invalid");
  } else if (isValid) {
    group.classList.add("valid");
  }
}

function clearFormError() {
  loginError.textContent = "";
  if (emailError) emailError.textContent = "";
  if (passwordError) passwordError.textContent = "";
  emailInput.closest(".input-group")?.classList.remove("invalid", "valid");
  passwordInput.closest(".input-group")?.classList.remove("invalid", "valid");
}


const toggleBtn = document.querySelector("#loginForm .toggle-password");
if (toggleBtn && passwordInput) {
  toggleBtn.addEventListener("click", () => {
    const icon = toggleBtn.querySelector("i");
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    icon.className = isPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
    toggleBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    toggleBtn.setAttribute("title", isPassword ? "Hide password" : "Show password");
  });
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
emailInput.addEventListener("input", () => {
  loginError.textContent = "";
  if (emailError) emailError.textContent = "";
  const group = emailInput.closest(".input-group");
  const val = emailInput.value.trim();
  if (val && emailRegex.test(val)) group?.classList.add("valid");
  else group?.classList.remove("valid");
});
passwordInput.addEventListener("input", () => {
  loginError.textContent = "";
  if (passwordError) passwordError.textContent = "";
  const group = passwordInput.closest(".input-group");
  if (passwordInput.value.trim()) group?.classList.add("valid");
  else group?.classList.remove("valid");
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearFormError();

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email) {
    setFieldState(emailInput, emailError, false, "Email is required.");
    return;
  }
  if (!password) {
    setFieldState(passwordInput, passwordError, false, "Password is required.");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.email === email);

  if (!user) {
    loginError.textContent = "No account found with this email. Please register first.";
    setFieldState(emailInput, emailError, false, "No account with this email.");
    return;
  }

  if (user.password !== password) {
    passwordError.textContent = "Incorrect password. Please try again.";
    setFieldState(passwordInput, passwordError, false, "Incorrect password.");
    return;
  }

  localStorage.setItem("currentUser", JSON.stringify(user));
  showModal("success", "Welcome back!", `Login successful, ${user.name}! Redirecting to shop...`, () => {
    window.location.href = "../html/home.html";
  });
});
