const status = document.querySelector(".toast");
let dismissal;

function announce(message) {
  clearTimeout(dismissal);
  status.textContent = message;
  dismissal = setTimeout(() => { status.textContent = ""; }, 3200);
}

async function copyValue(value, label = value) {
  try {
    await navigator.clipboard.writeText(value);
    announce(label + " copiado.");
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
    announce(copied ? label + " copiado." : "Não foi possível copiar " + label + ".");
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", () => copyValue(button.dataset.copy));
});

document.querySelectorAll("[data-copy-source]").forEach((button) => {
  button.addEventListener("click", () => {
    copyValue(document.getElementById(button.dataset.copySource).textContent, "HTML");
  });
});

const form = document.getElementById("project-form");
if (form) {
  const title = form.elements.title;
  const error = document.getElementById("title-error");
  const result = form.querySelector(".form-result");

  function showValidity(invalid) {
    title.setAttribute("aria-invalid", String(invalid));
    error.hidden = !invalid;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = title.value.trim().length < 3;
    showValidity(invalid);
    result.textContent = invalid ? "" : "Campos válidos. Este formulário é uma demonstração.";
    if (invalid) title.focus();
  });
  title.addEventListener("input", () => {
    result.textContent = "";
    if (title.value.trim().length >= 3) showValidity(false);
  });
  form.addEventListener("reset", () => {
    showValidity(false);
    result.textContent = "";
  });
}

document.querySelectorAll("[data-dialog]").forEach((trigger) => {
  const dialog = document.getElementById(trigger.dataset.dialog);
  trigger.addEventListener("click", () => {
    dialog.returnValue = "";
    dialog.showModal();
  });
  dialog.addEventListener("close", () => {
    trigger.focus();
    if (dialog.returnValue === "archive") announce("Arquivamento confirmado no exemplo.");
  });
});

document.querySelectorAll("[data-tooltip]").forEach((trigger) => {
  const wrapper = trigger.closest(".tip-wrap");
  trigger.addEventListener("click", () => {
    const expanded = trigger.getAttribute("aria-expanded") === "true";
    trigger.setAttribute("aria-expanded", String(!expanded));
    wrapper.classList.toggle("tip-dismissed", expanded);
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    trigger.setAttribute("aria-expanded", "false");
    wrapper.classList.add("tip-dismissed");
  });
  wrapper.addEventListener("pointerleave", () => wrapper.classList.remove("tip-dismissed"));
  trigger.addEventListener("blur", () => {
    trigger.setAttribute("aria-expanded", "false");
    wrapper.classList.remove("tip-dismissed");
  });
});

document.querySelectorAll('[role="tablist"]').forEach((list) => {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  function selectTab(selected) {
    tabs.forEach((tab) => {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const order = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!Object.hasOwn(order, event.key)) return;
      event.preventDefault();
      const selected = tabs[order[event.key]];
      selectTab(selected);
      selected.focus();
    });
  });
});

const search = document.getElementById("project-search");
if (search) {
  const rows = Array.from(document.querySelectorAll("#project-rows tr"));
  const pages = Array.from(document.querySelectorAll("[data-page-button]"));
  const tableStatus = document.getElementById("table-status");
  const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  let page = "1";

  function renderTable() {
    const query = normalize(search.value);
    let matches = 0;
    rows.forEach((row) => {
      const visible = query ? normalize(row.textContent).includes(query) : row.dataset.page === page;
      row.hidden = !visible;
      if (visible) matches += 1;
    });
    pages.forEach((button) => {
      const active = !query && button.dataset.pageButton === page;
      button.toggleAttribute("disabled", Boolean(query));
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    tableStatus.textContent = matches ? (query ? `${matches} resultado(s).` : `Página ${page} de ${pages.length}.`) : "Nenhum projeto encontrado. Tente outro termo.";
  }

  search.addEventListener("input", renderTable);
  pages.forEach((button) => button.addEventListener("click", () => {
    page = button.dataset.pageButton;
    renderTable();
  }));
}

const iconGrid = document.getElementById("icon-grid");
if (iconGrid) {
  const icons = {
    Adicionar: "M12 5v14M5 12h14",
    Fechar: "m6 6 12 12M18 6 6 18",
    Confirmar: "m5 12 4 4L19 6",
    Buscar: "M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
    Baixar: "M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4",
    Enviar: "M12 16V4m-4 4 4-4 4 4M5 17v4h14v-4",
    Copiar: "M9 9h11v11H9zM15 9V4H4v11h5",
    Editar: "m4 16-1 5 5-1L20 8l-4-4ZM14 6l4 4",
    Arquivar: "M4 4h16v5H4zM6 9v11h12V9m-8 4h4",
    Excluir: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-7 4v5m2-5v5",
    Menu: "M4 6h16M4 12h16M4 18h16",
    Filtro: "M4 5h16l-6 7v6l-4 2v-8Z",
    Configurações: "M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4",
    Informação: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-8h.01",
    Alerta: "M12 3 22 20H2ZM12 9v4m0 3h.01",
    Erro: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9l6 6m0-6-6 6",
    Anterior: "m15 5-7 7 7 7",
    Próximo: "m9 5 7 7-7 7",
    Externo: "M13 4h7v7m0-7-9 9m6 0v7H4V7h7",
    Usuário: "M4 20a8 8 0 0 1 16 0M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
  };

  Object.entries(icons).forEach(([name, path]) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-tile";
    button.setAttribute("aria-label", "Copiar SVG de " + name);
    button.innerHTML = svg;
    button.append(name);
    button.addEventListener("click", () => copyValue(svg, "SVG de " + name));
    iconGrid.append(button);
  });
}
document.querySelectorAll("[data-demo]").forEach((button) => {
  button.addEventListener("click", () => announce(button.dataset.demo));
});
