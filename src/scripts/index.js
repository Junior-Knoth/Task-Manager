import { save, load, remove, clearAll, getLength } from "./local-storage.js";

const STORAGE_KEYS = {
  GROUPS: "groups",
  TASKS: "tasks",
};

const SELECTORS = {
  GROUP_ITEM: ".group-item",
  TASK_ITEM: ".task-item",
  NEW_TASK_BTN: ".new-task-btn",
  DELETE_TASK_BTN: ".delete-task-btn",
  TASK_TITLE: ".task-title",
  TASK_DESCRIPTION: ".task-description",
};

const MESSAGES = {
  EMPTY_TITLE: "Task title cannot be empty.",
  EMPTY_DESCRIPTION: "Task description cannot be empty.",
  TASK_ADDED: "Task added successfully.",
  TASK_DELETED: "Task deleted successfully.",
};

let groups = load(STORAGE_KEYS.GROUPS);
let tasks = load(STORAGE_KEYS.TASKS) || [];

function loadData() {
  groups = load(STORAGE_KEYS.GROUPS);
  tasks = load(STORAGE_KEYS.TASKS) || [];
}

if (!groups) {
  const initial = {
    groups: [{ id: 1, name: "Group 1" }],
  };

  save(STORAGE_KEYS.GROUPS, initial.groups);

  groups = initial.groups;
}

function showNotification(message, type = "info") {
  const notification = document.getElementById("notification");
  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.classList.add("show");

  setTimeout(() => {
    notification.textContent = "";
    notification.className = "notification";
  }, 3000);
}

function handleNewTask(groupId, form) {
  const title = form.querySelector(SELECTORS.TASK_TITLE).value.trim();
  const description = form
    .querySelector(SELECTORS.TASK_DESCRIPTION)
    .value.trim();

  if (!title) {
    showNotification(MESSAGES.EMPTY_TITLE, "error");
    return;
  }

  if (!description) {
    showNotification(MESSAGES.EMPTY_DESCRIPTION, "error");
    return;
  }

  const newTask = {
    id: Date.now(),
    groupId: Number(groupId),
    title: title,
    description: description,
  };

  loadData();
  tasks.push(newTask);
  save(STORAGE_KEYS.TASKS, tasks);

  form.remove();

  showNotification(MESSAGES.TASK_ADDED, "success");

  render();
}

function addNewTaskToGroup(groupId) {
  const groupElement = document.querySelector(`[data-id="${groupId}"]`);

  if (!groupElement) {
    console.error(`Group with ID ${groupId} not found.`);
    return;
  }

  if (groupElement.querySelector(".new-task-item")) {
    console.log("A new task is already being added to this group.");
    return;
  }

  const newTaskCard = `<form class="new-task-item">
    <label for="task-title" class="sr-only">Task title</label>
    <input type="text" id="task-title" placeholder="Title" class="task-title"/>
    <label for="task-description" class="sr-only">Task description</label>
    <textarea id="task-description" placeholder="Description" class="task-description"></textarea>
    <button type="submit" class="task-btn">Add task</button>
  </form>`;

  const tasksList = groupElement.querySelector(".tasks-list");

  tasksList.insertAdjacentHTML("afterbegin", newTaskCard);

  const form = tasksList.querySelector(".new-task-item");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleNewTask(groupId, form);
  });
}

function deleteTask(taskId) {
  const updatedTasks = tasks.filter((task) => task.id !== taskId);

  save(STORAGE_KEYS.TASKS, updatedTasks);

  showNotification(MESSAGES.TASK_DELETED, "success");

  render();
}

function getTaskHTML(task) {
  return `
      <li class="task-item" data-id="${task.id}">
        <h3 class="task-title">${task.title}</h3>
        <p class="task-description">${task.description}</p>
        <span class="task-btns">
          <button class="task-btn delete-task-btn">Delete</button>
        </span>
      </li>`;
}

function registerEventListeners() {
  const groupsList = document.getElementById("groups-list");

  groupsList.addEventListener("click", (e) => {
    const target = e.target;

    if (target.classList.contains("new-task-btn")) {
      const groupId = target.closest(SELECTORS.GROUP_ITEM).dataset.id;
      addNewTaskToGroup(groupId);
    }
    if (target.classList.contains("delete-task-btn")) {
      const taskId = Number(target.closest(SELECTORS.TASK_ITEM).dataset.id);
      deleteTask(taskId);
    }
  });

  const searchForm = document.getElementById("search-bar-form");

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
  });

  searchForm.addEventListener("input", () => {
    render();
  });
}

function generateHTML() {
  return groups.map((group) => {
    const groupTasks = tasks.filter((task) => task.groupId === group.id);

    const tasksHTML = groupTasks
      .filter((task) => {
        const searchValue = document
          .getElementById("search-bar")
          .value.toLowerCase();
        return (
          task.title.toLowerCase().includes(searchValue) ||
          task.description.toLowerCase().includes(searchValue)
        );
      })
      .map((task) => getTaskHTML(task))
      .join("");

    return tasksHTML
      ? `<li class="group-item" data-id="${group.id}">
    <span class="group-container">
      <button class="group-name-btn">${group.name}</button>
      <input class="inactive group-name-input" value="${group.name}" placeholder="new Group name"/>
      <button class="new-task-btn">+ New task</button>
      <span class="line"></span>
      <button class="delete-group-btn">Delete Group</button>
    </span>
    <ul class="tasks-list">
      ${tasksHTML}
    </ul>
  </li>`
      : `
      <li class="group-item" data-id="${group.id}">
        <span class="group-container">
          <button class="group-btn">${group.name}</button>
          <button class="new-task-btn">+ New task</button>
          <span class="line"></span>
        </span>
        <p class="no-tasks">No tasks found</p>
      <ul class="tasks-list">`;
  });
}

function injectHTML(html) {
  document.getElementById("groups-list").innerHTML = html;
}

function render() {
  // Carrega os dados mais recentes
  loadData();

  // Gera o HTML
  const groupsHTML = generateHTML();

  // Injeta o HTML no DOM
  injectHTML(groupsHTML);
}

render();

registerEventListeners();
