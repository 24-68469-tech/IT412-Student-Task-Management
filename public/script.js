
const API_URL = "/api/tasks";

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const taskFilter = document.getElementById("taskFilter");

let tasks = [];

// ==============================
// GET - LOAD TASKS FROM DATABASE
// ==============================

async function loadTasks() {
    try {
        taskList.textContent = "Loading tasks...";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve tasks.");
        }

        const data = await response.json();

        tasks = data.tasks;

        displayTasks();

    } catch (error) {
        console.error(error);
        taskList.textContent = "Failed to load tasks. Please try again.";
    }
}

// ==============================
// DISPLAY TASKS
// ==============================

function displayTasks() {
    const filter = taskFilter.value;

    const filteredTasks = tasks.filter(task =>
        filter === "All" || task.status === filter
    );

    taskList.replaceChildren();

    if (filteredTasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No tasks found.";
        taskList.appendChild(empty);
    }

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        // Task information
        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const subject = document.createElement("p");
        subject.textContent = task.subject;

        info.append(title, subject);

        // Task metadata
        const meta = document.createElement("div");
        meta.className = "task-meta";

        const status = document.createElement("span");
        status.className = "status";

        if (task.status === "Pending") {
            status.classList.add("pending");
        } else if (task.status === "In Progress") {
            status.classList.add("progress");
        } else {
            status.classList.add("completed");
        }

        status.textContent = task.status;

        const date = document.createElement("span");
        date.className = "task-date";

        date.textContent = new Date(task.dueDate)
            .toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric"
            });

        meta.append(status, date);

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editTask(task));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTask(task._id));

        actions.append(editButton, deleteButton);

        item.append(info, meta, actions);
        taskList.appendChild(item);
    });

    updateDashboard();
}

// ==============================
// UPDATE DASHBOARD COUNTERS
// ==============================

function updateDashboard() {
    document.getElementById("totalTasks").textContent =
        tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

// ==============================
// POST - CREATE NEW TASK
// ==============================

taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const newTask = {
        title: document.getElementById("taskTitle").value.trim(),
        subject: document.getElementById("taskSubject").value.trim(),
        dueDate: document.getElementById("taskDate").value,
        status: document.getElementById("taskStatus").value
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newTask)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to add task.");
        }

        alert("Task successfully saved to MongoDB!");

        taskForm.reset();
        taskFilter.value = "All";

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

// ==============================
// PUT - UPDATE EXISTING TASK
// ==============================


// Open Edit Task Modal
function editTask(task) {
    document.getElementById("editTaskId").value = task._id;
    document.getElementById("editTitle").value = task.title;
    document.getElementById("editSubject").value = task.subject;

    document.getElementById("editDate").value =
        new Date(task.dueDate).toISOString().split("T")[0];

    document.getElementById("editStatus").value = task.status;

    document.getElementById("editModal").classList.add("active");
}

// Close Edit Task Modal
function closeEditModal() {
    document.getElementById("editModal").classList.remove("active");
}

// Close buttons
document.getElementById("closeModal").addEventListener("click", closeEditModal);

document.getElementById("cancelModal").addEventListener("click", closeEditModal);

// Close when clicking outside the modal
document.getElementById("editModal").addEventListener("click", function(event) {
    if (event.target === this) {
        closeEditModal();
    }
});

// Save edited task
document.getElementById("editTaskForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("editTaskId").value;

    const updatedTask = {
        title: document.getElementById("editTitle").value.trim(),
        subject: document.getElementById("editSubject").value.trim(),
        dueDate: document.getElementById("editDate").value,
        status: document.getElementById("editStatus").value
    };

    try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedTask)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update task.");
        }

        closeEditModal();

        await loadTasks();

        alert("Task updated successfully!");

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});



// ==============================
// DELETE - REMOVE TASK
// ==============================

async function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete task.");
        }

        alert("Task deleted successfully!");

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// ==============================
// FILTER TASKS
// ==============================

taskFilter.addEventListener("change", displayTasks);

// ==============================
// INITIALIZE DASHBOARD
// ==============================

loadTasks();
