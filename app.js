/**
 * TaskPulse Ultra - Pro Productivity & Task Engine
 * Includes: State Management, Eisenhower Matrix, Pomodoro Timer, Web Audio Sound FX,
 * Confetti Particles, Analytics Dashboard, and LocalStorage Persistence.
 */

// ==========================================================================
// 1. Web Audio Sound FX Synthesizer
// ==========================================================================
class SoundFX {
  constructor() {
    this.enabled = localStorage.getItem('taskpulse_sound_enabled') !== 'false';
    this.audioCtx = null;
  }

  init() {
    if (!this.audioCtx && typeof window.AudioContext !== 'undefined') {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playCheckSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, this.audioCtx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, this.audioCtx.currentTime + 0.1); // E5
    osc.frequency.exponentialRampToValueAtTime(783.99, this.audioCtx.currentTime + 0.2); // G5

    gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.3);
  }

  playAddSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.audioCtx.currentTime); // A4
    osc.frequency.exponentialRampToValueAtTime(880, this.audioCtx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.2);
  }

  playDeleteSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.audioCtx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + 0.2);
  }

  playTimerSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime + idx * 0.1);
      gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + idx * 0.1 + 0.4);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(this.audioCtx.currentTime + idx * 0.1);
      osc.stop(this.audioCtx.currentTime + idx * 0.1 + 0.4);
    });
  }

  toggleSound() {
    this.enabled = !this.enabled;
    localStorage.setItem('taskpulse_sound_enabled', this.enabled);
    return this.enabled;
  }
}

// ==========================================================================
// 2. Confetti Engine (Canvas Particle Explosion)
// ==========================================================================
class ConfettiEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.animationFrame = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  trigger() {
    if (!this.canvas) return;
    this.resize();
    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#00f0ff', '#f43f5e'];
    for (let i = 0; i < 80; i++) {
      this.particles.push({
        x: this.canvas.width / 2,
        y: this.canvas.height / 2,
        rx: (Math.random() - 0.5) * 16,
        ry: (Math.random() - 0.7) * 16,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 1,
        life: Math.random() * 60 + 60
      });
    }

    if (!this.animationFrame) {
      this.loop();
    }
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.rx;
      p.y += p.ry;
      p.ry += 0.3; // gravity
      p.opacity -= 0.015;

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.opacity);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(p.x, p.y, p.size, p.size);
      this.ctx.restore();

      if (p.opacity <= 0 || p.y > this.canvas.height) {
        this.particles.splice(i, 1);
      }
    }

    if (this.particles.length > 0) {
      this.animationFrame = requestAnimationFrame(() => this.loop());
    } else {
      this.animationFrame = null;
    }
  }
}

// ==========================================================================
// 3. Task Store & Storage Engine
// ==========================================================================
class TaskStore {
  static STORAGE_KEYS = {
    TASKS: 'taskpulse_tasks_v3',
    CATEGORIES: 'taskpulse_categories_v3',
    THEME: 'taskpulse_theme_v3'
  };

  static DEFAULT_CATEGORIES = [
    { id: 'cat-work', name: 'Work', color: '#6366f1' },
    { id: 'cat-personal', name: 'Personal', color: '#ec4899' },
    { id: 'cat-dev', name: 'Development', color: '#10b981' },
    { id: 'cat-shopping', name: 'Shopping', color: '#f59e0b' }
  ];

  static DEFAULT_TASKS = [
    {
      id: 'task-101',
      title: 'Master Eisenhower Matrix & Task Prioritization',
      description: 'Categorize tasks into Urgent & Important quadrants to maximize productivity.',
      category: 'cat-dev',
      priority: 'high',
      dueDate: new Date().toISOString().split('T')[0],
      completed: false,
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      order: 0,
      subtasks: [
        { id: 'sub-1', title: 'Implement Eisenhower 4-quadrant layout', completed: true },
        { id: 'sub-2', title: 'Add Web Audio sound effects synthesizer', completed: true }
      ]
    },
    {
      id: 'task-102',
      title: 'Deploy TaskPulse to Vercel Cloud',
      description: 'Follow the Vercel deployment guide to host TaskPulse online with zero configuration.',
      category: 'cat-work',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      completed: false,
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      order: 1,
      subtasks: [
        { id: 'sub-3', title: 'Create vercel.json config file', completed: true },
        { id: 'sub-4', title: 'Connect GitHub repo or deploy via Vercel CLI', completed: false }
      ]
    },
    {
      id: 'task-103',
      title: 'Completed 25-Minute Focus Session',
      description: 'Use the built-in Pomodoro timer widget to maintain deep work state.',
      category: 'cat-personal',
      priority: 'medium',
      dueDate: new Date().toISOString().split('T')[0],
      completed: true,
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      order: 2,
      subtasks: []
    }
  ];

