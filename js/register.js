import { showModal } from "./modal.js";

function setFieldError(fieldId, message) {
  const el = document.getElementById(fieldId);
  if (el) el.textContent = message;
}
function getFieldErrorEl(fieldId) {
  return document.getElementById(fieldId);
}
function setGroupState(inputEl, state) {
  const group = inputEl?.closest(".input-group");
  if (!group) return;
  group.classList.remove("invalid", "valid");
  if (state) group.classList.add(state);
}


function setupPasswordToggle(containerSelector, inputId) {
  const container = document.querySelector(containerSelector);
  const input = document.getElementById(inputId);
  const toggleBtn = container ? container.querySelector(".toggle-password") : null;
  if (!toggleBtn || !input) return;
  toggleBtn.addEventListener("click", () => {
    const icon = toggleBtn.querySelector("i");
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    icon.className = isPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
    toggleBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    toggleBtn.setAttribute("title", isPassword ? "Hide password" : "Show password");
  });
}
setupPasswordToggle(".input-group-password", "password");
setupPasswordToggle(".input-group-confirm", "confirmPassword");

const registerForm = document.getElementById("RegisterForm");
const errorMsg = document.getElementById("error");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

function clearAllErrors() {
  errorMsg.textContent = "";
  ["nameError", "emailError", "passwordError", "confirmPasswordError"].forEach(id => setFieldError(id, ""));
  [nameInput, emailInput, passwordInput, confirmInput].forEach(el => {
    if (el) el.closest(".input-group")?.classList.remove("invalid", "valid");
  });
}

function updateValidState(input) {
  const group = input.closest(".input-group");
  if (!group) return;
  const val = input.value.trim();
  if (input.id === "name") {
    if (val.length >= 2) group.classList.add("valid");
    else group.classList.remove("valid");
  } else if (input.id === "confirmPassword") {
    if (val && val === passwordInput.value.trim()) group.classList.add("valid");
    else group.classList.remove("valid");
  } else if (input.id === "email") {
    if (val && emailPattern.test(val)) group.classList.add("valid");
    else group.classList.remove("valid");
  } else if (input.id === "password") {
    if (val && val.length >= 6 && passwordPattern.test(val)) group.classList.add("valid");
    else group.classList.remove("valid");
  } else {
    if (val) group.classList.add("valid");
    else group.classList.remove("valid");
  }
}

[nameInput, emailInput, passwordInput, confirmInput].forEach(input => {
  if (!input) return;
  input.addEventListener("input", () => {
    errorMsg.textContent = "";
    const errId = input.id + "Error";
    const errEl = getFieldErrorEl(errId);
    if (errEl) errEl.textContent = "";
    updateValidState(input);
    if (input.id === "password") updateValidState(confirmInput);
  });
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearAllErrors();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  const confirmPassword = confirmInput.value.trim();

  if (!name) {
    setFieldError("nameError", "Name is required.");
    setGroupState(nameInput, "invalid");
    return;
  }
  if (name.length < 2) {
    setFieldError("nameError", "Name must be at least 2 characters.");
    setGroupState(nameInput, "invalid");
    return;
  }
  if (!email) {
    setFieldError("emailError", "Email is required.");
    setGroupState(emailInput, "invalid");
    return;
  }
  if (!emailPattern.test(email)) {
    setFieldError("emailError", "Please enter a valid email address.");
    setGroupState(emailInput, "invalid");
    return;
  }
  if (!password) {
    setFieldError("passwordError", "Password is required.");
    setGroupState(passwordInput, "invalid");
    return;
  }
  if (password.length < 6) {
    setFieldError("passwordError", "Password must be at least 6 characters long.");
    setGroupState(passwordInput, "invalid");
    return;
  }
  if (!passwordPattern.test(password)) {
    setFieldError("passwordError", "Password must contain at least one letter and one number.");
    setGroupState(passwordInput, "invalid");
    return;
  }
  if (!confirmPassword) {
    setFieldError("confirmPasswordError", "Please confirm your password.");
    setGroupState(confirmInput, "invalid");
    return;
  }
  if (password !== confirmPassword) {
    setFieldError("confirmPasswordError", "Passwords do not match.");
    setGroupState(confirmInput, "invalid");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.some((u) => u.email === email)) {
    errorMsg.textContent = "Email is already registered. Please use a different email or login.";
    setFieldError("emailError", "This email is already registered.");
    setGroupState(emailInput, "invalid");
    return;
  }

  users.push({ id: Date.now(), name, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  showModal("success", "Account Created!", "Registration successful! You can now login.", () => {
    window.location.href = "../html/index.html";
  });
});
