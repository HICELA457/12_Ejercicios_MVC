// ===================================
// MODELO (Model): Datos, Lógica y Resultados
// ===================================

class PollModel {
    constructor() {
        // Estructura de la encuesta (datos estáticos)
        this.pollData = [
            {
                id: 1,
                question: "¿Qué tan satisfecho está con nuestro servicio de soporte?",
                type: 'radio',
                options: [
                    { text: 'Muy satisfecho', votes: 0 },
                    { text: 'Satisfecho', votes: 0 },
                    { text: 'Neutral', votes: 0 },
                    { text: 'Insatisfecho', votes: 0 },
                ]
            },
            {
                id: 2,
                question: "¿Qué características le gustaría ver añadidas?",
                type: 'checkbox',
                options: [
                    { text: 'Chat en vivo', votes: 0 },
                    { text: 'Tutoriales en video', votes: 0 },
                    { text: 'Mayor documentación', votes: 0 },
                ]
            }
        ];
        
        // Cargar resultados existentes o usar los iniciales
        this.results = JSON.parse(localStorage.getItem('poll_results')) || this.pollData;
        this.hasVoted = localStorage.getItem('poll_voted') === 'true';
    }

    _commit() {
        // Guardar estado y marcar que ya votó
        localStorage.setItem('poll_results', JSON.stringify(this.results));
        localStorage.setItem('poll_voted', 'true');
        this.hasVoted = true;
    }

    getPollStructure() {
        return this.pollData;
    }
    
    getResults() {
        return this.results;
    }
    
    // Reinicia los votos y el estado de votación
    resetPoll() {
        this.results = JSON.parse(JSON.stringify(this.pollData)); // Clonar la estructura inicial
        localStorage.removeItem('poll_results');
        localStorage.removeItem('poll_voted');
        this.hasVoted = false;
    }

    // Lógica de negocio: Registrar un voto
    submitAnswers(answers) {
        if (this.hasVoted) return false;
        
        // answers es un objeto: { 'q1': 'opcion', 'q2': ['opcionA', 'opcionB'] }
        for (const qId in answers) {
            const questionIndex = this.results.findIndex(q => q.id === parseInt(qId.substring(1)));
            if (questionIndex === -1) continue;

            const question = this.results[questionIndex];
            const selectedOptions = Array.isArray(answers[qId]) ? answers[qId] : [answers[qId]];
            
            selectedOptions.forEach(selectedText => {
                const optionIndex = question.options.findIndex(opt => opt.text === selectedText);
                if (optionIndex !== -1) {
                    question.options[optionIndex].votes++;
                }
            });
        }
        
        this._commit();
        return true;
    }
    