  constructor() {
    this.tasks = this.load(TaskStore.STORAGE_KEYS.TASKS, TaskStore.DEFAULT_TASKS);
    this.categories = this.load(TaskStore.STORAGE_KEYS.CATEGORIES, TaskStore.DEFAULT_CATEGORIES);
    this.undoBuffer = null;
  }

  load(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  saveTasks() {
    try {
      localStorage.setItem(TaskStore.STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
    } catch (e) {
      console.error('Save tasks error:', e);
    }
  }

  saveCategories() {
    try {
      localStorage.setItem(TaskStore.STORAGE_KEYS.CATEGORIES, JSON.stringify(this.categories));
    } catch (e) {
      console.error('Save categories error:', e);
    }
  }

  getTask(id) { return this.tasks.find(t => t.id === id); }

  addTask(taskData) {
    const newTask = {
      id: 'task-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title: taskData.title.trim(),
      description: (taskData.description || '').trim(),
      category: taskData.category || 'cat-work',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || '',
      completed: false,
      createdAt: new Date().toISOString(),
      order: this.tasks.length,
      subtasks: taskData.subtasks || []
    };
    this.tasks.unshift(newTask);
    this.reindexOrder();
    this.saveTasks();
    return newTask;
  }

  updateTask(id, updateData) {
    const task = this.getTask(id);
    if (!task) return null;

    Object.assign(task, {
      title: updateData.title !== undefined ? updateData.title.trim() : task.title,
      description: updateData.description !== undefined ? updateData.description.trim() : task.description,
      category: updateData.category || task.category,
      priority: updateData.priority || task.priority,
      dueDate: updateData.dueDate !== undefined ? updateData.dueDate : task.dueDate,
      subtasks: updateData.subtasks !== undefined ? updateData.subtasks : task.subtasks
    });

    this.saveTasks();
    return task;
  }

  toggleTaskComplete(id) {
    const task = this.getTask(id);
    if (!task) return null;
    task.completed = !task.completed;
    this.saveTasks();
    return task;
  }

  deleteTask(id) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    const [deleted] = this.tasks.splice(index, 1);
    this.undoBuffer = { task: deleted, index };
    this.reindexOrder();
    this.saveTasks();
    return deleted;
  }

  undoDelete() {
    if (!this.undoBuffer) return null;
    const { task, index } = this.undoBuffer;
    this.tasks.splice(index, 0, task);
    this.undoBuffer = null;
    this.reindexOrder();
    this.saveTasks();
    return task;
  }

  clearCompleted() {
    const initialCount = this.tasks.length;
    this.tasks = this.tasks.filter(t => !t.completed);
    this.reindexOrder();
    this.saveTasks();
    return initialCount - this.tasks.length;
  }

  toggleSubtask(taskId, subtaskId) {
    const task = this.getTask(taskId);
    if (!task || !task.subtasks) return null;
    const sub = task.subtasks.find(s => s.id === subtaskId);
    if (sub) {
      sub.completed = !sub.completed;
      this.saveTasks();
    }
    return task;
  }

  addSubtask(taskId, subtaskTitle) {
    const task = this.getTask(taskId);
    if (!task) return null;
    if (!task.subtasks) task.subtasks = [];
    task.subtasks.push({
      id: 'sub-' + Date.now() + '-' + Math.floor(Math.random() * 100),
      title: subtaskTitle.trim(),
      completed: false
    });
    this.saveTasks();
    return task;
  }

  addCategory(name, color) {
    const cat = { id: 'cat-' + Date.now(), name: name.trim(), color: color || '#6366f1' };
    this.categories.push(cat);
    this.saveCategories();
    return cat;
  }

  getCategory(id) {
    return this.categories.find(c => c.id === id) || { id: 'unknown', name: 'General', color: '#6366f1' };
  }

  reindexOrder() {
    this.tasks.forEach((t, i) => { t.order = i; });
  }

  exportJSON() {
    return JSON.stringify({ version: 3, tasks: this.tasks, categories: this.categories }, null, 2);
  }

  importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed.tasks)) {
        this.tasks = parsed.tasks;
        if (Array.isArray(parsed.categories)) {
          this.categories = parsed.categories;
          this.saveCategories();
        }
        this.saveTasks();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }
}

// ==========================================================================
// 4. UI Controller & Feature Manager
// ==========================================================================
class UIController {
  static QUOTES = [
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Done is better than perfect.", author: "Sheryl Sandberg" }
  ];

  constructor(store, soundFX, confetti) {
    this.store = store;
    this.soundFX = soundFX;
    this.confetti = confetti;

    // View States
    this.activeView = 'list'; // list, eisenhower, analytics
    this.currentStatusFilter = 'all';
    this.currentPriorityFilter = 'all';
    this.currentCategoryFilter = 'all';
    this.searchQuery = '';
    this.sortBy = 'created-desc';

    // Pomodoro Timer State
    this.pomoDuration = 1500; // 25 min default
    this.pomoTimeLeft = 1500;
    this.pomoTimerId = null;
    this.pomoIsRunning = false;

    this.cacheDOM();
    this.init();
  }

