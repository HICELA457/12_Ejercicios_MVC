// ===================================
// MODELO (Model): Lógica de Cálculo
// ===================================

class TipModel {
    // Almacena el estado inicial de los resultados
    constructor() {
        this.tipAmount = 0;
        this.totalAmount = 0;
    }

    // Lógica principal: calcula la propina y el total
    calculateTip(billAmount, tipPercentage) {
        // Asegura que los valores sean números
        const amount = parseFloat(billAmount);
        const percentage = parseFloat(tipPercentage);

        if (isNaN(amount) || amount <= 0) {
            this.tipAmount = 0;
            this.totalAmount = 0;
        } else {
            const tip = amount * (percentage / 100);
            this.tipAmount = tip;
            this.totalAmount = amount + tip;
        }
    }
}

// ===================================
// VISTA (View): Interfaz de Usuario
// ===================================

class TipView {
    constructor() {
        // Elementos de la interfaz (inputs)
        this.billInput = this.getElement('#bill-amount');
        this.percentageRange = this.getElement('#tip-percentage');
        this.percentageOutput = this.getElement('#percentage-output');
        this.calculateButton = this.getElement('#calculate-button');

        // Elementos de la interfaz (outputs)
        this.tipOutput = this.getElement('#tip-amount');
        this.totalOutput = this.getElement('#total-amount');

        // Inicializa el valor del slider al cargar la página
        this.percentageOutput.textContent = `${this.percentageRange.value}%`;
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    // Muestra los resultados obtenidos del Modelo
    displayResults(tipAmount, totalAmount) {
        this.tipOutput.textContent = `$${tipAmount.toFixed(2)}`;
        this.totalOutput.textContent = `$${totalAmount.toFixed(2)}`;
    }
    
    // Escucha el cambio en el rango y actualiza el texto en la Vista
    bindPercentageChange() {
        this.percentageRange.addEventListener('input', () => {
            this.percentageOutput.textContent = `${this.percentageRange.value}%`;
        });
    }

    // Define el listener que llama al Controlador
    bindCalculate(handler) {
        // El cálculo se activa al hacer clic en el botón
        this.calculateButton.addEventListener('click', () => {
            const billAmount = this.billInput.value;
            const tipPercentage = this.percentageRange.value;

            // Llama al Controlador con los datos de la Vista
            handler(billAmount, tipPercentage);
        });
        
        // También se puede activar al cambiar el monto de la cuenta
        this.billInput.addEventListener('change', () => {
             this.calculateButton.click();
        });
    }
}

// ===================================
// CONTROLADOR (Controller): Intermediario
// ===================================

class TipController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Vincula el método de cálculo del Controlador a la acción de la Vista
        this.view.bindCalculate(this.handleCalculate);
        
        // Vincula el manejo de eventos del slider en la Vista
        this.view.bindPercentageChange();

        // Muestra los resultados iniciales
        this.onModelChange();
    }

    // Callback que se llama cuando el Modelo se actualiza (o para inicializar)
    onModelChange = () => {
        // Le dice a la Vista que se actualice con los datos del Modelo
        this.view.displayResults(this.model.tipAmount, this.model.totalAmount);
    }

    // Manejador que recibe los datos de la Vista
    handleCalculate = (billAmount, tipPercentage) => {
        // 1. Pasa los datos al MÉTODO DEL MODELO para el cálculo
        this.model.calculateTip(billAmount, tipPercentage);
        
        // 2. Le pide a la Vista que muestre los nuevos resultados
        this.onModelChange(); 
    }
}

// Inicialización de la aplicación MVC
const app = new TipController(new TipModel(), new TipView());