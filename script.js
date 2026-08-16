/* ==========================================================================
   GreyAtom Logistics — Delivery Exception Management Dashboard
   Vanilla JS: DOM manipulation only, no frameworks/storage/APIs
   ========================================================================== */

// ==========================================================================
// Theme Toggle (Day/Night Mode)
// ==========================================================================

function initializeTheme() {
  var savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
}

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  localStorage.setItem("theme", theme);
  updateThemeToggleIcon();
}

function toggleTheme() {
  var currentTheme = document.body.classList.contains("dark-mode") ? "dark" : "light";
  var newTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
}

function updateThemeToggleIcon() {
  var themeToggle = document.querySelector("#theme-toggle");
  var icon = themeToggle.querySelector(".theme-icon");
  var isDarkMode = document.body.classList.contains("dark-mode");
  icon.textContent = isDarkMode ? "☀️" : "🌙";
  themeToggle.title = isDarkMode ? "Switch to light mode" : "Switch to dark mode";
}

var themeToggle = document.querySelector("#theme-toggle");
themeToggle.addEventListener("click", toggleTheme);

// Initialize theme on page load
initializeTheme();

// ---- In-memory data store -------------------------------------------------
// Filters only show/hide rows; the underlying data here is never deleted
// unless the user explicitly clicks "Delete".
var exceptions = [];
var nextRowId = 1;

// ---- Element references ----------------------------------------------------
var form = document.querySelector("#exception-form");
var deliveryIdInput = document.querySelector("#delivery-id");
var customerNameInput = document.querySelector("#customer-name");
var issueTypeSelect = document.querySelector("#issue-type");
var notesTextarea = document.querySelector("#notes");

var tbody = document.querySelector("#exceptions-tbody");
var emptyState = document.querySelector("#empty-state");
var noResultsState = document.querySelector("#no-results-state");

var filterTypeSelect = document.querySelector("#filter-type");
var filterStatusSelect = document.querySelector("#filter-status");

var statTotal = document.querySelector("#stat-total");
var statOpen = document.querySelector("#stat-open");
var statResolved = document.querySelector("#stat-resolved");

// ==========================================================================
// Form submission & validation
// ==========================================================================

form.addEventListener("submit", function (event) {
  event.preventDefault();

  var isValid = validateForm();
  if (!isValid) {
    return;
  }

  var priorityInput = document.querySelector('input[name="priority"]:checked');

  var newException = {
    rowId: nextRowId++,
    deliveryId: deliveryIdInput.value.trim(),
    customerName: customerNameInput.value.trim(),
    issueType: issueTypeSelect.value,
    priority: priorityInput.value,
    notes: notesTextarea.value.trim(),
    status: "Open"
  };

  exceptions.push(newException);
  renderRow(newException);
  applyFilters();
  updateStats();
  updateEmptyState();

  form.reset();
  clearAllErrors();
});

function validateForm() {
  var valid = true;

  // Delivery ID
  if (deliveryIdInput.value.trim() === "") {
    showError(deliveryIdInput, "error-delivery-id");
    valid = false;
  } else {
    clearError(deliveryIdInput, "error-delivery-id");
  }

  // Customer Name
  if (customerNameInput.value.trim() === "") {
    showError(customerNameInput, "error-customer-name");
    valid = false;
  } else {
    clearError(customerNameInput, "error-customer-name");
  }

  // Issue Type
  if (issueTypeSelect.value === "") {
    showError(issueTypeSelect, "error-issue-type");
    valid = false;
  } else {
    clearError(issueTypeSelect, "error-issue-type");
  }

  // Priority (radio group)
  var priorityChecked = document.querySelector('input[name="priority"]:checked');
  var radioGroup = document.querySelector(".radio-group");
  var priorityError = document.querySelector("#error-priority");

  if (!priorityChecked) {
    radioGroup.classList.add("invalid");
    priorityError.classList.add("visible");
    valid = false;
  } else {
    radioGroup.classList.remove("invalid");
    priorityError.classList.remove("visible");
  }

  return valid;
}

function showError(inputEl, errorId) {
  inputEl.classList.add("invalid");
  document.querySelector("#" + errorId).classList.add("visible");
}

function clearError(inputEl, errorId) {
  inputEl.classList.remove("invalid");
  document.querySelector("#" + errorId).classList.remove("visible");
}

function clearAllErrors() {
  clearError(deliveryIdInput, "error-delivery-id");
  clearError(customerNameInput, "error-customer-name");
  clearError(issueTypeSelect, "error-issue-type");
  document.querySelector(".radio-group").classList.remove("invalid");
  document.querySelector("#error-priority").classList.remove("visible");
}

// Clear a field's error state as soon as the operator starts fixing it
deliveryIdInput.addEventListener("input", function () {
  clearError(deliveryIdInput, "error-delivery-id");
});
customerNameInput.addEventListener("input", function () {
  clearError(customerNameInput, "error-customer-name");
});
issueTypeSelect.addEventListener("change", function () {
  clearError(issueTypeSelect, "error-issue-type");
});

// ==========================================================================
// Rendering
// ==========================================================================

