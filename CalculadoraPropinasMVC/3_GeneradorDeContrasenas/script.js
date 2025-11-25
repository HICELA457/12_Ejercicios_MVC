// ===================================
// MODELO (Model): Lógica de Generación
// ===================================

class PasswordModel {
    constructor() {
        // Define los sets de caracteres
        this.LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
        this.UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.NUMBER_CHARS = '0123456789';
        this.SYMBOL_CHARS = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
        
        this.password = '';
    }

    // Lógica principal de negocio: genera la contraseña
    generatePassword(length, options) {
        let validChars = this.LOWERCASE_CHARS; // Siempre incluye minúsculas por defecto
        
        // Concatena los sets de caracteres según las opciones
        if (options.includeUppercase) {
            validChars += this.UPPERCASE_CHARS;
        }
        if (options.includeNumbers) {
            validChars += this.NUMBER_CHARS;
        }
        if (options.includeSymbols) {
            validChars += this.SYMBOL_CHARS;
        }

        // Si el usuario desactiva todas las opciones, forzamos minúsculas
        if (validChars.length === 0) {
             validChars = this.LOWERCASE_CHARS; 
        }

        let newPassword = '';
        for (let i = 0; i < length; i++) {
            // Selecciona un carácter aleatorio del set
            const randomIndex = Math.floor(Math.random() * validChars.length);
            newPassword += validChars[randomIndex];
        }

        this.password = newPassword;
        return newPassword;
    }
}

// ===================================
// VISTA (View): Interfaz y Eventos
// ===================================

class PasswordView {
    constructor() {
        // Elementos de salida
        this.passwordDisplay = this.getElement('#password-display');
        this.copyButton = this.getElement('#copy-button');
        
        // Elementos de control/entrada
        this.lengthRange = this.getElement('#length');
        this.lengthOutput = this.getElement('#length-output');
        this.uppercaseCheckbox = this.getElement('#uppercase');
        this.numbersCheckbox = this.getElement('#numbers');
        this.symbolsCheckbox = this.getElement('#symbols');
        this.generateButton = this.getElement('#generate-button');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }
    
    // Devuelve los ajustes actuales de la Vista
    getSettings() {
        return {
            length: parseInt(this.lengthRange.value),
            includeUppercase: this.uppercaseCheckbox.checked,
            includeNumbers: this.numbersCheckbox.checked,
            includeSymbols: this.symbolsCheckbox.checked,
        };
    }

    // Actualiza la salida de la contraseña
    displayPassword(password) {
        this.passwordDisplay.value = password;
    }

    // Maneja la interacción del slider y el texto
    bindLengthChange(handler) {
        // La función de callback del controlador se ejecuta al cambiar la longitud
        this.lengthRange.addEventListener('input', () => {
            this.lengthOutput.textContent = this.lengthRange.value;
            handler(); // Llama al controlador para regenerar la contraseña
        });
    }

    // Maneja el clic en "Generar" o el cambio en las opciones
    bindGenerate(handler) {
        this.generateButton.addEventListener('click', handler);
        
        // También regenera la contraseña al cambiar cualquier opción
        this.uppercaseCheckbox.addEventListener('change', handler);
        this.numbersCheckbox.addEventListener('change', handler);
        this.symbolsCheckbox.addEventListener('change', handler);
    }
    
    // Maneja la copia de la contraseña
    bindCopy() {
        this.copyButton.addEventListener('click', () => {
            this.passwordDisplay.select();
            this.passwordDisplay.setSelectionRange(0, 99999); // Para móviles
            document.execCommand('copy');
            alert('Contraseña copiada al portapapeles!');
        });
    }
}

// ===================================
// CONTROLADOR (Controller): Intermediario
// ===================================

class PasswordController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Vincula los métodos del Controlador a los eventos de la Vista
        this.view.bindGenerate(this.handleGenerate);
        this.view.bindLengthChange(this.handleGenerate);
        this.view.bindCopy(); 

        // Genera la contraseña inicial al cargar
        this.handleGenerate();
    }

    // Callback que se llama cuando el Modelo se actualiza (o para inicializar)
    onModelChange = () => {
        // Le dice a la Vista que se actualice con los datos del Modelo
        this.view.displayPassword(this.model.password);
    }

    // Manejador principal para generar la contraseña
    handleGenerate = () => {
        // 1. Obtiene los AJUSTES de la Vista
        const settings = this.view.getSettings();

        // 2. Pasa los ajustes al MÉTODO DEL MODELO para el cálculo
        this.model.generatePassword(settings.length, settings);
        
        // 3. Le pide a la Vista que muestre el nuevo resultado
        this.onModelChange(); 
    }
}

// Inicialización de la aplicación MVC
const app = new PasswordController(new PasswordModel(), new PasswordView());