  cacheDOM() {
    this.dom = {
      viewTabs: document.querySelectorAll('.view-tab'),
      viewListContainer: document.getElementById('view-list-container'),
      viewEisenhowerContainer: document.getElementById('view-eisenhower-container'),
      viewAnalyticsContainer: document.getElementById('view-analytics-container'),

      taskList: document.getElementById('task-list'),
      emptyState: document.getElementById('empty-state'),
      quickForm: document.getElementById('quick-add-form'),
      quickTitle: document.getElementById('quick-task-title'),
      quickCategory: document.getElementById('quick-task-category'),
      quickPriority: document.getElementById('quick-task-priority'),
      quickDate: document.getElementById('quick-task-date'),
      searchInput: document.getElementById('search-input'),
      clearSearchBtn: document.getElementById('clear-search-btn'),
      sortSelect: document.getElementById('sort-select'),
      statusFilterList: document.getElementById('status-filter-list'),
      priorityFilterList: document.getElementById('priority-filter-list'),
      categoryFilterList: document.getElementById('category-filter-list'),
      activeFiltersBar: document.getElementById('active-filters-bar'),
      filterChipsContainer: document.getElementById('filter-chips-container'),
      resetAllFiltersBtn: document.getElementById('reset-all-filters-btn'),
      visibleCountBadge: document.getElementById('visible-count-badge'),
      clearCompletedBtn: document.getElementById('clear-completed-btn'),
      completionPercentage: document.getElementById('completion-percentage'),
      overallProgressFill: document.getElementById('overall-progress-fill'),
      completedVsTotal: document.getElementById('completed-vs-total'),
      soundToggleBtn: document.getElementById('sound-toggle-btn'),
      themeSelect: document.getElementById('theme-select'),
      toastContainer: document.getElementById('toast-container'),

      // Eisenhower Quadrants
      quadrantQ1: document.getElementById('quadrant-q1'),
      quadrantQ2: document.getElementById('quadrant-q2'),
      quadrantQ3: document.getElementById('quadrant-q3'),
      quadrantQ4: document.getElementById('quadrant-q4'),

      // Analytics
      analyticsRate: document.getElementById('analytics-rate'),
      analyticsActiveCount: document.getElementById('analytics-active-count'),
      analyticsStreak: document.getElementById('analytics-streak'),
      categoryAnalyticsBars: document.getElementById('category-analytics-bars'),
      priorityAnalyticsBars: document.getElementById('priority-analytics-bars'),

      // Pomodoro
      openPomodoroBtn: document.getElementById('open-pomodoro-btn'),
      pomodoroModal: document.getElementById('pomodoro-modal'),
      closePomodoroBtn: document.getElementById('close-pomodoro-btn'),
      timerDisplayTime: document.getElementById('timer-display-time'),
      timerStatusText: document.getElementById('timer-status-text'),
      startPomoBtn: document.getElementById('start-pomo-btn'),
      resetPomoBtn: document.getElementById('reset-pomo-btn'),
      pomoTimerBadge: document.getElementById('pomo-timer-badge'),

      // Modals
      taskModal: document.getElementById('task-modal'),
      modalForm: document.getElementById('modal-task-form'),
      modalTaskId: document.getElementById('modal-task-id'),
      modalTitleInput: document.getElementById('modal-task-title'),
      modalDescInput: document.getElementById('modal-task-desc'),
      modalCategorySelect: document.getElementById('modal-task-category'),
      modalPrioritySelect: document.getElementById('modal-task-priority'),
      modalDateInput: document.getElementById('modal-task-date'),
      modalSubtaskInput: document.getElementById('modal-subtask-input'),
      addModalSubtaskBtn: document.getElementById('add-modal-subtask-btn'),
      modalSubtaskList: document.getElementById('modal-subtask-list'),
      closeModalBtn: document.getElementById('close-modal-btn'),
      cancelModalBtn: document.getElementById('cancel-modal-btn'),
      openNewModalBtn: document.getElementById('open-new-modal-btn'),

      categoryModal: document.getElementById('category-modal'),
      addCategoryBtn: document.getElementById('add-category-btn'),
      categoryForm: document.getElementById('category-form'),
      catNameInput: document.getElementById('cat-name-input'),
      catColorPicker: document.getElementById('cat-color-picker'),
      closeCatModalBtn: document.getElementById('close-category-modal-btn'),
      cancelCatBtn: document.getElementById('cancel-cat-btn'),

      exportBtn: document.getElementById('export-btn'),
      importBtn: document.getElementById('import-btn'),
      importFileInput: document.getElementById('import-file-input'),

      quoteText: document.getElementById('quote-text'),
      quoteAuthor: document.getElementById('quote-author')
    };

    this.selectedCatColor = '#6366f1';
    this.tempModalSubtasks = [];
  }

