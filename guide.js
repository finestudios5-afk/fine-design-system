const status = document.querySelector(".toast");
let dismissal;

function announce(message) {
  clearTimeout(dismissal);
  status.textContent = message;
  dismissal = setTimeout(() => { status.textContent = ""; }, 3200);
}

async function copyColor(value) {
  try {
    await navigator.clipboard.writeText(value);
    announce(value + " copiado.");
  } catch {
    const field = document.createElement("textarea");
    const active = document.activeElement;
    field.value = value;
    field.style.cssText = "position:fixed;left:0;top:0;opacity:0";
    document.body.append(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    } finally {
      field.remove();
      active?.focus();
    }
    announce(copied ? value + " copiado." : "Copie manualmente o código " + value + ".");
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", () => copyColor(button.dataset.copy));
});
document.querySelectorAll("[data-demo]").forEach((button) => {
  button.addEventListener("click", () => announce(button.dataset.demo));
});
