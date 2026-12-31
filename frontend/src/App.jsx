import { useMemo, useState } from "react";
import {
  Activity, ArrowDown, ArrowUp, CalendarDays, Check, ChevronDown,
  CircleHelp, Clock3, Command, Filter, LayoutDashboard, ListTodo,
  MoreHorizontal, Plus, Search, SlidersHorizontal, Sparkles,
  Target, Trash2, X, Pencil, Layers3
} from "lucide-react";

const initialTasks = [
  { id: "TF-104", title: "Map the onboarding journey", description: "Outline the first-time user experience and identify the key steps.", project: "Product design", priority: "High", status: "in-progress", dueDate: "2026-12-31" },
  { id: "TF-103", title: "Review dashboard wireframes", description: "Check spacing, hierarchy, and responsive states across the main screens.", project: "Product design", priority: "Medium", status: "todo", dueDate: "2027-01-02" },
  { id: "TF-102", title: "Prepare weekly progress notes", description: "Collect completed work and write a short update for the team.", project: "Operations", priority: "Low", status: "done", dueDate: "2026-12-29" },
  { id: "TF-101", title: "Set up project repository", description: "Create the base folders, install dependencies, and document setup.", project: "Development", priority: "High", status: "done", dueDate: "2026-12-28" },
  { id: "TF-100", title: "Define first sprint goals", description: "Choose a realistic set of outcomes for the next development cycle.", project: "Planning", priority: "Medium", status: "in-progress", dueDate: "2027-01-03" }
];

const columns = [
  { id: "todo", label: "To do", tone: "slate" },
  { id: "in-progress", label: "In progress", tone: "blue" },
  { id: "done", label: "Done", tone: "green" }
];

const today = new Date();
const dateLabel = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

