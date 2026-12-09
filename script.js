const LOGIN_RE = /^[A-Za-z][A-Za-z0-9_]{3,15}$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@(?!temp\.com$)(?!mailinator\.com$)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/i;
const DATE_RE = /^(?<day>\d{2})\.(?<month>\d{2})\.(?<year>\d{4})$/;
const PHONE_RE = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const CARD_RE = /^\d{4} \d{4} \d{4} \d{4}$/;
const PASSWORD_RE = /^(?=\S{8,}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).*$/;
const FORBIDDEN_DOMAINS = ["temp.com", "mailinator.com"];

const form = document.getElementById("regForm");
const loginInput = document.getElementById("login");
const emailInput = document.getElementById("email");
const birthInput = document.getElementById("birthdate");
const phoneInput = document.getElementById("phone");
const cardInput = document.getElementById("card");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm");
const cardSystem = document.getElementById("cardSystem");
const strength = document.getElementById("strength");
const result = document.getElementById("result");

const ruleItems = [
  { el: document.getElementById("ruleLength"), test: (value) => value.length >= 8 && !/\s/.test(value) },
  { el: document.getElementById("ruleLower"), test: (value) => /[a-z]/.test(value) },
  { el: document.getElementById("ruleUpper"), test: (value) => /[A-Z]/.test(value) },
  { el: document.getElementById("ruleDigit"), test: (value) => /\d/.test(value) },
  { el: document.getElementById("ruleSpecial"), test: (value) => /[!@#$%^&*]/.test(value) }
];

function formatDateInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.replace(/(\d{2})(\d+)/, "$1.$2");
  return digits.replace(/(\d{2})(\d{2})(\d+)/, "$1.$2.$3");
}

function formatPhoneInput(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);
  else if (digits && !digits.startsWith("7")) digits = "7" + digits;
  digits = digits.slice(0, 11);
  if (!digits) return "";
  let out = "+7";
  if (digits.length > 1) out += " (" + digits.slice(1, 4);
  if (digits.length >= 5) out += ") " + digits.slice(4, 7);
  if (digits.length >= 8) out += "-" + digits.slice(7, 9);
  if (digits.length >= 10) out += "-" + digits.slice(9, 11);
  return out;
}

function formatCardInput(value) {
  return value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}

function getCardSystem(value) {
  const first = value.replace(/\D/g, "")[0];
  if (!first) return "";
  if (first === "2") return "Мир";
  if (first === "4") return "Visa";
  if (first === "5") return "Mastercard";
  return "Неизвестная";
}

function validateLogin(value) {
  if (!value) return "Введите логин";
  if (!LOGIN_RE.test(value)) return "Логин: 4–16 символов, первая — латинская буква, далее буквы, цифры или _";
  return "";
}

function validateEmail(value) {
  if (!value) return "Введите email";
  if (EMAIL_RE.test(value)) return "";
  const domain = (value.split("@")[1] || "").toLowerCase();
  if (FORBIDDEN_DOMAINS.includes(domain)) return "Домен " + domain + " запрещён, укажите постоянную почту";
  return "Некорректный email";
}

function validateBirthDate(value) {
  if (!value) return "Введите дату рождения";
  const match = DATE_RE.exec(value);
  if (!match) return "Формат даты: ДД.ММ.ГГГГ";
  const day = Number(match.groups.day);
  const month = Number(match.groups.month);
  const year = Number(match.groups.year);
  const currentYear = new Date().getFullYear();
  if (year < 1920 || year > currentYear) return "Год должен быть от 1920 до " + currentYear;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "Такой даты не существует";
  return "";
}

function validatePhone(value) {
  if (!value) return "Введите телефон";
  if (!PHONE_RE.test(value)) return "Формат: +7 (999) 123-45-67";
  return "";
}

function validateCard(value) {
  if (!value) return "Введите номер карты";
  if (!CARD_RE.test(value)) return "Номер карты должен содержать 16 цифр";
  return "";
}

function validatePassword(value) {
  if (!value) return "Введите пароль";
  if (!PASSWORD_RE.test(value)) return "Пароль не соответствует всем требованиям";
  return "";
}

function validateConfirm(value) {
  if (!value) return "Подтвердите пароль";
  if (value !== passwordInput.value) return "Пароли не совпадают";
  return "";
}

const fields = [
  { input: loginInput, error: document.getElementById("login-error"), validate: validateLogin },
  { input: emailInput, error: document.getElementById("email-error"), validate: validateEmail },
  { input: birthInput, error: document.getElementById("birthdate-error"), validate: validateBirthDate, format: formatDateInput },
  { input: phoneInput, error: document.getElementById("phone-error"), validate: validatePhone, format: formatPhoneInput },
  { input: cardInput, error: document.getElementById("card-error"), validate: validateCard, format: formatCardInput },
  { input: passwordInput, error: document.getElementById("password-error"), validate: validatePassword },
  { input: confirmInput, error: document.getElementById("confirm-error"), validate: validateConfirm }
];

function render(field, message) {
  field.error.textContent = message;
  field.input.classList.toggle("invalid", Boolean(message));
  field.input.classList.toggle("valid", !message && field.input.value !== "");
}

function updatePasswordUI(value) {
  let passed = 0;
  ruleItems.forEach((item) => {
    const ok = item.test(value);
    item.el.classList.toggle("done", ok);
    if (ok) passed++;
  });
  if (!value) strength.textContent = "—";
  else if (passed <= 2) strength.textContent = "Слабый";
  else if (passed <= 4) strength.textContent = "Средний";
  else strength.textContent = "Надёжный";
}

function updateCardSystem() {
  const system = getCardSystem(cardInput.value);
  cardSystem.textContent = system ? "Платёжная система: " + system : "";
}

function showResult() {
  const maskedCard = cardInput.value.replace(/\d(?=(?:\D*\d){4})/g, "*");
  const isoDate = birthInput.value.replace(/^(\d{2})\.(\d{2})\.(\d{4})$/, "$3-$2-$1");
  const rows = [
    ["Логин", loginInput.value],
    ["Email", emailInput.value],
    ["Дата рождения", isoDate],
    ["Телефон", phoneInput.value],
    ["Карта", maskedCard + " (" + getCardSystem(cardInput.value) + ")"],
    ["Пароль", "задан"]
  ];

  result.replaceChildren();
  const title = document.createElement("h2");
  title.textContent = "Регистрация выполнена";
  result.append(title);

  rows.forEach(([label, value]) => {
    const line = document.createElement("p");
    const name = document.createElement("strong");
    name.textContent = label + ": ";
    line.append(name, document.createTextNode(value));
    result.append(line);
  });

  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

fields.forEach((field) => {
  field.input.addEventListener("input", () => {
    if (field.format) field.input.value = field.format(field.input.value);
    if (field.input === cardInput) updateCardSystem();
    if (field.input === passwordInput) {
      updatePasswordUI(passwordInput.value);
      if (confirmInput.value) render(fields[6], validateConfirm(confirmInput.value));
    }
    if (field.input.value === "") {
      field.error.textContent = "";
      field.input.classList.remove("invalid", "valid");
      return;
    }
    render(field, field.validate(field.input.value));
  });

  field.input.addEventListener("blur", () => {
    render(field, field.validate(field.input.value));
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let firstInvalid = null;

  fields.forEach((field) => {
    const message = field.validate(field.input.value);
    render(field, message);
    if (message && !firstInvalid) firstInvalid = field.input;
  });

  updatePasswordUI(passwordInput.value);

  if (firstInvalid) {
    result.hidden = true;
    firstInvalid.focus();
    return;
  }

  showResult();
});
