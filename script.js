// ===================================
// MODELO (Model): Datos y Lógica
// ===================================

class TaskModel {
    constructor() {
        // Inicializa la lista de tareas (simula una base de datos local)
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    }

    // Método para guardar el estado
    _commit(tasks) {
        this.tasks = tasks;
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    addTask(text) {
        const task = {
            id: Date.now(),
            text: text,
            complete: false,
        };
        // Lógica de negocio: agregar la nueva tarea
        this._commit([...this.tasks, task]);
    }

    deleteTask(id) {
        // Lógica de negocio: filtrar para eliminar la tarea
        const tasks = this.tasks.filter(task => task.id !== id);
        this._commit(tasks);
    }

    toggleTask(id) {
        // Lógica de negocio: cambiar el estado de la tarea (completada/pendiente)
        const tasks = this.tasks.map(task =>
            task.id === id ? { ...task, complete: !task.complete } : task
        );
        this._commit(tasks);
    }
}


// ===================================
// VISTA (View): Interfaz de Usuario
// ===================================

class TaskView {
    constructor() {
        this.app = this.getElement('#root');
        this.form = this.getElement('#task-form');
        this.input = this.getElement('#task-input');
        this.taskList = this.getElement('#task-list');

        this._temporaryTaskText = '';
        this._initLocalListeners();
    }

    // Métodos utilitarios
    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    // Dibuja la lista de tareas completa
    displayTasks(tasks) {
        // Limpia la lista antes de redibujar
        while (this.taskList.firstChild) {
            this.taskList.removeChild(this.taskList.firstChild);
        }

        if (tasks.length === 0) {
            const p = this.createElement('p');
            p.textContent = '¡No hay tareas pendientes! Agrega una.';
            this.taskList.append(p);
        } else {
            tasks.forEach(task => {
                const li = this.createElement('li', 'task');
                li.id = task.id;
                
                const checkbox = this.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = task.complete;

                const span = this.createElement('span');
                span.textContent = task.text;
                if (task.complete) {
                    span.style.textDecoration = 'line-through';
                }

                const deleteButton = this.createElement('button', 'delete');
                deleteButton.textContent = 'Eliminar';
                deleteButton.dataset.id = task.id;

                li.append(checkbox, span, deleteButton);
                this.taskList.append(li);
            });
        }
    }

    // Define los listeners de la vista que LUEGO llamarán al Controlador
    bindAdd(handler) {
        this.form.addEventListener('submit', event => {
            event.preventDefault();
            if (this._temporaryTaskText) {
                // Llama al Controlador (handler)
                handler(this._temporaryTaskText); 
                this._resetInput();
            }
        });
    }

    bindDelete(handler) {
        this.taskList.addEventListener('click', event => {
            if (event.target.className === 'delete') {
                const id = parseInt(event.target.dataset.id);
                // Llama al Controlador (handler)
                handler(id);
            }
        });
    }

    bindToggle(handler) {
        this.taskList.addEventListener('change', event => {
            if (event.target.type === 'checkbox') {
                const id = parseInt(event.target.parentNode.id);
                // Llama al Controlador (handler)
                handler(id);
            }
        });
    }

    _initLocalListeners() {
        this.input.addEventListener('change', event => {
            this._temporaryTaskText = event.target.value;
        });
    }

    _resetInput() {
        this.input.value = '';
        this._temporaryTaskText = '';
    }
}


// ===================================
// CONTROLADOR (Controller): Intermediario
// ===================================

class TaskController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // 1. Vincula los métodos del Controlador a los eventos de la Vista.
        this.view.bindAdd(this.handleAdd);
        this.view.bindDelete(this.handleDelete);
        this.view.bindToggle(this.handleToggle);

        // 2. Renderiza la vista inicial
        this.onTaskListChanged(this.model.tasks);
    }

    // Función de callback que se ejecuta cuando el Modelo cambia (en este caso, después de cada acción)
    onTaskListChanged = (tasks) => {
        // Le dice a la Vista que se actualice con los nuevos datos del Modelo
        this.view.displayTasks(tasks); 
    }

    // Manejador para agregar tarea
    handleAdd = (taskText) => {
        // Llama al MÉTODO DEL MODELO para cambiar los datos
        this.model.addTask(taskText);
        this.onTaskListChanged(this.model.tasks); 
    }

    // Manejador para eliminar tarea
    handleDelete = (id) => {
        // Llama al MÉTODO DEL MODELO para cambiar los datos
        this.model.deleteTask(id);
        this.onTaskListChanged(this.model.tasks); 
    }
    
    // Manejador para marcar tarea
    handleToggle = (id) => {
        // Llama al MÉTODO DEL MODELO para cambiar los datos
        this.model.toggleTask(id);
        this.onTaskListChanged(this.model.tasks); 
    }
}

// Inicialización: Crea instancias del Modelo, la Vista, y las conecta a través del Controlador.
const app = new TaskController(new TaskModel(), new TaskView());