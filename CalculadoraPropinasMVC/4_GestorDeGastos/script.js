// ===================================
// MODELO (Model): Datos, Almacenamiento y Lógica de Resumen
// ===================================

class ExpenseModel {
    constructor() {
        // Carga los gastos del almacenamiento local o usa un array vacío
        this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    }

    _commit() {
        // Guarda los datos en el almacenamiento local después de cada cambio
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    addExpense(description, amount, category) {
        const newExpense = {
            id: Date.now(),
            description,
            amount: parseFloat(amount),
            category
        };
        this.expenses.push(newExpense);
        this._commit();
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(expense => expense.id !== id);
        this._commit();
    }

    // Lógica de negocio: Calcula el resumen total y por categoría
    getSummary() {
        let total = 0;
        const categoryTotals = {};

        this.expenses.forEach(expense => {
            total += expense.amount;

            // Agrupa por categoría
            if (!categoryTotals[expense.category]) {
                categoryTotals[expense.category] = 0;
            }
            categoryTotals[expense.category] += expense.amount;
        });

        return {
            totalSpent: total,
            categoryTotals: categoryTotals,
        };
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class ExpenseView {
    constructor() {
        // Elementos de entrada y formulario
        this.form = this.getElement('#expense-form');
        this.descriptionInput = this.getElement('#description');
        this.amountInput = this.getElement('#amount');
        this.categorySelect = this.getElement('#category');
        
        // Elementos de salida
        this.expenseList = this.getElement('#expense-list');
        this.totalSpentOutput = this.getElement('#total-spent');
        this.categorySummaryContainer = this.getElement('#category-summary');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }

    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    // Renderiza el total y el resumen por categoría
    displaySummary(summary) {
        this.totalSpentOutput.textContent = `$${summary.totalSpent.toFixed(2)}`;
        
        // Limpia y renderiza el resumen por categoría
        this.categorySummaryContainer.innerHTML = '';
        
        const categories = Object.keys(summary.categoryTotals);
        
        if (categories.length === 0) {
            this.categorySummaryContainer.innerHTML = '<p>No hay gastos registrados.</p>';
            return;
        }

        categories.forEach(category => {
            const total = summary.categoryTotals[category];
            const div = this.createElement('div');
            div.innerHTML = `<strong>${category}:</strong> $${total.toFixed(2)}`;
            this.categorySummaryContainer.appendChild(div);
        });
    }

    // Renderiza la lista de gastos individual
    displayExpenses(expenses) {
        this.expenseList.innerHTML = ''; // Limpia la lista

        if (expenses.length === 0) {
            this.expenseList.innerHTML = '<p>No hay transacciones.</p>';
            return;
        }

        expenses.forEach(expense => {
            const li = this.createElement('li', 'expense-item');
            li.id = expense.id;
            
            const infoDiv = this.createElement('div', 'expense-info');
            infoDiv.innerHTML = `
                <span>${expense.description}</span> 
                <span class="category">(${expense.category})</span>
            `;

            const amountSpan = this.createElement('span', 'amount');
            amountSpan.textContent = `-$${expense.amount.toFixed(2)}`;

            const deleteButton = this.createElement('button', 'delete-button');
            deleteButton.textContent = 'X';
            deleteButton.dataset.id = expense.id;

            li.append(infoDiv, amountSpan, deleteButton);
            this.expenseList.appendChild(li);
        });
    }

    // Define el listener para agregar un gasto
    bindAddExpense(handler) {
        this.form.addEventListener('submit', event => {
            event.preventDefault();

            const description = this.descriptionInput.value.trim();
            const amount = this.amountInput.value;
            const category = this.categorySelect.value;
            
            if (description && amount > 0 && category) {
                // Llama al Controlador con los datos
                handler(description, amount, category);
                // Limpia el formulario
                this.form.reset();
                this.categorySelect.value = ''; // Resetea el select
            }
        });
    }
    
    // Define el listener para eliminar un gasto
    bindDeleteExpense(handler) {
        this.expenseList.addEventListener('click', event => {
            if (event.target.className === 'delete-button') {
                const id = parseInt(event.target.dataset.id);
                // Llama al Controlador con el ID
                handler(id);
            }
        });
    }
}

// ===================================
// CONTROLADOR (Controller): Intermediario y Flujo
// ===================================

class ExpenseController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Vincula los métodos del Controlador a los eventos de la Vista
        this.view.bindAddExpense(this.handleAddExpense);
        this.view.bindDeleteExpense(this.handleDeleteExpense);

        // Renderiza la vista inicial
        this.updateView();
    }

    // Método principal para actualizar la Vista
    updateView = () => {
        // 1. Obtiene la lista de gastos del Modelo
        this.view.displayExpenses(this.model.expenses); 
        
        // 2. Obtiene el resumen del Modelo y lo muestra en la Vista
        const summary = this.model.getSummary();
        this.view.displaySummary(summary);
    }

    // Manejador para agregar gasto (llamado por la Vista)
    handleAddExpense = (description, amount, category) => {
        // Llama al MÉTODO DEL MODELO
        this.model.addExpense(description, amount, category);
        // Actualiza la Vista
        this.updateView(); 
    }

    // Manejador para eliminar gasto (llamado por la Vista)
    handleDeleteExpense = (id) => {
        // Llama al MÉTODO DEL MODELO
        this.model.deleteExpense(id);
        // Actualiza la Vista
        this.updateView(); 
    }
}

// Inicialización de la aplicación MVC
const app = new ExpenseController(new ExpenseModel(), new ExpenseView());