document.addEventListener("DOMContentLoaded", function () {

    // My Tasks
    const taskInput = document.getElementById("taskInput");
    const addTaskBtn = document.getElementById("addTaskBtn");
    const taskList = document.getElementById("taskList");

    // Goal Tracking
    const goalInput = document.getElementById("goalInput");
    const addGoalBtn = document.getElementById("addGoalBtn");
    const goalList = document.getElementById("goalList");

    // Daily Progress
    const totalTasks = document.getElementById("totalTasks");
    const completedTasks = document.getElementById("completedTasks");
    const pendingTasks = document.getElementById("pendingTasks");
    const progressPercentage = document.getElementById("progressPercentage");
    const progressBar = document.getElementById("progressBar");

    let total = 0;
    let completed = 0;

    function updateProgress() {
        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        totalTasks.textContent = total;
        completedTasks.textContent = completed;
        pendingTasks.textContent = total - completed;
        progressPercentage.textContent = percentage + "% Completed";
        progressBar.value = percentage;
    }

    // Add Task
    addTaskBtn.addEventListener("click", function () {
        const text = taskInput.value.trim();

        if (text === "") {
            alert("Please enter a task!");
            return;
        }

        createItem(text, taskList, true);
        taskInput.value = "";
    });

    // Add Goal
    addGoalBtn.addEventListener("click", function () {
        const text = goalInput.value.trim();

        if (text === "") {
            alert("Please enter a goal!");
            return;
        }

        createItem(text, goalList, true);
        goalInput.value = "";
    });

    // Create Task or Goal
    function createItem(text, list, countProgress) {
        const li = document.createElement("li");

        const name = document.createElement("span");
        name.textContent = text;

        const completeBtn = document.createElement("button");
        completeBtn.textContent = "Complete";

        let isCompleted = false;

        completeBtn.addEventListener("click", function () {
            if (isCompleted) return;

            isCompleted = true;
            name.style.textDecoration = "line-through";
            completeBtn.textContent = "Completed";

            if (countProgress) {
                completed++;
                updateProgress();
            }
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function () {
            if (countProgress) {
                total--;

                if (isCompleted) {
                    completed--;
                }

                updateProgress();
            }

            li.remove();
        });

        li.appendChild(name);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);

        list.appendChild(li);

        if (countProgress) {
            total++;
            updateProgress();
        }
    }

    updateProgress();
// Navigation Buttons
    const getStartedBtn = document.getElementById("getStartedBtn");
    const startPlanningBtn = document.getElementById("startPlanningBtn");

    getStartedBtn.addEventListener("click", function () {
        document.querySelector(".cards").scrollIntoView({
            behavior: "smooth"
        });
    });

    startPlanningBtn.addEventListener("click", function () {
        document.querySelector(".cards").scrollIntoView({
            behavior: "smooth"
        });
    });
    // Daily Planner
    const dailyPlanInput = document.getElementById("dailyPlanInput");
    const generatePlanBtn = document.getElementById("generatePlanBtn");
    const dailyPlanResult = document.getElementById("dailyPlanResult");

    generatePlanBtn.addEventListener("click", function () {
        const plan = dailyPlanInput.value.trim();

        if (plan === "") {
            alert("Please enter your daily tasks first!");
            return;
        }

        const tasks = plan.split("\n").filter(task => task.trim() !== "");

        dailyPlanResult.innerHTML = "<h3>Your Daily Plan</h3>";

        const list = document.createElement("ul");

        tasks.forEach((task, index) => {
            const item = document.createElement("li");
            item.textContent = (index + 1) + ". " + task.trim();
            list.appendChild(item);
        });

        dailyPlanResult.appendChild(list);
    });
});