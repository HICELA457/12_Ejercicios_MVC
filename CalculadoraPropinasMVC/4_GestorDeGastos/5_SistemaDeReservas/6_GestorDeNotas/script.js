// ===================================
// MODELO (Model): Datos, Almacenamiento y Lógica de Búsqueda
// ===================================

class NoteModel {
    constructor() {
        // Carga las notas del almacenamiento local
        this.notes = JSON.parse(localStorage.getItem('notes')) || [];
    }

    _commit() {
        // Guarda los datos después de cada cambio
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    addNote(title, content, category) {
        const newNote = {
            id: Date.now(),
            title,
            content,
            category,
            timestamp: new Date().toLocaleString()
        };
        this.notes.unshift(newNote); // Añade al inicio para que las nuevas aparezcan primero
        this._commit();
    }

    deleteNote(id) {
        this.notes = this.notes.filter(note => note.id !== id);
        this._commit();
    }
    
    // Lógica de negocio: Filtra y busca las notas
    filterNotes(searchTerm = '', categoryFilter = '') {
        const lowerSearchTerm = searchTerm.toLowerCase().trim();
        
        return this.notes.filter(note => {
            // 1. Filtro por Categoría
            const matchesCategory = !categoryFilter || note.category === categoryFilter;

            // 2. Filtro por Término de Búsqueda (en título o contenido)
            const matchesSearch = !lowerSearchTerm || 
                                  note.title.toLowerCase().includes(lowerSearchTerm) ||
                                  note.content.toLowerCase().includes(lowerSearchTerm);

            return matchesCategory && matchesSearch;
        });
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class NoteView {
    constructor() {
        // Elementos de entrada y formulario
        this.form = this.getElement('#note-form');
        this.titleInput = this.getElement('#note-title');
        this.contentInput = this.getElement('#note-content');
        this.categorySelect = this.getElement('#note-category');
        
        // Elementos de búsqueda y filtrado
        this.searchInput = this.getElement('#search-input');
        this.filterSelect = this.getElement('#filter-category');

        // Elemento de salida
        this.noteList = this.getElement('#note-list');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    // Renderiza la lista de notas
    displayNotes(notes) {
        this.noteList.innerHTML = ''; // Limpia la lista
        
        if (notes.length === 0) {
            this.noteList.innerHTML = '<p>No hay notas que coincidan con los criterios de búsqueda o filtro.</p>';
            return;
        }

        notes.forEach(note => {
            const div = this.createElement('div', 'note-item');
            div.id = note.id;
            
            div.innerHTML = `
                <span class="category-tag">${note.category}</span>
                <h3>${note.title}</h3>
                <p>${note.content}</p>
                <small>Creada: ${note.timestamp}</small>
                <button class="delete-button" data-id="${note.id}">X</button>
            `;
            
            this.noteList.appendChild(div);
        });
    }

    // Define el listener para agregar una nota
    bindAddNote(handler) {
        this.form.addEventListener('submit', event => {
            event.preventDefault();

            const title = this.titleInput.value.trim();
            const content = this.contentInput.value.trim();
            const category = this.categorySelect.value;
            
            if (title && content && category) {
                // Llama al Controlador con los datos
                handler(title, content, category);
                // Limpia el formulario
                this.form.reset();
                this.categorySelect.value = ''; 
            }
        });
    }
    
    // Define el listener para eliminar una nota
    bindDeleteNote(handler) {
        this.noteList.addEventListener('click', event => {
            if (event.target.className === 'delete-button') {
                const id = parseInt(event.target.dataset.id);
                // Llama al Controlador con el ID
                handler(id);
            }
        });
    }
    
    // Define el listener para la búsqueda y filtrado
    bindFilter(handler) {
        // Se ejecuta cuando el usuario escribe en la búsqueda
        this.searchInput.addEventListener('input', handler); 
        // Se ejecuta cuando el usuario cambia la categoría
        this.filterSelect.addEventListener('change', handler); 
    }
    
    // Obtiene los criterios de filtrado actuales de la Vista
    getFilterCriteria() {
        return {
            searchTerm: this.searchInput.value,
            categoryFilter: this.filterSelect.value,
        };
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo de Notas y Búsqueda
// ===================================

class NoteController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Vincula los métodos del Controlador a los eventos de la Vista
        this.view.bindAddNote(this.handleAddNote);
        this.view.bindDeleteNote(this.handleDeleteNote);
        this.view.bindFilter(this.handleFilter); // Un solo manejador para input y select

        // Renderiza la vista inicial (sin filtros)
        this.updateView();
    }

    // Método principal para actualizar la Vista
    updateView = (notesToDisplay = this.model.notes) => {
        // Le pide a la Vista que muestre la lista de notas proporcionada
        this.view.displayNotes(notesToDisplay);
    }

    // Manejador para agregar nota
    handleAddNote = (title, content, category) => {
        // Llama al MÉTODO DEL MODELO
        this.model.addNote(title, content, category);
        // Actualiza la Vista (muestra todas las notas sin filtrar)
        this.updateView(); 
    }

    // Manejador para eliminar nota
    handleDeleteNote = (id) => {
        // Llama al MÉTODO DEL MODELO
        this.model.deleteNote(id);
        // Aplica el filtro actual antes de actualizar la Vista
        this.handleFilter(); 
    }
    
    // Manejador para la búsqueda/filtrado
    handleFilter = () => {
        // 1. Obtiene los criterios de búsqueda y filtrado de la Vista
        const criteria = this.view.getFilterCriteria();
        
        // 2. Llama al MÉTODO DEL MODELO para obtener la lista filtrada
        const filteredNotes = this.model.filterNotes(
            criteria.searchTerm, 
            criteria.categoryFilter
        );
        
        // 3. Actualiza la Vista con la lista filtrada
        this.updateView(filteredNotes);
    }
}

// Inicialización de la aplicación MVC
const app = new NoteController(new NoteModel(), new NoteView());