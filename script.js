const display = document.getElementById("display");
const buttons = document.querySelectorAll(".keys button");

let currentInput = "0";
let resetNext = false;

function updateDisplay() {
  display.textContent = currentInput || "0";
}

function calculateExpression(expr) {
  const sanitized = expr.replace(/(\d+(\.\d+)?)%/g, "($1/100)").trim();

  if (!/^[0-9+\-*/().\s]+$/.test(sanitized)) {
    throw new Error("Invalid expression");
  }

  if (/[+\-*/.]$/.test(sanitized)) {
    throw new Error("Incomplete expression");
  }

  const tokens = sanitized.match(/(\d+(\.\d+)?|[+\-*/()])/g);
  if (!tokens) {
    throw new Error("Empty expression");
  }

  let index = 0;

  function parseExpression() {
    let value = parseTerm();
    while (index < tokens.length && (tokens[index] === "+" || tokens[index] === "-")) {
      const op = tokens[index++];
      const nextTerm = parseTerm();
      value = op === "+" ? value + nextTerm : value - nextTerm;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (index < tokens.length && (tokens[index] === "*" || tokens[index] === "/")) {
      const op = tokens[index++];
      const nextFactor = parseFactor();
      if (op === "/") {
        if (nextFactor === 0) throw new Error("Division by zero");
        value /= nextFactor;
      } else {
        value *= nextFactor;
      }
    }
    return value;
  }

  function parseFactor() {
    const token = tokens[index];
    if (!token) throw new Error("Unexpected end");

    if (token === "+" || token === "-") {
      index++;
      const val = parseFactor();
      return token === "-" ? -val : val;
    }

    if (token === "(") {
      index++;
      const val = parseExpression();
      if (tokens[index] !== ")") throw new Error("Missing closing parenthesis");
      index++;
      return val;
    }

    if (/^\d+(\.\d+)?$/.test(token)) {
      index++;
      return Number(token);
    }

    throw new Error("Unexpected token");
  }

  const result = parseExpression();

  if (index !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid calculation");
  }

  return Number(result.toFixed(10)).toString();
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.getAttribute("data-k");
    if (!key) return;

    // مسح الكل (AC)
    if (key === "c" || key === "C") {
      currentInput = "0";
      resetNext = false;
      updateDisplay();
      return;
    }

    // حذف آخر رقم/رمز (B = Backspace)
    if (key === "B" || key === "b") {
      if (resetNext || currentInput === "Error") {
        currentInput = "0";
        resetNext = false;
      } else if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
      } else {
        currentInput = "0";
      }
      updateDisplay();
      return;
    }

    // حساب النتيجة (=)
    if (key === "=") {
      try {
        currentInput = calculateExpression(currentInput);
        resetNext = true;
      } catch (err) {
        console.error("calc Error:", err, "Input:", currentInput);
        currentInput = "Error";
        resetNext = true;
      }
      updateDisplay();
      return;
    }

    // إدخال الأرقام والعمليات والنقطة والنسبة المئوية
    if (currentInput === "Error") {
      currentInput = "0";
    }

    const isOperator = ["+", "-", "*", "/", "%"].includes(key);

    if (resetNext) {
      currentInput = isOperator ? currentInput + key : key;
      resetNext = false;
    } else if (currentInput === "0" && !isOperator && key !== ".") {
      currentInput = key;
    } else {
      // منع تكرار عمليتين متتاليتين مباشرة
      const lastChar = currentInput.slice(-1);
      if (isOperator && ["+", "-", "*", "/"].includes(lastChar) && key !== "%") {
        currentInput = currentInput.slice(0, -1) + key;
      } else {
        currentInput += key;
      }
    }

    updateDisplay();
  });
});

updateDisplay();