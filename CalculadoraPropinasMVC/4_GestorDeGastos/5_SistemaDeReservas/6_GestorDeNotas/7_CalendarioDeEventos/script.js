// ===================================
// MODELO (Model): Datos, Almacenamiento y Lógica de Fechas
// ===================================

class CalendarModel {
    constructor() {
        // Almacena los eventos, la clave es la fecha 'YYYY-MM-DD'
        this.events = JSON.parse(localStorage.getItem('calendar_events')) || {};
    }

    _commit() {
        // Guarda los datos después de cada cambio
        localStorage.setItem('calendar_events', JSON.stringify(this.events));
    }

    // Formatea una fecha a la clave de almacenamiento (YYYY-MM-DD)
    _formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    addEvent(date, title, description) {
        const dateKey = this._formatDate(date);
        
        // Inicializa el array si no existe
        if (!this.events[dateKey]) {
            this.events[dateKey] = [];
        }
        
        const newEvent = {
            id: Date.now(),
            title,
            description,
        };
        
        this.events[dateKey].push(newEvent);
        this._commit();
    }

    deleteEvent(date, eventId) {
        const dateKey = this._formatDate(date);
        
        if (this.events[dateKey]) {
            this.events[dateKey] = this.events[dateKey].filter(event => event.id !== eventId);
            
            // Si el día se queda sin eventos, borra la clave
            if (this.events[dateKey].length === 0) {
                delete this.events[dateKey];
            }
            this._commit();
            return true;
        }
        return false;
    }

    getEventsForDate(date) {
        const dateKey = this._formatDate(date);
        return this.events[dateKey] || [];
    }
    