function renderRow(item) {
  var tr = document.createElement("tr");
  tr.setAttribute("data-row-id", item.rowId);
  tr.setAttribute("data-issue-type", item.issueType);
  tr.setAttribute("data-status", item.status);

  // Delivery ID
  var tdDeliveryId = document.createElement("td");
  tdDeliveryId.classList.add("cell-delivery-id");
  tdDeliveryId.textContent = item.deliveryId;
  tr.appendChild(tdDeliveryId);

  // Customer Name
  var tdCustomer = document.createElement("td");
  tdCustomer.textContent = item.customerName;
  tr.appendChild(tdCustomer);

  // Issue Type
  var tdIssueType = document.createElement("td");
  tdIssueType.textContent = item.issueType;
  tr.appendChild(tdIssueType);

  // Priority badge
  var tdPriority = document.createElement("td");
  var priorityBadge = document.createElement("span");
  priorityBadge.classList.add("badge-priority", "badge-priority-" + item.priority.toLowerCase());
  priorityBadge.textContent = item.priority;
  tdPriority.appendChild(priorityBadge);
  tr.appendChild(tdPriority);

  // Status badge
  var tdStatus = document.createElement("td");
  var statusBadge = document.createElement("span");
  statusBadge.classList.add("badge-status", "badge-status-" + item.status.toLowerCase());
  statusBadge.textContent = item.status;
  statusBadge.setAttribute("data-status-badge", "true");
  tdStatus.appendChild(statusBadge);
  tr.appendChild(tdStatus);

  // Actions
  var tdActions = document.createElement("td");
  var actionsWrapper = document.createElement("div");
  actionsWrapper.classList.add("row-actions");

  var resolveBtn = document.createElement("button");
  resolveBtn.type = "button";
  resolveBtn.classList.add("btn", "btn-sm", "btn-resolve");
  resolveBtn.textContent = "Resolve";
  resolveBtn.setAttribute("data-action", "resolve");
  if (item.status === "Resolved") {
    resolveBtn.disabled = true;
    resolveBtn.textContent = "Resolved";
  }

  var deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.classList.add("btn", "btn-sm", "btn-delete");
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("data-action", "delete");

  actionsWrapper.appendChild(resolveBtn);
  actionsWrapper.appendChild(deleteBtn);
  tdActions.appendChild(actionsWrapper);
  tr.appendChild(tdActions);

  tbody.appendChild(tr);
}

// ==========================================================================
// Row actions (event delegation on tbody)
// ==========================================================================

tbody.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  var tr = button.closest("tr");
  var rowId = Number(tr.getAttribute("data-row-id"));
  var action = button.getAttribute("data-action");

  if (action === "resolve") {
    resolveException(rowId, tr);
  } else if (action === "delete") {
    deleteException(rowId, tr);
  }
});

function resolveException(rowId, tr) {
  var item = findExceptionById(rowId);
  if (!item || item.status === "Resolved") {
    return;
  }

  item.status = "Resolved";
  tr.setAttribute("data-status", "Resolved");
  tr.classList.add("resolved-row");

  var statusBadge = tr.querySelector('[data-status-badge="true"]');
  statusBadge.textContent = "Resolved";
  statusBadge.classList.remove("badge-status-open");
  statusBadge.classList.add("badge-status-resolved");

  var resolveBtn = tr.querySelector('button[data-action="resolve"]');
  resolveBtn.disabled = true;
  resolveBtn.textContent = "Resolved";

  applyFilters();
  updateStats();
}

function deleteException(rowId, tr) {
  var item = findExceptionById(rowId);
  var confirmed = window.confirm(
    "Delete exception " + (item ? item.deliveryId : "") + "? This cannot be undone."
  );

  if (!confirmed) {
    return;
  }

  exceptions = exceptions.filter(function (exception) {
    return exception.rowId !== rowId;
  });

  tr.parentNode.removeChild(tr);

  updateStats();
  updateEmptyState();
  applyFilters();
}

function findExceptionById(rowId) {
  for (var i = 0; i < exceptions.length; i++) {
    if (exceptions[i].rowId === rowId) {
      return exceptions[i];
    }
  }
  return null;
}

// ==========================================================================
// Filters
// ==========================================================================

filterTypeSelect.addEventListener("change", applyFilters);
filterStatusSelect.addEventListener("change", applyFilters);

function applyFilters() {
  var typeFilter = filterTypeSelect.value;
  var statusFilter = filterStatusSelect.value;

  var rows = tbody.querySelectorAll("tr");
  var visibleCount = 0;

  rows.forEach(function (row) {
    var rowType = row.getAttribute("data-issue-type");
    var rowStatus = row.getAttribute("data-status");

    var matchesType = typeFilter === "all" || rowType === typeFilter;
    var matchesStatus = statusFilter === "all" || rowStatus === statusFilter;

    if (matchesType && matchesStatus) {
      row.classList.remove("hidden-row");
      visibleCount++;
    } else {
      row.classList.add("hidden-row");
    }
  });

  updateNoResultsState(visibleCount);
}

// ==========================================================================
// Stats & empty states
// ==========================================================================

function updateStats() {
  var openCount = exceptions.filter(function (item) {
    return item.status === "Open";
  }).length;

  var resolvedCount = exceptions.filter(function (item) {
    return item.status === "Resolved";
  }).length;

  statTotal.textContent = exceptions.length;
  statOpen.textContent = openCount;
  statResolved.textContent = resolvedCount;
}

function updateEmptyState() {
  if (exceptions.length === 0) {
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
  }
}

function updateNoResultsState(visibleCount) {
  if (exceptions.length > 0 && visibleCount === 0) {
    noResultsState.style.display = "block";
  } else {
    noResultsState.style.display = "none";
  }
}

// ==========================================================================
// Init
// ==========================================================================

updateStats();
updateEmptyState();
