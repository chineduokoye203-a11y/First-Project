document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const list = document.getElementById('todo-list');
    const taskCounter = document.getElementById('task-counter');

    // Retrieve tasks from localStorage or initialize empty array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initial render
    renderTasks();

    // Add new task
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskText = input.value.trim();
        if (taskText === '') return;

        const newTask = {
            id: Date.now().toString(),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);
        saveAndRender();
        input.value = '';
    });

    // Handle delete and toggle
    list.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = item.dataset.id;
        
        // Delete
        if (e.target.closest('.delete-btn')) {
            item.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveAndRender();
            }, 300);
            return;
        }

        // Toggle
        if (e.target.matches('.checkbox')) {
            tasks = tasks.map(task => {
                if (task.id === id) {
                    return { ...task, completed: !task.completed };
                }
                return task;
            });
            saveAndRender();
        }
    });

    // Update storage and refresh UI
    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    // Render list to DOM
    function renderTasks() {
        // Clear list
        list.innerHTML = '';
        
        // Update counter
        const pendingCount = tasks.filter(t => !t.completed).length;
        taskCounter.textContent = `${pendingCount} task${pendingCount !== 1 ? 's' : ''} pending`;

        if (tasks.length === 0) {
            list.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
            return;
        }

        // Add tasks to DOM
        tasks.slice().reverse().forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            li.innerHTML = `
                <div class="todo-content">
                    <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task as completed">
                    <span class="todo-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete Task">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            list.appendChild(li); 
        });
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
