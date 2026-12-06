// Student Study Planner
// Stores assignment data, updates the page, and handles user actions.

const assignmentForm = document.querySelector("#assignment-form");
const assignmentList = document.querySelector("#assignment-list");
const filterSelect = document.querySelector("#assignment-filter");
const formMessage = document.querySelector("#form-message");

let assignments = [];

// Return a readable date for each assignment.
function formatDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Return the assignments that match the selected filter.
function getVisibleAssignments() {
  const filter = filterSelect.value;

  if (filter === "active") {
    return assignments.filter((assignment) => !assignment.completed);
  }

  if (filter === "completed") {
    return assignments.filter((assignment) => assignment.completed);
  }

  return assignments;
}

// Update the completion count and progress bar.
function updateProgress() {
  const completedCount = assignments.filter((item) => item.completed).length;
  const totalCount = assignments.length;
  const percentage = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  document.querySelector("#progress-count").textContent =
    `${completedCount} of ${totalCount} completed`;
  document.querySelector("#progress-fill").style.width = `${percentage}%`;
}

// Draw assignment cards based on the current data and filter.
function renderAssignments() {
  const visibleAssignments = getVisibleAssignments();
  assignmentList.replaceChildren();

  if (visibleAssignments.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const heading = document.createElement("h3");
    const message = document.createElement("p");
    heading.textContent = assignments.length === 0
      ? "Your list is ready"
      : "Nothing to show here";
    message.textContent = assignments.length === 0
      ? "Add your first assignment above to get started."
      : "Try another filter or add a new assignment.";
    empty.append(heading, message);
    assignmentList.append(empty);
    updateProgress();
    return;
  }

  visibleAssignments.forEach((assignment) => {
    const card = document.createElement("article");
    card.className = assignment.completed ? "assignment-card done" : "assignment-card";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = assignment.completed;
    checkbox.setAttribute("aria-label", `Mark ${assignment.name} complete`);
    checkbox.addEventListener("change", () => {
      assignment.completed = checkbox.checked;
      renderAssignments();
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = assignment.name;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `${assignment.course} · Due ${formatDate(assignment.dueDate)}`;
    details.append(name, meta);

    const priority = document.createElement("span");
    priority.className = `priority ${assignment.priority.toLowerCase()}`;
    priority.textContent = assignment.priority;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${assignment.name}`);
    deleteButton.addEventListener("click", () => {
      assignments = assignments.filter((item) => item.id !== assignment.id);
      renderAssignments();
    });

    card.append(checkbox, details, priority, deleteButton);
    assignmentList.append(card);
  });

  updateProgress();
}

// Add a new assignment when the form is submitted.
assignmentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameInput = document.querySelector("#assignment-name");
  const courseInput = document.querySelector("#assignment-class");
  const dateInput = document.querySelector("#assignment-date");
  const priorityInput = document.querySelector("#assignment-priority");

  assignments.push({
    id: Date.now(),
    name: nameInput.value.trim(),
    course: courseInput.value,
    dueDate: dateInput.value,
    priority: priorityInput.value,
    completed: false
  });

  formMessage.textContent = "Assignment added!";
  assignmentForm.reset();
  renderAssignments();
  nameInput.focus();
});

// Re-render the list whenever the filter changes.
filterSelect.addEventListener("change", renderAssignments);

renderAssignments();
