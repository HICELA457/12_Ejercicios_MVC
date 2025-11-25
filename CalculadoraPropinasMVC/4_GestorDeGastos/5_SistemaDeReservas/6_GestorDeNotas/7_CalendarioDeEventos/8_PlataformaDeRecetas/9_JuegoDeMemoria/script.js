// ===================================
// MODELO (Model): Lógica del Juego y Datos
// ===================================

class MemoryModel {
    constructor() {
        this.cardSymbols = ['🍎', '🍌', '🥝', '🍓', '🍇', '🍉', '🍍', '🥭'];
        this.board = [];
        this.flippedCards = []; // Guarda las dos cartas volteadas actualmente
        this.moves = 0;
        this.matchesFound = 0;
        this.isLocked = false; // Bloquea clics durante la verificación o animación
    }
    
    // Método para inicializar el tablero
    initializeBoard() {
        this.board = [];
        this.flippedCards = [];
        this.moves = 0;
        this.matchesFound = 0;
        this.isLocked = false;
        
        // Crear pares de cartas
        let tempBoard = [...this.cardSymbols, ...this.cardSymbols];
        
        // Mezclar las cartas usando el algoritmo de Fisher-Yates
        for (let i = tempBoard.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tempBoard[i], tempBoard[j]] = [tempBoard[j], tempBoard[i]];
        }
        
        // Crear la estructura de la carta para el estado interno
        this.board = tempBoard.map((symbol, index) => ({
            id: index, // ID de posición única
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        }));
    }

    // Lógica para girar una carta
    flipCard(cardId) {
        if (this.isLocked) return false;
        
        const cardIndex = this.board.findIndex(card => card.id === cardId);
        const card = this.board[cardIndex];

        // Ignorar si la carta ya está girada o emparejada
        if (card.isFlipped || card.isMatched) return false;
        
        // Marcar como girada en el Modelo
        card.isFlipped = true;
        this.flippedCards.push(card);

        // Si es la segunda carta, verificar el par
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.isLocked = true; // Bloquear el tablero temporalmente
        }
        
        return true; // Carta girada con éxito
    }
    
    // Lógica para verificar si las dos cartas volteadas son un par
    checkMatch() {
        if (this.flippedCards.length !== 2) return { match: false, gameOver: false };
        
        const [card1, card2] = this.flippedCards;
        const match = card1.symbol === card2.symbol;
        
        if (match) {
            // Actualizar estado de emparejado
            card1.isMatched = true;
            card2.isMatched = true;
            this.matchesFound++;
        }
        
        // Dejar de voltear las cartas
        card1.isFlipped = false;
        card2.isFlipped = false;
        
        this.flippedCards = []; // Vaciar el buffer de cartas giradas
        this.isLocked = false; // Desbloquear el tablero
        
        const gameOver = this.matchesFound === this.cardSymbols.length;
        
        return { match, gameOver };
    }
    
    getBoardState() {
        return this.board;
    }
    
    getMoves() {
        return this.moves;
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class MemoryView {
    constructor() {
        this.boardElement = this.getElement('#game-board');
        this.movesCountElement = this.getElement('#moves-count');
        this.restartButton = this.getElement('#restart-button');
        this.messageArea = this.getElement('#message-area');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }
    
    createElement(tag, className) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        return element;
    }
    
    // Renderiza el tablero de cartas
    renderBoard(boardState, clickHandler) {
        this.boardElement.innerHTML = '';
        boardState.forEach(card => {
            const container = this.createElement('div', 'card-container');
            
            const cardElement = this.createElement('div', 'card');
            cardElement.dataset.id = card.id;
            
            // Cara frontal (símbolo)
            const frontFace = this.createElement('div', 'card-face card-front');
            frontFace.textContent = card.symbol;
            
            // Cara posterior (cubierta)
            const backFace = this.createElement('div', 'card-face card-back');
            backFace.textContent = '?';

            cardElement.append(frontFace, backFace);
            container.appendChild(cardElement);
            this.boardElement.appendChild(container);
            
            // Asignar el evento de clic
            cardElement.addEventListener('click', () => clickHandler(card.id));
        });
    }

    // Actualiza visualmente las cartas según el estado del Modelo
    updateCards(boardState) {
        this.movesCountElement.textContent = boardState.moves;
        
        boardState.board.forEach(cardState => {
            const cardElement = this.getElement(`[data-id="${cardState.id}"]`);
            if (!cardElement) return;

            // Maneja el volteo
            if (cardState.isFlipped) {
                cardElement.classList.add('flipped');
            } else if (!cardState.isMatched) {
                cardElement.classList.remove('flipped');
            }
            
            // Maneja el emparejado (desaparecer)
            if (cardState.isMatched) {
                cardElement.classList.add('matched');
            }
        });
    }
    
    // Muestra el mensaje de victoria
    displayWinMessage(moves) {
        this.messageArea.textContent = `¡Felicidades! Ganaste en ${moves} movimientos.`;
        this.messageArea.style.backgroundColor = '#e8f5e9';
    }
    
    // Limpia los mensajes y el estado visual
    clearMessages() {
        this.messageArea.textContent = '';
        this.messageArea.style.backgroundColor = 'transparent';
    }
    
    // Bindea el botón de reiniciar
    bindRestart(handler) {
        this.restartButton.addEventListener('click', handler);
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo del Juego
// ===================================

class MemoryController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        
        // Bindea los eventos de la Vista al Controlador
        this.view.bindRestart(this.handleRestart);
        
        // Inicia el juego
        this.handleRestart();
    }
    
    // Método para iniciar/reiniciar el juego
    handleRestart = () => {
        this.model.initializeBoard();
        this.view.clearMessages();
        
        // Renderiza el tablero por primera vez y pasa la función para manejar el clic
        this.view.renderBoard(this.model.getBoardState(), this.handleCardClick);
        this.view.updateCards(this.model);
    }

    // Manejador que recibe el clic de la carta desde la Vista
    handleCardClick = (cardId) => {
        if (this.model.isLocked || this.model.flippedCards.length >= 2) return;
        
        // 1. Llama al MÉTODO DEL MODELO para girar la carta
        const cardFlipped = this.model.flipCard(cardId);
        
        if (cardFlipped) {
            // 2. Le pide a la Vista que refleje el cambio visualmente
            this.view.updateCards(this.model);

            // 3. Si se volteó la segunda carta, ejecuta la verificación
            if (this.model.flippedCards.length === 2) {
                // Actualiza el contador de movimientos inmediatamente
                this.view.updateCards(this.model); 
                
                // Usar un temporizador para permitir al usuario ver la segunda carta
                setTimeout(() => {
                    const { match, gameOver } = this.model.checkMatch();
                    
                    // 4. Actualiza la Vista después de la verificación del Modelo
                    this.view.updateCards(this.model);
                    
                    if (gameOver) {
                        this.view.displayWinMessage(this.model.getMoves());
                    }
                }, 1000); // Espera 1 segundo antes de ocultar/mantener
            }
        }
    }
}

// Inicialización de la aplicación MVC
const app = new MemoryController(new MemoryModel(), new MemoryView());