  init() {
    this.loadTheme();
    this.renderRandomQuote();
    this.renderCategoryOptions();
    this.renderCategoryFilterList();
    this.renderTasks();
    this.bindEvents();
    this.updateSoundToggleIcon();
  }

  loadTheme() {
    const saved = localStorage.getItem(TaskStore.STORAGE_KEYS.THEME) || 'indigo';
    document.documentElement.setAttribute('data-theme', saved);
    this.dom.themeSelect.value = saved;
  }

  renderRandomQuote() {
    const q = UIController.QUOTES[Math.floor(Math.random() * UIController.QUOTES.length)];
    this.dom.quoteText.textContent = `"${q.text}"`;
    this.dom.quoteAuthor.textContent = `— ${q.author}`;
  }

  bindEvents() {
    // View Tab Switcher
    this.dom.viewTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.dom.viewTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeView = tab.dataset.view;
        
        this.dom.viewListContainer.classList.toggle('hidden', this.activeView !== 'list');
        this.dom.viewEisenhowerContainer.classList.toggle('hidden', this.activeView !== 'eisenhower');
        this.dom.viewAnalyticsContainer.classList.toggle('hidden', this.activeView !== 'analytics');

        if (this.activeView === 'eisenhower') this.renderEisenhowerMatrix();
        if (this.activeView === 'analytics') this.renderAnalytics();
      });
    });

    // Theme Switcher
    this.dom.themeSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      document.documentElement.setAttribute('data-theme', val);
      localStorage.setItem(TaskStore.STORAGE_KEYS.THEME, val);
    });

    // Sound FX Toggle
    this.dom.soundToggleBtn.addEventListener('click', () => {
      const enabled = this.soundFX.toggleSound();
      this.updateSoundToggleIcon();
      this.showToast(`Sound FX ${enabled ? 'Enabled 🔊' : 'Muted 🔇'}`, 'info');
    });

    // Quick Add
    this.dom.quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = this.dom.quickTitle.value;
      if (!title) return;

      const newTask = this.store.addTask({
        title,
        category: this.dom.quickCategory.value,
        priority: this.dom.quickPriority.value,
        dueDate: this.dom.quickDate.value
      });

      this.soundFX.playAddSound();
      this.dom.quickTitle.value = '';
      this.renderTasks();
      this.showToast(`Task "${newTask.title}" added!`, 'success');
    });

    // Delegated Task Actions
    this.dom.taskList.addEventListener('click', (e) => {
      const item = e.target.closest('.task-item');
      if (!item) return;
      const taskId = item.dataset.id;

      if (e.target.closest('.custom-checkbox')) {
        const updated = this.store.toggleTaskComplete(taskId);
        if (updated) {
          if (updated.completed) {
            this.soundFX.playCheckSound();
            this.confetti.trigger();
            this.showToast('Task completed! Great job! 🎉', 'success');
          }
          this.renderTasks();
        }
        return;
      }

      if (e.target.closest('.delete-task-btn')) {
        const deleted = this.store.deleteTask(taskId);
        if (deleted) {
          this.soundFX.playDeleteSound();
          this.renderTasks();
          this.showToast('Task deleted', 'info', true);
        }
        return;
      }

      if (e.target.closest('.edit-task-btn') || e.target.closest('.task-title-text')) {
        this.openEditModal(taskId);
        return;
      }

      if (e.target.closest('.subtask-counter-pill') || e.target.closest('.toggle-subtasks-btn')) {
        const drawer = item.querySelector('.task-subtasks-drawer');
        if (drawer) drawer.classList.toggle('hidden');
        return;
      }

      if (e.target.closest('.subtask-checkbox')) {
        const sub = e.target.closest('.subtask-item');
        if (sub) {
          this.store.toggleSubtask(taskId, sub.dataset.subid);
          this.soundFX.playCheckSound();
          this.renderTasks();
        }
        return;
      }

      if (e.target.closest('.add-inline-subtask-btn')) {
        const input = item.querySelector('.inline-subtask-input');
        if (input && input.value.trim()) {
          this.store.addSubtask(taskId, input.value.trim());
          this.soundFX.playAddSound();
          this.renderTasks();
        }
        return;
      }
    });

    // Filters
    this.dom.statusFilterList.addEventListener('click', (e) => {
      const item = e.target.closest('.filter-item');
      if (!item) return;
      this.dom.statusFilterList.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      this.currentStatusFilter = item.dataset.filter;
      this.renderTasks();
    });

    this.dom.priorityFilterList.addEventListener('click', (e) => {
      const item = e.target.closest('.filter-item');
      if (!item) return;
      if (item.classList.contains('active')) {
        item.classList.remove('active');
        this.currentPriorityFilter = 'all';
      } else {
        this.dom.priorityFilterList.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        this.currentPriorityFilter = item.dataset.priority;
      }
      this.renderTasks();
    });

    this.dom.categoryFilterList.addEventListener('click', (e) => {
      const item = e.target.closest('.filter-item');
      if (!item) return;
      const catId = item.dataset.catid;
      if (item.classList.contains('active')) {
        item.classList.remove('active');
        this.currentCategoryFilter = 'all';
      } else {
        this.dom.categoryFilterList.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        this.currentCategoryFilter = catId;
      }
      this.renderTasks();
    });

    // Search & Sort
    this.dom.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.dom.clearSearchBtn.classList.toggle('hidden', !this.searchQuery);
      this.renderTasks();
    });

    this.dom.clearSearchBtn.addEventListener('click', () => {
      this.dom.searchInput.value = '';
      this.searchQuery = '';
      this.dom.clearSearchBtn.classList.add('hidden');
      this.renderTasks();
    });

    this.dom.sortSelect.addEventListener('change', (e) => {
      this.sortBy = e.target.value;
      this.renderTasks();
    });

    this.dom.clearCompletedBtn.addEventListener('click', () => {
      const cleared = this.store.clearCompleted();
      if (cleared > 0) {
        this.soundFX.playDeleteSound();
        this.renderTasks();
        this.showToast(`Cleared ${cleared} completed task(s)`, 'info');
      }
    });

    this.dom.resetAllFiltersBtn.addEventListener('click', () => this.resetAllFilters());

    // Pomodoro Timer Events
    this.dom.openPomodoroBtn.addEventListener('click', () => {
      this.dom.pomodoroModal.classList.remove('hidden');
    });

    this.dom.closePomodoroBtn.addEventListener('click', () => {
      this.dom.pomodoroModal.classList.add('hidden');
    });

    document.querySelectorAll('.pomo-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pomo-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.pomoDuration = parseInt(btn.dataset.time, 10);
        this.resetPomodoro();
      });
    });

    this.dom.startPomoBtn.addEventListener('click', () => this.togglePomodoro());
    this.dom.resetPomoBtn.addEventListener('click', () => this.resetPomodoro());

    // Modals
    this.dom.openNewModalBtn.addEventListener('click', () => this.openCreateModal());
    this.dom.closeModalBtn.addEventListener('click', () => this.closeTaskModal());
    this.dom.cancelModalBtn.addEventListener('click', () => this.closeTaskModal());
    this.dom.modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveModalTask();
    });

    this.dom.addModalSubtaskBtn.addEventListener('click', () => this.addModalSubtask());
    this.dom.modalSubtaskList.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.remove-subtask-btn');
      if (removeBtn) {
        this.tempModalSubtasks.splice(parseInt(removeBtn.dataset.idx, 10), 1);
        this.renderModalSubtasks();
      }
    });

    // Category Modal
    this.dom.addCategoryBtn.addEventListener('click', () => {
      this.dom.categoryModal.classList.remove('hidden');
      this.dom.catNameInput.focus();
    });
    this.dom.closeCatModalBtn.addEventListener('click', () => this.dom.categoryModal.classList.add('hidden'));
    this.dom.cancelCatBtn.addEventListener('click', () => this.dom.categoryModal.classList.add('hidden'));

    this.dom.catColorPicker.addEventListener('click', (e) => {
      const opt = e.target.closest('.color-option');
      if (!opt) return;
      this.dom.catColorPicker.querySelectorAll('.color-option').forEach(el => el.classList.remove('selected'));
      opt.classList.add('selected');
      this.selectedCatColor = opt.dataset.color;
    });

    this.dom.categoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = this.dom.catNameInput.value.trim();
      if (!name) return;
      this.store.addCategory(name, this.selectedCatColor);
      this.dom.catNameInput.value = '';
      this.dom.categoryModal.classList.add('hidden');
      this.renderCategoryOptions();
      this.renderCategoryFilterList();
      this.showToast(`Category "${name}" created`, 'success');
    });

    // Export/Import
    this.dom.exportBtn.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(this.store.exportJSON());
      const anchor = document.createElement('a');
      anchor.setAttribute("href", dataStr);
      anchor.setAttribute("download", `taskpulse_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      this.showToast("Tasks backup exported", "success");
    });

    this.dom.importBtn.addEventListener('click', () => this.dom.importFileInput.click());
    this.dom.importFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (this.store.importJSON(evt.target.result)) {
          this.renderCategoryOptions();
          this.renderCategoryFilterList();
          this.renderTasks();
          this.showToast("Tasks imported successfully", "success");
        } else {
          this.showToast("Invalid JSON file", "danger");
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  updateSoundToggleIcon() {
    const soundOn = this.soundFX.enabled;
    this.dom.soundToggleBtn.querySelector('.sound-on-icon').classList.toggle('hidden', !soundOn);
    this.dom.soundToggleBtn.querySelector('.sound-off-icon').classList.toggle('hidden', soundOn);
  }

  // ------------------------------------------------------------------------
  // Pomodoro Focus Timer Logic
  // ------------------------------------------------------------------------
  togglePomodoro() {
    if (this.pomoIsRunning) {
      clearInterval(this.pomoTimerId);
      this.pomoIsRunning = false;
      this.dom.startPomoBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume Session';
      this.dom.timerStatusText.textContent = 'Session Paused';
    } else {
      this.pomoIsRunning = true;
      this.dom.startPomoBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause Session';
      this.dom.timerStatusText.textContent = 'Deep Focus in Progress...';
      this.pomoTimerId = setInterval(() => {
        this.pomoTimeLeft--;
        this.updatePomoDisplay();
        if (this.pomoTimeLeft <= 0) {
          clearInterval(this.pomoTimerId);
          this.pomoIsRunning = false;
          this.soundFX.playTimerSound();
          this.confetti.trigger();
          this.showToast('Pomodoro Focus Session Completed! 🎉', 'success');
          this.resetPomodoro();
        }
      }, 1000);
    }
  }

  resetPomodoro() {
    clearInterval(this.pomoTimerId);
    this.pomoIsRunning = false;
    this.pomoTimeLeft = this.pomoDuration;
    this.dom.startPomoBtn.innerHTML = '<i class="fa-solid fa-play"></i> Start Session';
    this.dom.timerStatusText.textContent = 'Ready to focus?';
    this.updatePomoDisplay();
  }

  updatePomoDisplay() {
    const mins = Math.floor(this.pomoTimeLeft / 60);
    const secs = this.pomoTimeLeft % 60;
    const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    this.dom.timerDisplayTime.textContent = formatted;
    this.dom.pomoTimerBadge.textContent = formatted;
  }

  // ------------------------------------------------------------------------
  // Render Task Feed & Sub-Views
  // ------------------------------------------------------------------------
  renderCategoryOptions() {
    const cats = this.store.categories;
    const html = cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    this.dom.quickCategory.innerHTML = html;
    this.dom.modalCategorySelect.innerHTML = html;
  }

  renderCategoryFilterList() {
    const cats = this.store.categories;
    const html = cats.map(c => `
      <li class="filter-item ${this.currentCategoryFilter === c.id ? 'active' : ''}" data-catid="${c.id}">
        <span class="filter-label">
          <span class="category-dot" style="background-color: ${c.color}"></span> ${c.name}
        </span>
        <span class="count-pill">${this.store.tasks.filter(t => t.category === c.id).length}</span>
      </li>
    `).join('');
    this.dom.categoryFilterList.innerHTML = html;
  }

  renderTasks() {
    let filtered = [...this.store.tasks];

    if (this.currentStatusFilter === 'active') filtered = filtered.filter(t => !t.completed);
    if (this.currentStatusFilter === 'completed') filtered = filtered.filter(t => t.completed);
    if (this.currentPriorityFilter !== 'all') filtered = filtered.filter(t => t.priority === this.currentPriorityFilter);
    if (this.currentCategoryFilter !== 'all') filtered = filtered.filter(t => t.category === this.currentCategoryFilter);

    if (this.searchQuery) {
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(this.searchQuery) ||
        t.description.toLowerCase().includes(this.searchQuery)
      );
    }

    const priorityWeight = { high: 3, medium: 2, low: 1 };
    filtered.sort((a, b) => {
      if (this.sortBy === 'created-asc') return new Date(a.createdAt) - new Date(b.createdAt);
      if (this.sortBy === 'dueDate-asc') return (a.dueDate || '9999') > (b.dueDate || '9999') ? 1 : -1;
      if (this.sortBy === 'priority-desc') return priorityWeight[b.priority] - priorityWeight[a.priority];
      if (this.sortBy === 'title-asc') return a.title.localeCompare(b.title);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    this.updateCounters(filtered.length);

    this.dom.taskList.innerHTML = '';
    if (filtered.length === 0) {
      this.dom.emptyState.classList.remove('hidden');
    } else {
      this.dom.emptyState.classList.add('hidden');
      const fragment = document.createDocumentFragment();
      filtered.forEach(task => fragment.appendChild(this.createTaskNode(task)));
      this.dom.taskList.appendChild(fragment);
    }

    if (this.activeView === 'eisenhower') this.renderEisenhowerMatrix();
    if (this.activeView === 'analytics') this.renderAnalytics();
  }

  createTaskNode(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;
    li.dataset.priority = task.priority;

    const categoryObj = this.store.getCategory(task.category);

    const subtaskTotal = task.subtasks ? task.subtasks.length : 0;
    const subtaskDone = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;

    li.innerHTML = `
      <div class="task-main-row">
        <label class="custom-checkbox" title="Mark complete">
          <input type="checkbox" class="task-checkbox-input" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>

        <div class="task-body">
          <span class="task-title-text">${this.escapeHTML(task.title)}</span>
          ${task.description ? `<p class="task-description">${this.escapeHTML(task.description)}</p>` : ''}

          <div class="task-meta-row">
            <span class="meta-chip priority-badge ${task.priority}">${task.priority}</span>
            <span class="meta-chip category-badge">
              <span class="category-dot" style="background-color: ${categoryObj.color}"></span>
              ${this.escapeHTML(categoryObj.name)}
            </span>
            ${task.dueDate ? `<span class="meta-chip due-date-badge"><i class="fa-regular fa-calendar"></i> ${task.dueDate}</span>` : ''}
            ${subtaskTotal > 0 ? `<span class="subtask-counter-pill toggle-subtasks-btn"><i class="fa-solid fa-list-check"></i> ${subtaskDone}/${subtaskTotal}</span>` : ''}
          </div>
        </div>

        <div class="task-actions">
          <button class="icon-btn edit-task-btn"><i class="fa-solid fa-pen"></i></button>
          <button class="icon-btn delete-task-btn"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>

      <div class="task-subtasks-drawer ${subtaskTotal === 0 ? 'hidden' : ''}">
        ${subtaskTotal > 0 ? `
          <ul class="subtask-list">
            ${task.subtasks.map(s => `
              <li class="subtask-item ${s.completed ? 'completed' : ''}" data-subid="${s.id}">
                <label class="custom-checkbox small">
                  <input type="checkbox" class="subtask-checkbox" ${s.completed ? 'checked' : ''}>
                  <span class="checkmark"></span>
                </label>
                <span>${this.escapeHTML(s.title)}</span>
              </li>
            `).join('')}
          </ul>
        ` : ''}
        <div class="inline-subtask-form">
          <input type="text" class="inline-subtask-input" placeholder="Add subtask...">
          <button type="button" class="ghost-btn add-inline-subtask-btn">Add</button>
        </div>
      </div>
    `;

    return li;
  }

  // Render Eisenhower Matrix
  renderEisenhowerMatrix() {
    const q1 = [], q2 = [], q3 = [], q4 = [];
    const today = new Date().toISOString().split('T')[0];

    this.store.tasks.forEach(t => {
      if (t.completed) return;
      if (t.priority === 'high' && (t.dueDate <= today && t.dueDate !== '')) {
        q1.push(t);
      } else if (t.priority === 'high') {
        q2.push(t);
      } else if (t.priority === 'medium') {
        q3.push(t);
      } else {
        q4.push(t);
      }
    });

    const renderQuad = (el, tasks) => {
      if (tasks.length === 0) {
        el.innerHTML = '<li class="subtask-item" style="opacity: 0.5;">No active tasks in quadrant</li>';
      } else {
        el.innerHTML = tasks.map(t => `
          <li class="task-item" data-id="${t.id}">
            <div class="task-main-row">
              <span class="task-title-text">${this.escapeHTML(t.title)}</span>
            </div>
          </li>
        `).join('');
      }
    };

    renderQuad(this.dom.quadrantQ1, q1);
    renderQuad(this.dom.quadrantQ2, q2);
    renderQuad(this.dom.quadrantQ3, q3);
    renderQuad(this.dom.quadrantQ4, q4);
  }

  // Render Analytics Dashboard
  renderAnalytics() {
    const total = this.store.tasks.length;
    const completed = this.store.tasks.filter(t => t.completed).length;
    const active = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    this.dom.analyticsRate.textContent = `${rate}%`;
    this.dom.analyticsActiveCount.textContent = active;
    this.dom.analyticsStreak.textContent = `1 Days`;

    // Category breakdown
    this.dom.categoryAnalyticsBars.innerHTML = this.store.categories.map(c => {
      const catTasks = this.store.tasks.filter(t => t.category === c.id);
      const catDone = catTasks.filter(t => t.completed).length;
      const catPercent = catTasks.length > 0 ? Math.round((catDone / catTasks.length) * 100) : 0;

      return `
        <div class="bar-item">
          <div class="bar-item-header">
            <span><span class="category-dot" style="background:${c.color}"></span> ${c.name}</span>
            <span>${catDone}/${catTasks.length} (${catPercent}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${catPercent}%; background: ${c.color};"></div>
          </div>
        </div>
      `;
    }).join('');

    // Priority breakdown
    const priorities = ['high', 'medium', 'low'];
    const pColors = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
    this.dom.priorityAnalyticsBars.innerHTML = priorities.map(p => {
      const count = this.store.tasks.filter(t => t.priority === p).length;
      const pPercent = total > 0 ? Math.round((count / total) * 100) : 0;

      return `
        <div class="bar-item">
          <div class="bar-item-header">
            <span style="text-transform: capitalize;">${p} Priority</span>
            <span>${count} tasks (${pPercent}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pPercent}%; background: ${pColors[p]};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  updateCounters(visibleCount) {
    const all = this.store.tasks.length;
    const active = this.store.tasks.filter(t => !t.completed).length;
    const completed = this.store.tasks.filter(t => t.completed).length;

    document.getElementById('count-all').textContent = all;
    document.getElementById('count-active').textContent = active;
    document.getElementById('count-completed').textContent = completed;
    document.getElementById('count-high').textContent = this.store.tasks.filter(t => t.priority === 'high').length;
    document.getElementById('count-medium').textContent = this.store.tasks.filter(t => t.priority === 'medium').length;
    document.getElementById('count-low').textContent = this.store.tasks.filter(t => t.priority === 'low').length;

    this.dom.visibleCountBadge.textContent = `Showing ${visibleCount} task${visibleCount === 1 ? '' : 's'}`;

    const percent = all > 0 ? Math.round((completed / all) * 100) : 0;
    this.dom.completionPercentage.textContent = `${percent}%`;
    this.dom.overallProgressFill.style.width = `${percent}%`;
    this.dom.completedVsTotal.textContent = `${completed} of ${all} done`;
  }

  resetAllFilters() {
    this.currentStatusFilter = 'all';
    this.currentPriorityFilter = 'all';
    this.currentCategoryFilter = 'all';
    this.searchQuery = '';
    this.dom.searchInput.value = '';
    this.dom.clearSearchBtn.classList.add('hidden');
    this.renderTasks();
  }

  openCreateModal() {
    this.dom.modalTaskId.value = '';
    this.dom.modalTitleInput.value = '';
    this.dom.modalDescInput.value = '';
    this.dom.modalPrioritySelect.value = 'medium';
    this.dom.modalDateInput.value = '';
    this.tempModalSubtasks = [];
    this.renderModalSubtasks();
    this.dom.taskModal.classList.remove('hidden');
    this.dom.modalTitleInput.focus();
  }

  openEditModal(id) {
    const t = this.store.getTask(id);
    if (!t) return;
    this.dom.modalTaskId.value = t.id;
    this.dom.modalTitleInput.value = t.title;
    this.dom.modalDescInput.value = t.description || '';
    this.dom.modalCategorySelect.value = t.category;
    this.dom.modalPrioritySelect.value = t.priority;
    this.dom.modalDateInput.value = t.dueDate || '';
    this.tempModalSubtasks = t.subtasks ? [...t.subtasks] : [];
    this.renderModalSubtasks();
    this.dom.taskModal.classList.remove('hidden');
    this.dom.modalTitleInput.focus();
  }

  closeTaskModal() { this.dom.taskModal.classList.add('hidden'); }

  addModalSubtask() {
    const val = this.dom.modalSubtaskInput.value.trim();
    if (!val) return;
    this.tempModalSubtasks.push({ id: 'sub-' + Date.now(), title: val, completed: false });
    this.dom.modalSubtaskInput.value = '';
    this.renderModalSubtasks();
  }

  renderModalSubtasks() {
    this.dom.modalSubtaskList.innerHTML = this.tempModalSubtasks.map((s, idx) => `
      <li class="modal-subtask-item">
        <span>${this.escapeHTML(s.title)}</span>
        <button type="button" class="icon-btn small remove-subtask-btn" data-idx="${idx}"><i class="fa-solid fa-xmark"></i></button>
      </li>
    `).join('');
  }

  saveModalTask() {
    const id = this.dom.modalTaskId.value;
    const data = {
      title: this.dom.modalTitleInput.value,
      description: this.dom.modalDescInput.value,
      category: this.dom.modalCategorySelect.value,
      priority: this.dom.modalPrioritySelect.value,
      dueDate: this.dom.modalDateInput.value,
      subtasks: this.tempModalSubtasks
    };

    if (id) {
      this.store.updateTask(id, data);
      this.showToast('Task updated', 'success');
    } else {
      this.store.addTask(data);
      this.soundFX.playAddSound();
      this.showToast('Task created', 'success');
    }
    this.closeTaskModal();
    this.renderTasks();
  }

  showToast(message, type = 'info', showUndo = false) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fa-solid fa-circle-info"></i>
      <span>${this.escapeHTML(message)}</span>
      ${showUndo ? `<button class="toast-action-btn" id="toast-undo-btn">Undo</button>` : ''}
    `;

    this.dom.toastContainer.appendChild(toast);
    if (showUndo) {
      const btn = toast.querySelector('#toast-undo-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          this.store.undoDelete();
          this.renderTasks();
          toast.remove();
          this.showToast('Action undone', 'success');
        });
      }
    }
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
  }
}

// --------------------------------------------------------------------------
// Application Entry Point
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const store = new TaskStore();
  const soundFX = new SoundFX();
  const confetti = new ConfettiEngine('confetti-canvas');
  window.uiController = new UIController(store, soundFX, confetti);
});