    // Lógica de negocio: Calcular porcentajes para la vista de resultados
    calculatePercentages() {
        return this.results.map(question => {
            const totalVotes = question.options.reduce((sum, opt) => sum + opt.votes, 0);
            
            return {
                ...question,
                options: question.options.map(opt => ({
                    ...opt,
                    percentage: totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : 0,
                    totalVotes: totalVotes
                }))
            };
        });
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class PollView {
    constructor() {
        this.formContainer = this.getElement('#poll-form');
        this.resultsContainer = this.getElement('#poll-results');
        this.pollContainer = this.getElement('#poll-container');
        this.submitButton = this.getElement('#submit-button');
        this.resetButton = this.getElement('#reset-button');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }
    
    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }

    // Renderiza el formulario de la encuesta
    renderForm(pollData) {
        let htmlContent = '';
        
        pollData.forEach(q => {
            let optionsHtml = '';
            const inputType = q.type;
            const name = `q${q.id}`;
            
            q.options.forEach(opt => {
                optionsHtml += `
                    <div class="option-group">
                        <input type="${inputType}" id="${name}-${opt.text}" name="${name}" value="${opt.text}" required>
                        <label for="${name}-${opt.text}">${opt.text}</label>
                    </div>
                `;
            });
            
            htmlContent += `
                <div class="question-group">
                    <h4>${q.question}</h4>
                    ${optionsHtml}
                </div>
            `;
        });
        
        // Insertar después del H2 del formulario
        this.formContainer.querySelector('h2').insertAdjacentHTML('afterend', htmlContent);
        this.formContainer.querySelector('.question-group').classList.add('first-question');
    }
    
    // Renderiza la vista de resultados
    renderResults(resultsWithPercentages) {
        let htmlContent = '';
        
        resultsWithPercentages.forEach(q => {
            let optionsHtml = '';
            
            q.options.forEach(opt => {
                optionsHtml += `
                    <div class="option-result">
                        <p>${opt.text} <span>(${opt.votes} votos, ${opt.percentage}%)</span></p>
                        <div class="progress-bar-container">
                            <div class="progress-bar" style="width: ${opt.percentage}%;"></div>
                        </div>
                    </div>
                `;
            });
            
            htmlContent += `
                <div class="result-item">
                    <h4>${q.question}</h4>
                    ${optionsHtml}
                    <small>Total de respuestas a esta pregunta: ${q.options[0].totalVotes}</small>
                </div>
            `;
        });
        
        // Insertar los resultados después del H2 de resultados
        this.resultsContainer.querySelector('h2').insertAdjacentHTML('afterend', htmlContent);
    }

    // Cambia entre la vista de formulario y la vista de resultados
    switchView(showResults) {
        if (showResults) {
            this.formContainer.classList.add('hidden');
            this.resultsContainer.classList.remove('hidden');
        } else {
            this.formContainer.classList.remove('hidden');
            this.resultsContainer.classList.add('hidden');
        }
    }
    
    // Obtiene las respuestas del formulario
    getFormAnswers(pollData) {
        const answers = {};
        
        pollData.forEach(q => {
            const name = `q${q.id}`;
            const inputs = this.formContainer.querySelectorAll(`[name="${name}"]:checked`);
            
            if (inputs.length > 0) {
                if (q.type === 'radio') {
                    answers[name] = inputs[0].value;
                } else if (q.type === 'checkbox') {
                    answers[name] = Array.from(inputs).map(input => input.value);
                }
            }
        });
        
        return answers;
    }
    
    // Bindea los eventos del formulario y botones
    bindSubmit(handler) {
        this.formContainer.addEventListener('submit', event => {
            event.preventDefault();
            // Llama al controlador para procesar las respuestas
            handler(); 
        });
    }
    
    bindReset(handler) {
        this.resetButton.addEventListener('click', handler);
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo de Votación
// ===================================

class PollController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Bindea los eventos de la Vista
        this.view.bindSubmit(this.handleSubmit);
        this.view.bindReset(this.handleReset);

        // Renderiza el estado inicial
        this.initialize();
    }
    
    initialize = () => {
        const pollStructure = this.model.getPollStructure();
        // Renderiza la estructura del formulario (solo una vez)
        this.view.renderForm(pollStructure); 
        
        if (this.model.hasVoted) {
            this.displayResultsView();
        } else {
            this.view.switchView(false);
        }
    }

    // Muestra los resultados calculados
    displayResultsView = () => {
        // 1. Llama al MÉTODO DEL MODELO para obtener los resultados y porcentajes
        const results = this.model.calculatePercentages();
        
        // 2. Le pide a la Vista que muestre los resultados
        this.view.renderResults(results);
        this.view.switchView(true);
    }

    // Manejador que se ejecuta al enviar el formulario
    handleSubmit = () => {
        // 1. Obtiene las respuestas de la Vista
        const answers = this.view.getFormAnswers(this.model.getPollStructure());

        // Simple validación (debería ser más robusta)
        if (Object.keys(answers).length < this.model.pollData.length) {
            alert("Por favor, responde todas las preguntas antes de votar.");
            return;
        }

        // 2. Llama al MÉTODO DEL MODELO para registrar el voto
        const success = this.model.submitAnswers(answers);
        
        if (success) {
            // 3. Cambia a la vista de resultados
            this.displayResultsView();
        } else {
            alert("Ya has votado en esta encuesta. Vota de nuevo después de reiniciar.");
        }
    }
    
    // Manejador para reiniciar la encuesta
    handleReset = () => {
        this.model.resetPoll();
        // Recarga la página para limpiar la Vista completamente
        window.location.reload(); 
    }
}

// Inicialización de la aplicación MVC
const app = new PollController(new PollModel(), new PollView());