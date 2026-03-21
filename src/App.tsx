import { useEffect, useState } from "react";

type Priority = "Urgente" | "Moyenne" | "Basse";

type Todo = {
  id: number;
  text: string;
  priority: Priority;
  completed: boolean; // ✅ nouveau champ
};

function App() {
  const [input, setInput] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("Moyenne");
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [filter, setFilter] = useState<Priority | "Tous">("Tous");

  // ✅ états pour la modification
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>("");
  const [editPriority, setEditPriority] = useState<Priority>("Moyenne");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const priorities: Priority[] = ["Urgente", "Moyenne", "Basse"];

  // ✅ couleur selon la priorité
  const priorityColor: Record<Priority, string> = {
    Urgente: "text-error",
    Moyenne: "text-warning",
    Basse: "text-success",
  };

  function addTodo() {
    if (input.trim() === "") return;
    const newTodo: Todo = {
      id: Date.now(),
      text: input.trim(),
      priority,
      completed: false, // ✅ non cochée par défaut
    };
    setTodos([newTodo, ...todos]);
    setInput("");
  }

  // ✅ cocher / décocher une tâche
  function toggleTodo(id: number) {
    setTodos(todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  }

  // ✅ supprimer une tâche
  function deleteTodo(id: number) {
    setTodos(todos.filter((todo) => todo.id !== id));
  }

  // ✅ ouvrir le mode édition
  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditText(todo.text);
    setEditPriority(todo.priority);
  }

  // ✅ sauvegarder la modification
  function saveEdit(id: number) {
    if (editText.trim() === "") return;
    setTodos(todos.map((todo) =>
      todo.id === id
        ? { ...todo, text: editText.trim(), priority: editPriority }
        : todo
    ));
    setEditingId(null);
  }

  // ✅ annuler la modification
  function cancelEdit() {
    setEditingId(null);
  }

  const filteredTodos: Todo[] =
    filter === "Tous" ? todos : todos.filter((todo) => todo.priority === filter);

  return (
    <div className="flex justify-center">
      <div className="w-2/3 flex flex-col gap-4 my-15 bg-base-300 p-5 rounded-2xl">

        {/* Champ d'ajout */}
        <div className="flex gap-4">
          <input
            value={input}
            type="text"
            className="input w-full"
            placeholder="Ajouter une tâche"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <select
            value={priority}
            className="select w-full"
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={addTodo}>
            Ajouter
          </button>
        </div>

        {/* Boutons de filtre */}
        <div className="flex flex-wrap gap-4">
          <button
            className={`btn btn-soft ${filter === "Tous" ? "btn-primary" : ""}`}
            onClick={() => setFilter("Tous")}
          >
            Tous
          </button>
          {priorities.map((p) => (
            <button
              key={p}
              className={`btn btn-soft ${filter === p ? "btn-primary" : ""}`}
              onClick={() => setFilter(p)}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Liste des tâches */}
        {filteredTodos.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 bg-base-100 p-3 rounded-xl"
              >
                {editingId === todo.id ? (
                  // ✅ Mode édition
                  <>
                    <input
                      className="input input-sm flex-1"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(todo.id);
                        if (e.key === "Escape") cancelEdit();
                      }}
                      autoFocus
                    />
                    <select
                      className="select select-sm"
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value as Priority)}
                    >
                      {priorities.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => saveEdit(todo.id)}
                    >
                      ✓
                    </button>
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={cancelEdit}
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  // ✅ Mode normal
                  <>
                    <input
                      type="checkbox"
                      className="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                    />
                    <span
                      className={`flex-1 ${todo.completed ? "line-through opacity-50" : ""}`}
                    >
                      {todo.text}
                    </span>
                    <span className={`text-sm font-semibold ${priorityColor[todo.priority]}`}>
                      {todo.priority}
                    </span>
                    <button
                      className="btn btn-sm btn-ghost"
                      onClick={() => startEditing(todo)}
                    >
                      ✏️
                    </button>
                    <button
                      className="btn btn-sm btn-ghost text-error"
                      onClick={() => deleteTodo(todo.id)}
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center opacity-50 py-6">Aucune tâche trouvée.</div>
        )}

      </div>
    </div>
  );
}

export default App;