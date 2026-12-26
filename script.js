
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

// Save tasks in browser storage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Calculate remaining days
function getRemainingDays(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlineDate = new Date(date + "T00:00:00");

    return Math.ceil(
        (deadlineDate - today) / (1000 * 60 * 60 * 24)
    );
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const task = {
        id: Date.now(),
        name: document.getElementById("taskName").value,
        subject: document.getElementById("subject").value,
        type: document.getElementById("taskType").value,
        deadline: document.getElementById("deadline").value,
        priority: document.getElementById("priority").value,
        completed: false
    };

    if (getRemainingDays(task.deadline) < 0) {
        alert("Please choose today or a future date.");
        return;
    }

    tasks.push(task);

    saveTasks();
    displayTasks();

    taskForm.reset();

    alert("Deadline added successfully!");
});

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks added yet.</p>';
    }

    tasks.forEach(function(task) {
        const days = getRemainingDays(task.deadline);

        let status = "";

        if (task.completed) {
            status = "Completed";
        } else if (days === 0) {
            status = "Due today!";
        } else {
            status = days + " days remaining";
        }

        const card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        card.innerHTML = `
            <h3>${escapeHTML(task.name)}</h3>
            <p>Subject: ${escapeHTML(task.subject)}</p>
            <p>Type: ${escapeHTML(task.type)}</p>
            <p>Deadline: ${task.deadline}</p>
            <p>Priority: ${escapeHTML(task.priority)}</p>
            <p>Status: ${status}</p>

            <div class="task-actions">
                <button class="complete-btn"
                    onclick="completeTask(${task.id})">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(card);
    });

    updateStatistics();
}

// Safely display user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Mark task as completed or pending
function completeTask(id) {
    tasks = tasks.map(function(task) {
        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    displayTasks();
}

// Update dashboard numbers
function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
}

// Display saved tasks when page opens
displayTasks();
