// ===================================
// MODELO (Model): Disponibilidad y Datos
// ===================================

class BookingModel {
    constructor() {
        // Slots predefinidos (simulando datos de backend)
        const initialSlots = [
            { id: 1, time: '10:00 AM', isAvailable: true, bookedBy: null },
            { id: 2, time: '11:00 AM', isAvailable: true, bookedBy: null },
            { id: 3, time: '02:00 PM', isAvailable: true, bookedBy: null },
            { id: 4, time: '03:00 PM', isAvailable: true, bookedBy: null },
            { id: 5, time: '04:00 PM', isAvailable: true, bookedBy: null },
        ];
        
        // Carga los slots del almacenamiento local o usa los iniciales
        this.slots = JSON.parse(localStorage.getItem('booking_slots')) || initialSlots;
    }

    _commit() {
        // Guarda los datos en el almacenamiento local después de cada cambio
        localStorage.setItem('booking_slots', JSON.stringify(this.slots));
    }

    getSlots() {
        return this.slots;
    }

    // Lógica de negocio: Intenta reservar un slot
    bookSlot(slotId, userName, userEmail) {
        const slot = this.slots.find(s => s.id === slotId);

        if (slot && slot.isAvailable) {
            slot.isAvailable = false;
            slot.bookedBy = { name: userName, email: userEmail, timestamp: Date.now() };
            this._commit();
            return { success: true, message: `Reserva exitosa para las ${slot.time} con ${userName}.` };
        } else {
            return { success: false, message: 'El slot ya no está disponible.' };
        }
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class BookingView {
    constructor() {
        this.slotList = this.getElement('#slot-list');
        this.messageArea = this.getElement('#message-area');
        this.bookingFormContainer = this.getElement('#booking-form-container');
        this.bookingForm = this.getElement('#booking-form');
        this.slotIdInput = this.getElement('#slot-id-input');
        this.selectedSlotDisplay = this.getElement('#selected-slot-display');
        this.userNameInput = this.getElement('#user-name');
        this.userEmailInput = this.getElement('#user-email');
        
        this.bindResetForm();
    }

    getElement(selector) {
        return document.querySelector(selector);
    }
    
    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    // Renderiza la lista completa de slots basada en el Modelo
    displaySlots(slots, handler) {
        this.slotList.innerHTML = '';
        
        if (slots.length === 0) {
            this.slotList.innerHTML = '<p>No hay slots disponibles por hoy.</p>';
            return;
        }

        slots.forEach(slot => {
            const li = this.createElement('li', 'slot-item');
            li.id = `slot-${slot.id}`;
            
            const timeStrong = this.createElement('strong');
            timeStrong.textContent = slot.time;
            li.appendChild(timeStrong);
            
            if (slot.isAvailable) {
                const button = this.createElement('button');
                button.textContent = 'Reservar';
                button.dataset.id = slot.id;
                button.addEventListener('click', () => handler(slot.id, slot.time)); // Llama al controlador
                li.appendChild(button);
            } else {
                li.classList.add('booked');
                const p = this.createElement('p');
                p.textContent = `Reservado por: ${slot.bookedBy.name}`;
                li.appendChild(p);
            }

            this.slotList.appendChild(li);
        });
    }
    
    // Muestra el formulario para un slot específico
    showBookingForm(slotId, slotTime) {
        this.slotIdInput.value = slotId;
        this.selectedSlotDisplay.textContent = slotTime;
        this.bookingFormContainer.classList.remove('hidden');
        this.messageArea.innerHTML = '';
        this.messageArea.classList = '';
    }

    // Muestra mensajes de confirmación o error
    displayMessage(success, message) {
        this.messageArea.textContent = message;
        this.messageArea.classList = success ? 'success' : 'error';
        this.bookingFormContainer.classList.add('hidden');
    }
    
    // Define el listener para confirmar el formulario de reserva
    bindConfirmBooking(handler) {
        this.bookingForm.addEventListener('submit', event => {
            event.preventDefault();
            
            const slotId = parseInt(this.slotIdInput.value);
            const userName = this.userNameInput.value.trim();
            const userEmail = this.userEmailInput.value.trim();

            if (userName && userEmail) {
                // Llama al Controlador con los datos de la reserva
                handler(slotId, userName, userEmail);
            }
        });
    }
    
    bindResetForm() {
        this.bookingFormContainer.classList.add('hidden');
        this.bookingForm.reset();
        this.slotIdInput.value = '';
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo de Reserva
// ===================================

class BookingController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Bindea los métodos de la Vista a los métodos del Controlador
        this.view.bindConfirmBooking(this.handleConfirmBooking);
        
        // El renderizado inicial incluye el bindeo de los botones de reservar
        this.updateView();
    }

    // Método principal para actualizar la Vista con los datos del Modelo
    updateView = () => {
        const slots = this.model.getSlots();
        // Pasa un manejador de eventos a la Vista para que pueda mostrar el formulario de reserva
        this.view.displaySlots(slots, this.handleSlotSelection); 
    }

    // Manejador que recibe la selección de slot desde la Vista
    handleSlotSelection = (slotId, slotTime) => {
        this.view.showBookingForm(slotId, slotTime);
    }

    // Manejador que recibe la confirmación del formulario de reserva desde la Vista
    handleConfirmBooking = (slotId, userName, userEmail) => {
        // 1. Llama al MÉTODO DEL MODELO para procesar la lógica de negocio
        const result = this.model.bookSlot(slotId, userName, userEmail);

        // 2. Le pide a la Vista que muestre el resultado de la operación
        this.view.displayMessage(result.success, result.message);

        // 3. Actualiza la Vista para reflejar los nuevos datos del Modelo (slots)
        this.updateView();
    }
}

// Inicialización de la aplicación MVC
const app = new BookingController(new BookingModel(), new BookingView());