    // Obtiene todos los eventos de un mes (útil para marcadores visuales)
    getEventsForMonth(year, month) {
        const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
        const monthlyEvents = {};
        
        for (const dateKey in this.events) {
            if (dateKey.startsWith(monthKey)) {
                monthlyEvents[dateKey] = this.events[dateKey];
            }
        }
        return monthlyEvents;
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class CalendarView {
    constructor() {
        this.monthYearDisplay = this.getElement('#month-year-display');
        this.daysContainer = this.getElement('#days-container');
        this.prevButton = this.getElement('#prev-month');
        this.nextButton = this.getElement('#next-month');
        
        this.selectedDateDisplay = this.getElement('#selected-date-display');
        this.eventList = this.getElement('#event-list');
        this.eventForm = this.getElement('#event-form');
        this.titleInput = this.getElement('#event-title');
        this.descriptionInput = this.getElement('#event-description');
        this.showFormButton = this.getElement('#show-form-button');
        this.cancelFormButton = this.getElement('#cancel-form');
        
        this.selectedDate = null;
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    // Renderiza la cuadrícula del calendario y el encabezado
    renderCalendar(year, month, daysInMonth, firstDayOfWeek, monthlyEvents, eventHandler) {
        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        this.monthYearDisplay.textContent = `${monthNames[month]} ${year}`;

        this.daysContainer.innerHTML = '';
        
        // Celdas vacías iniciales (relleno para que el día 1 caiga en el lugar correcto)
        for (let i = 0; i < firstDayOfWeek; i++) {
            this.daysContainer.appendChild(this.createElement('div', 'day-cell empty-cell'));
        }

        // Celdas de los días del mes
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            const cell = this.createElement('div', 'day-cell current-month');
            cell.textContent = day;
            cell.dataset.date = dateKey;
            
            if (dateKey === todayKey) {
                cell.classList.add('today');
            }
            
            // Marca el día seleccionado
            if (this.selectedDate && dateKey === this.selectedDate) {
                cell.classList.add('selected-day');
            }

            // Añadir marcador de evento si hay eventos
            if (monthlyEvents[dateKey] && monthlyEvents[dateKey].length > 0) {
                const eventMarker = this.createElement('span', 'event-marker');
                cell.appendChild(eventMarker);
            }
            
            // Asigna el evento de clic al controlador
            cell.addEventListener('click', () => eventHandler(date));
            this.daysContainer.appendChild(cell);
        }
    }
    
    // Muestra los eventos de un día específico
    displayEvents(date, events, deleteHandler) {
        this.selectedDate = this._formatDateKey(date);
        
        const dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
        this.selectedDateDisplay.textContent = `${dayNames[date.getDay()]}, ${date.getDate()}`;
        
        this.eventList.innerHTML = '';
        
        if (events.length === 0) {
            this.eventList.innerHTML = '<p>No hay eventos programados para este día.</p>';
        } else {
            events.forEach(event => {
                const div = this.createElement('div', 'event-item');
                div.innerHTML = `
                    <h4>${event.title}</h4>
                    <p>${event.description}</p>
                    <button class="delete-event" data-id="${event.id}">X</button>
                `;
                
                // Bindea el botón de eliminar
                const deleteBtn = div.querySelector('.delete-event');
                deleteBtn.addEventListener('click', () => deleteHandler(event.id));
                
                this.eventList.appendChild(div);
            });
        }
        
        // Asegura que el día seleccionado se destaque
        document.querySelectorAll('.day-cell').forEach(cell => {
            cell.classList.remove('selected-day');
            if (cell.dataset.date === this.selectedDate) {
                cell.classList.add('selected-day');
            }
        });
        
        this.hideForm();
    }
    
    // Muestra u oculta el formulario de adición
    showForm() {
        this.eventForm.classList.remove('hidden');
        this.showFormButton.classList.add('hidden');
    }
    
    hideForm() {
        this.eventForm.classList.add('hidden');
        this.showFormButton.classList.remove('hidden');
        this.eventForm.reset();
    }
    
    // Devuelve la clave YYYY-MM-DD para el día seleccionado
    getSelectedDateKey() {
        return this.selectedDate;
    }
    
    _formatDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // Bindea la navegación de mes
    bindMonthNavigation(prevHandler, nextHandler) {
        this.prevButton.addEventListener('click', prevHandler);
        this.nextButton.addEventListener('click', nextHandler);
    }
    
    // Bindea la adición de evento desde el formulario
    bindAddEvent(handler) {
        this.showFormButton.addEventListener('click', () => this.showForm());
        this.cancelFormButton.addEventListener('click', () => this.hideForm());
        
        this.eventForm.addEventListener('submit', event => {
            event.preventDefault();
            
            const title = this.titleInput.value.trim();
            const description = this.descriptionInput.value.trim();
            
            if (this.selectedDate && title) {
                const parts = this.selectedDate.split('-');
                // Crea un objeto Date usando la clave YYYY-MM-DD
                const dateObj = new Date(parts[0], parts[1] - 1, parts[2]); 
                handler(dateObj, title, description);
            }
            this.hideForm();
        });
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo y Coordinación
// ===================================

class CalendarController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        
        // Estado del calendario (fecha que se está visualizando)
        this.currentDate = new Date(); 
        
        // Bindea la navegación de la Vista a los manejadores del Controlador
        this.view.bindMonthNavigation(this.handlePrevMonth, this.handleNextMonth);
        this.view.bindAddEvent(this.handleAddEvent);

        // Renderiza el mes actual y selecciona el día de hoy por defecto
        this.updateView();
        this.handleDateSelection(new Date()); 
    }

    // Lógica para obtener las variables necesarias para renderizar el calendario
    getCalendarData(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        
        // 1. Días en el mes (el día 0 del mes siguiente es el último día del mes actual)
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // 2. Día de la semana en que cae el día 1 (0=Domingo, 6=Sábado)
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        
        // 3. Eventos del mes (del Modelo)
        const monthlyEvents = this.model.getEventsForMonth(year, month);
        
        return { year, month, daysInMonth, firstDayOfWeek, monthlyEvents };
    }

    // Método principal para actualizar la cuadrícula del calendario
    updateView = () => {
        const data = this.getCalendarData(this.currentDate);
        this.view.renderCalendar(
            data.year, 
            data.month, 
            data.daysInMonth, 
            data.firstDayOfWeek, 
            data.monthlyEvents, 
            this.handleDateSelection // Pasa la función para manejar la selección de día
        );
    }
    
    // Actualiza la vista de eventos del día seleccionado
    updateDayEventsView(date) {
        const events = this.model.getEventsForDate(date);
        // Pasa el manejador de eliminar a la Vista
        this.view.displayEvents(date, events, this.handleDeleteEvent); 
    }

    // Manejador para cambiar de mes
    handlePrevMonth = () => {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.updateView();
        this.view.bindResetForm();
    }
    
    // Manejador para cambiar de mes
    handleNextMonth = () => {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.updateView();
        this.view.bindResetForm();
    }

    // Manejador cuando el usuario hace clic en un día (de la Vista)
    handleDateSelection = (date) => {
        // Asegura que el estado interno del controlador se actualice
        this.currentDate = date; 
        
        // Actualiza la Vista de eventos (lista de eventos y resalte)
        this.updateDayEventsView(date); 
    }

    // Manejador para agregar un evento (del formulario de la Vista)
    handleAddEvent = (date, title, description) => {
        // 1. Llama al MÉTODO DEL MODELO para guardar el evento
        this.model.addEvent(date, title, description);
        
        // 2. Actualiza la cuadrícula (para mostrar el marcador de evento)
        this.updateView(); 
        
        // 3. Actualiza la lista de eventos del día
        this.updateDayEventsView(date); 
    }
    
    // Manejador para eliminar un evento (del botón en la Vista)
    handleDeleteEvent = (eventId) => {
        // La fecha seleccionada se almacena en la Vista, pero la necesitamos aquí para el Modelo
        const dateKey = this.view.getSelectedDateKey();
        const parts = dateKey.split('-');
        const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);

        // 1. Llama al MÉTODO DEL MODELO para eliminar
        this.model.deleteEvent(dateObj, eventId);
        
        // 2. Actualiza la cuadrícula (para quitar el marcador si es el último)
        this.updateView(); 
        
        // 3. Actualiza la lista de eventos del día
        this.updateDayEventsView(dateObj); 
    }
}

// Inicialización de la aplicación MVC
const app = new CalendarController(new CalendarModel(), new CalendarView());