function dueLabel(value) {
  if (!value) return "No due date";
  const date = new Date(value + "T00:00:00");
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function isOverdue(task) {
  return task.status !== "done" && task.dueDate && new Date(task.dueDate + "T23:59:59") < new Date();
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task || {
    title: "", description: "", project: "General", priority: "Medium", status: "todo", dueDate: ""
  });
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }
    onSave({ ...form, title: form.title.trim(), project: form.project.trim() || "General" });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="task-modal" onSubmit={submit}>
        <div className="modal-head">
          <div><span className="eyebrow">{task ? "UPDATE YOUR WORK" : "MAKE PROGRESS"}</span><h2>{task ? "Edit task" : "Create a task"}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <label className="field">Task title<input autoFocus value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Prepare project presentation" /></label>
        <label className="field">Description<textarea rows="3" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Add a few details to make the task clear..." /></label>
        <div className="form-grid">
          <label className="field">Project / category<input value={form.project} onChange={(e) => update("project", e.target.value)} placeholder="General" /></label>
          <label className="field">Due date<input type="date" value={form.dueDate || ""} onChange={(e) => update("dueDate", e.target.value)} /></label>
          <label className="field">Priority<select value={form.priority} onChange={(e) => update("priority", e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
          <label className="field">Status<select value={form.status} onChange={(e) => update("status", e.target.value)}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select></label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{task ? "Save changes" : "Create task"} <Plus size={15} /></button></div>
      </form>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onMove }) {
  return (
    <article className="task-card">
      <div className="task-card-top"><span className="task-id">{task.id}</span><button className="card-menu" aria-label="Task actions" onClick={() => onEdit(task)}><MoreHorizontal size={18} /></button></div>
      <button className="task-title-button" onClick={() => onEdit(task)}>{task.title}</button>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-project"><Layers3 size={12} /> {task.project || "General"}</div>
      <div className="task-card-bottom">
        <span className={"priority priority-" + task.priority.toLowerCase()}>{task.priority === "High" ? <ArrowUp size={11} /> : task.priority === "Low" ? <ArrowDown size={11} /> : <Activity size={11} />}{task.priority}</span>
        <span className={"due-date " + (isOverdue(task) ? "overdue" : "")}><CalendarDays size={12} />{dueLabel(task.dueDate)}</span>
      </div>
      <div className="task-card-actions">
        <label className="move-control">Move to <select value={task.status} onChange={(e) => onMove(task.id, e.target.value)} aria-label={"Move " + task.title}>{columns.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}</select><ChevronDown size={12} /></label>
        <button className="quiet-action" onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={13} /></button>
      </div>
    </article>
  );
}

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeView, setActiveView] = useState("board");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [modalTask, setModalTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const text = (task.title + " " + task.description + " " + task.project).toLowerCase();
    return text.includes(query.toLowerCase()) &&
      (statusFilter === "all" || task.status === statusFilter) &&
      (priorityFilter === "all" || task.priority === priorityFilter);
  }), [tasks, query, statusFilter, priorityFilter]);

  const stats = {
    total: tasks.length,
    inProgress: tasks.filter((task) => task.status === "in-progress").length,
    completed: tasks.filter((task) => task.status === "done").length,
    overdue: tasks.filter(isOverdue).length
  };

  function saveTask(form) {
    if (modalTask) {
      setTasks((current) => current.map((item) => item.id === modalTask.id ? { ...item, ...form } : item));
    } else {
      const nextNumber = Math.max(100, ...tasks.map((task) => Number(task.id.replace("TF-", "")) || 0)) + 1;
      setTasks((current) => [{ ...form, id: "TF-" + nextNumber }, ...current]);
    }
    setModalOpen(false);
    setModalTask(null);
  }

  function openCreate() {
    setModalTask(null);
    setModalOpen(true);
  }

  function openEdit(task) {
    setModalTask(task);
    setModalOpen(true);
  }

  function deleteTask(id) {
    if (window.confirm("Delete this task? This action cannot be undone.")) {
      setTasks((current) => current.filter((task) => task.id !== id));
    }
  }

  function moveTask(id, status) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task));
  }

  const viewLabel = activeView === "board" ? "Board view" : "List view";

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <a className="logo" href="#"><span className="logo-symbol"><Command size={18} /></span><span>task<span>flow</span></span></a>
        <div className="workspace-switch"><div className="workspace-avatar">J</div><div><b>Jeshvar's space</b><small>Personal workspace</small></div><ChevronDown size={15} /></div>
        <div className="side-label">WORKSPACE</div>
        <button className={"side-link " + (activeView === "board" ? "selected" : "")} onClick={() => setActiveView("board")}><LayoutDashboard size={17} /> Overview</button>
        <button className={"side-link " + (activeView === "list" ? "selected" : "")} onClick={() => setActiveView("list")}><ListTodo size={17} /> All tasks <span>{tasks.length}</span></button>
        <div className="side-label project-label">PROJECTS</div>
        {[...new Set(tasks.map((task) => task.project || "General"))].slice(0, 5).map((project, index) => <div className="project-link" key={project}><span className={"project-dot dot-" + (index % 4)}></span>{project}</div>)}
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><b>Need a hand?</b><p>Keep your day organized, one task at a time.</p></div><div className="profile-row"><div className="profile-avatar">JV</div><div><b>Jeshvar V</b><small>Free workspace</small></div><MoreHorizontal size={17} /></div></div>
      </aside>

      <main className="main-area">
        <header className="top-header"><div className="breadcrumb">Workspace <span>/</span> <b>{viewLabel}</b></div><div className="header-right"><span className="today-label"><CalendarDays size={14} /> {dateLabel}</span><div className="header-avatar">JV</div></div></header>
        <div className="content-wrap">
          <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={13} /> YOUR PERSONAL WORKSPACE</div><h1>Good work, one step at a time.</h1><p>Here's what's happening with your tasks today.</p></div><button className="primary-button" onClick={openCreate}><Plus size={16} /> New task</button></section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Total tasks</span><span className="stat-icon neutral"><ListTodo size={16} /></span></div><strong>{stats.total}</strong><small>Across your workspace</small></div>
            <div className="stat-card"><div className="stat-top"><span>In progress</span><span className="stat-icon blue"><Activity size={16} /></span></div><strong>{stats.inProgress}</strong><small>Work currently moving</small></div>
            <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green"><Check size={16} /></span></div><strong>{stats.completed}</strong><small>Tasks checked off</small></div>
            <div className="stat-card"><div className="stat-top"><span>Overdue</span><span className="stat-icon orange"><Clock3 size={16} /></span></div><strong>{stats.overdue}</strong><small>Need a date review</small></div>
          </section>

          <section className="board-section">
            <div className="board-heading"><div><h2>{activeView === "board" ? "Your workflow" : "All tasks"}</h2><p>{activeView === "board" ? "Move tasks through each stage as work progresses." : "A complete list of the work in your workspace."}</p></div><div className="view-toggle"><button className={activeView === "board" ? "active" : ""} onClick={() => setActiveView("board")}><Layers3 size={14} /> Board</button><button className={activeView === "list" ? "active" : ""} onClick={() => setActiveView("list")}><ListTodo size={14} /> List</button></div></div>
            <div className="filter-row"><label className="search-field"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." /></label><label className="filter-select"><Filter size={14} /><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{columns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label className="filter-select"><SlidersHorizontal size={14} /><select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}><option value="all">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></label><span className="result-text">{filteredTasks.length} tasks</span></div>

            {activeView === "board" ? <div className="kanban-grid">{columns.map((column) => {
              const columnTasks = filteredTasks.filter((task) => task.status === column.id);
              return <section className="kanban-column" key={column.id}><div className="column-heading"><span className={"column-indicator " + column.tone}></span><b>{column.label}</b><span className="column-count">{columnTasks.length}</span>{column.id === "todo" && <button onClick={openCreate} className="column-add" aria-label="Add task"><Plus size={15} /></button>}</div><div className="column-content">{columnTasks.map((task) => <TaskCard key={task.id} task={task} onEdit={openEdit} onDelete={deleteTask} onMove={moveTask} />)}{columnTasks.length === 0 && <div className="empty-column">No tasks here yet</div>}</div></section>;
            })}</div> : <div className="list-table"><div className="list-header"><span>TASK</span><span>PROJECT</span><span>PRIORITY</span><span>DUE DATE</span><span>STATUS</span><span></span></div>{filteredTasks.map((task) => <div className="list-row" key={task.id}><button className="list-task" onClick={() => openEdit(task)}><b>{task.title}</b><small>{task.id}</small></button><span>{task.project}</span><span className={"priority priority-" + task.priority.toLowerCase()}>{task.priority}</span><span>{dueLabel(task.dueDate)}</span><select value={task.status} onChange={(e) => moveTask(task.id, e.target.value)} aria-label={"Status for " + task.title}>{columns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select><button className="quiet-action" onClick={() => deleteTask(task.id)} aria-label="Delete task"><Trash2 size={14} /></button></div>)}{filteredTasks.length === 0 && <div className="empty-column">No tasks match these filters.</div>}</div>}
          </section>
          <footer className="page-footer"><span>TaskFlow <i>·</i> Keep your workflow moving.</span><span>Personal workspace</span></footer>
        </div>
      </main>

      {modalOpen && <TaskModal task={modalTask} onClose={() => { setModalOpen(false); setModalTask(null); }} onSave={saveTask} />}
    </div>
  );
}

export default App;
