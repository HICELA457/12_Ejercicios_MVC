// ===================================
// MODELO (Model): Estado y Lógica de Tiempo
// ===================================

class StopwatchModel {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0; // Tiempo transcurrido en milisegundos
        this.isRunning = false;
        this.laps = []; // Almacena los tiempos de vuelta
    }

    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.isRunning = true;
            return true;
        }
        return false;
    }

    stop() {
        if (this.isRunning) {
            this.elapsedTime = Date.now() - this.startTime;
            this.isRunning = false;
            return true;
        }
        return false;
    }

    reset() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.laps = [];
        this.isRunning = false;
    }

    // Actualiza el tiempo transcurrido
    updateTime() {
        if (this.isRunning) {
            this.elapsedTime = Date.now() - this.startTime;
        }
    }
    
    // Lógica para registrar un tiempo de vuelta
    lap() {
        if (!this.isRunning) return false;
        
        const currentLapTime = this.elapsedTime;
        
        let lapDuration;
        if (this.laps.length === 0) {
            // Primera vuelta
            lapDuration = currentLapTime;
        } else {
            // Duración entre esta vuelta y la anterior
            const lastLapTime = this.laps.reduce((sum, lap) => sum + lap.durationMs, 0);
            lapDuration = currentLapTime - lastLapTime;
        }
        
        this.laps.unshift({ 
            lapNumber: this.laps.length + 1,
            timeMs: currentLapTime,
            durationMs: lapDuration 
        });
        
        return true;
    }

    // Formatea un valor de tiempo (en ms) a Min:Sec.Ms
    formatTime(ms) {
        const totalMs = ms;
        const milliseconds = String(Math.floor((totalMs % 1000) / 10)).padStart(2, '0');
        const totalSeconds = Math.floor(totalMs / 1000);
        const seconds = String(totalSeconds % 60).padStart(2, '0');
        const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');

        return { minutes, seconds, milliseconds, fullTime: `${minutes}:${seconds}.${milliseconds}` };
    }
    
    getCurrentTime() {
        return this.formatTime(this.elapsedTime);
    }
    
    getLaps() {
        // Devuelve las vueltas formateadas para la Vista
        return this.laps.map(lap => ({
            number: lap.lapNumber,
            totalTime: this.formatTime(lap.timeMs).fullTime,
            durationTime: this.formatTime(lap.durationMs).fullTime
        }));
    }
}

// ===================================
// VISTA (View): Interfaz y Display
// ===================================

class StopwatchView {
    constructor() {
        this.displayMin = this.getElement('#display-min');
        this.displaySec = this.getElement('#display-sec');
        this.displayMs = this.getElement('#display-ms');
        this.mainButton = this.getElement('#main-button');
        this.secondaryButton = this.getElement('#secondary-button');
        this.lapList = this.getElement('#lap-list');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    // Actualiza el display principal del cronómetro
    updateDisplay({ minutes, seconds, milliseconds }) {
        this.displayMin.textContent = minutes;
        this.displaySec.textContent = seconds;
        this.displayMs.textContent = milliseconds;
    }
    
    // Actualiza el estado de los botones (Start/Stop, Lap/Reset)
    updateControls(isRunning) {
        if (isRunning) {
            // Estado Corriendo
            this.mainButton.textContent = 'Stop';
            this.mainButton.classList.add('running');
            
            this.secondaryButton.textContent = 'Lap';
            this.secondaryButton.disabled = false;
        } else {
            // Estado Pausado o Detenido
            this.mainButton.textContent = 'Start';
            this.mainButton.classList.remove('running');
            
            // Si el tiempo está en 0, el botón es Lap. Si tiene tiempo, es Reset.
            const hasTime = (this.displayMin.textContent !== '00' || this.displaySec.textContent !== '00' || this.displayMs.textContent !== '00');
            
            this.secondaryButton.textContent = hasTime ? 'Reset' : 'Lap';
            this.secondaryButton.disabled = !hasTime;
        }
    }
    
    // Renderiza la lista de vueltas
    renderLaps(laps) {
        this.lapList.innerHTML = '';
        if (laps.length === 0) return;
        
        laps.forEach(lap => {
            const listItem = this.createElement('li');
            listItem.innerHTML = `
                <span>Vuelta ${lap.number}</span>
                <span>${lap.totalTime}</span>
                <span class="lap-time">(${lap.durationTime})</span>
            `;
            this.lapList.appendChild(listItem);
        });
    }

    // Bindea los botones al Controlador
    bindMainButton(handler) {
        this.mainButton.addEventListener('click', handler);
    }

    bindSecondaryButton(handler) {
        this.secondaryButton.addEventListener('click', handler);
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo y Ticks
// ===================================

class StopwatchController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.timerInterval = null;

        // Bindea los eventos de la Vista
        this.view.bindMainButton(this.handleMainButtonClick);
        this.view.bindSecondaryButton(this.handleSecondaryButtonClick);

        // Inicializa la Vista
        this.view.updateDisplay(this.model.getCurrentTime());
        this.view.updateControls(this.model.isRunning);
    }

    // Inicia el bucle de actualización del tiempo
    startTimer() {
        if (!this.timerInterval) {
            // Ejecuta el método update en el modelo y refresca la vista cada 10ms
            this.timerInterval = setInterval(this.updateView, 10);
        }
    }

    // Detiene el bucle de actualización del tiempo
    stopTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
    }
    
    // Método que se llama en cada "tick" para sincronizar Modelo y Vista
    updateView = () => {
        this.model.updateTime();
        this.view.updateDisplay(this.model.getCurrentTime());
        // Se asegura de que los botones reflejen el estado actual (por si se necesita cambiar de Lap a Reset)
        this.view.updateControls(this.model.isRunning); 
    }

    // Manejador del botón Start/Stop
    handleMainButtonClick = () => {
        if (this.model.isRunning) {
            // Acción: Stop
            this.model.stop();
            this.stopTimer();
        } else {
            // Acción: Start
            this.model.start();
            this.startTimer();
        }
        this.view.updateControls(this.model.isRunning);
    }

    // Manejador del botón Lap/Reset
    handleSecondaryButtonClick = () => {
        const action = this.view.secondaryButton.textContent;
        
        if (action === 'Lap') {
            // Acción: Lap
            this.model.lap();
            this.view.renderLaps(this.model.getLaps());
        } else if (action === 'Reset') {
            // Acción: Reset
            this.stopTimer();
            this.model.reset();
            this.view.updateDisplay(this.model.getCurrentTime());
            this.view.renderLaps(this.model.getLaps());
        }
        this.view.updateControls(this.model.isRunning);
    }
}

// Inicialización de la aplicación MVC
const app = new StopwatchController(new StopwatchModel(), new StopwatchView());