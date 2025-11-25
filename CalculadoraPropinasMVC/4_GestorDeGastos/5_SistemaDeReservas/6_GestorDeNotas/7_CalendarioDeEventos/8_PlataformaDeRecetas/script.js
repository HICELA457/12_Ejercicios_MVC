// ===================================
// MODELO (Model): Estado del Juego y Lógica
// ===================================

class MemoryGameModel {
    constructor() {
        this.cardValues = ['🍎', '🍌', '🥝', '🍇', '🍉', '🍓', '🍍', '🍊'];
        this.board = []; // Almacena el estado de las cartas
        this.moves = 0;
        this.matches = 0;
        this.time = 0;
        this.isTiming = false;
        this.timerInterval = null;
    }

    // Crea el tablero mezclado
    initializeBoard() {
        // Duplica los valores y los mezcla
        let deck = [...this.cardValues, ...this.cardValues];
        deck.sort(() => Math.random() - 0.5);

        this.board = deck.map((value, index) => ({
            id: index,
            value: value,
            isFlipped: false,
            isMatched: false
        }));

        this.moves = 0;
        this.matches = 0;
        this.time = 0;
        this.isTiming = false;
        this.timerInterval = null;
    }

    getBoard() {
        return this.board;
    }

    getGameState() {
        return {
            moves: this.moves,
            time: this.time,
            isFinished: this.matches === this.cardValues.length
        };
    }

    // Inicia o detiene el cronómetro
    toggleTimer(start) {
        if (start && !this.isTiming) {
            this.isTiming = true;
            this.timerInterval = setInterval(() => {
                this.time++;
            }, 1000);
        } else if (!start && this.isTiming) {
            clearInterval(this.timerInterval);
            this.isTiming = false;
        }
    }

    // Lógica principal: Intenta voltear una carta
    flipCard(cardId) {
        const cardIndex = this.board.findIndex(c => c.id === cardId);
        const card = this.board[cardIndex];

        // Reglas de juego: No se puede voltear si ya está emparejada o ya está volteada
        if (!card || card.isMatched || card.isFlipped) {
            return { success: false };
        }

        // Voltea la carta
        card.isFlipped = true;

        // Comprueba si esta es la primera o la segunda carta volteada
        const flippedCards = this.board.filter(c => c.isFlipped && !c.isMatched);

        if (flippedCards.length === 1) {
            // Primera carta volteada, inicia el tiempo
            if (!this.isTiming) {
                this.toggleTimer(true);
            }
            return { success: true, action: 'flipped_first' };
            
        } else if (flippedCards.length === 2) {
            this.moves++;
            const [cardA, cardB] = flippedCards;

            if (cardA.value === cardB.value) {
                // Hay un match
                cardA.isMatched = true;
                cardB.isMatched = true;
                this.matches++;
                
                // Si todas las cartas están emparejadas, detiene el tiempo
                if (this.matches === this.cardValues.length) {
                    this.toggleTimer(false);
                }
                return { success: true, action: 'matched' };
            } else {
                // No hay match (Controlador debe voltearlas de vuelta)
                return { success: true, action: 'no_match', cardA: cardA.id, cardB: cardB.id };
            }
        }
        
        return { success: false };
    }
    
    // Método que el controlador llama para ocultar las cartas si no hay match
    unflipCards(cardIdA, cardIdB) {
        const indexA = this.board.findIndex(c => c.id === cardIdA);
        const indexB = this.board.findIndex(c => c.id === cardIdB);
        
        if (indexA !== -1) this.board[indexA].isFlipped = false;
        if (indexB !== -1) this.board[indexB].isFlipped = false;
    }
}

// ===================================
// VISTA (View): Interfaz y Renderizado
// ===================================

class MemoryGameView {
    constructor() {
        this.boardContainer = this.getElement('#game-board');
        this.movesDisplay = this.getElement('#moves-count');
        this.timeDisplay = this.getElement('#time-count');
        this.resetButton = this.getElement('#reset-button');
    }

    getElement(selector) {
        return document.querySelector(selector);
    }
    
    createElement(tag, className, id) {
        const element = document.createElement(tag);
        if (className) element.classList.add(className);
        if (id) element.id = id;
        return element;
    }

    // Inicializa el tablero completo
    renderBoard(boardData) {
        this.boardContainer.innerHTML = '';
        boardData.forEach(card => {
            const cardElement = this.createElement('div', 'card', `card-${card.id}`);
            cardElement.dataset.cardId = card.id;
            
            const cardInner = this.createElement('div', 'card-inner');
            
            const cardFront = this.createElement('div', 'card-face');
            cardFront.classList.add('card-front');
            cardFront.textContent = card.value;
            
            const cardBack = this.createElement('div', 'card-face');
            cardBack.classList.add('card-back');
            cardBack.textContent = '?'; 

            cardInner.appendChild(cardFront);
            cardInner.appendChild(cardBack);
            cardElement.appendChild(cardInner);
            
            this.boardContainer.appendChild(cardElement);
        });
    }

    // Actualiza la visualización de una carta individual
    updateCard(card) {
        const cardElement = this.getElement(`#card-${card.id}`);
        if (!cardElement) return;

        // Voltea la carta si es necesario
        cardElement.classList.toggle('flipped', card.isFlipped);
        
        // Marca la carta como emparejada
        cardElement.classList.toggle('matched', card.isMatched);
    }

    // Actualiza los contadores (Movimientos y Tiempo)
    updateStats({ moves, time }) {
        this.movesDisplay.textContent = moves;
        this.timeDisplay.textContent = time;
    }
    
    // Muestra un mensaje de victoria
    showWinMessage(moves, time) {
        alert(`🎉 ¡Felicidades! Ganaste en ${moves} movimientos y ${time} segundos.`);
    }

    // Bindea los eventos de clic en las cartas
    bindCardClick(handler) {
        this.boardContainer.addEventListener('click', event => {
            let target = event.target;
            // Asegura que el clic sea en la carta o en sus elementos internos
            while (target && !target.classList.contains('card')) {
                target = target.parentElement;
            }

            if (target && target.dataset.cardId) {
                handler(parseInt(target.dataset.cardId));
            }
        });
    }

    // Bindea el botón de reinicio
    bindReset(handler) {
        this.resetButton.addEventListener('click', handler);
    }
}

// ===================================
// CONTROLADOR (Controller): Flujo del Juego
// ===================================

class MemoryGameController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.intervalId = null;

        // Bindea los eventos de la Vista
        this.view.bindCardClick(this.handleCardFlip);
        this.view.bindReset(this.handleReset);

        this.initializeGame();
    }
    
    // Inicializa el juego
    initializeGame = () => {
        this.model.initializeBoard();
        this.view.renderBoard(this.model.getBoard());
        this.startStatUpdater();
        this.view.updateStats(this.model.getGameState());
    }

    // Actualiza el tiempo y los movimientos cada segundo
    startStatUpdater = () => {
        if (this.intervalId) clearInterval(this.intervalId);
        this.intervalId = setInterval(() => {
            this.view.updateStats(this.model.getGameState());
            if (this.model.getGameState().isFinished) {
                clearInterval(this.intervalId);
                this.view.showWinMessage(this.model.getGameState().moves, this.model.getGameState().time);
            }
        }, 1000);
    }

    // Manejador del clic en una carta
    handleCardFlip = (cardId) => {
        // Obtenemos el estado de la carta antes de intentar voltearla
        const cardStateBefore = this.model.getBoard().find(c => c.id === cardId);
        if (cardStateBefore.isFlipped || cardStateBefore.isMatched) return;

        // 1. Llama al MÉTODO DEL MODELO para actualizar el estado
        const flipResult = this.model.flipCard(cardId);

        // 2. Si se volteó correctamente, actualiza la Vista
        if (flipResult.success) {
            this.view.updateCard(this.model.getBoard().find(c => c.id === cardId));
            this.view.updateStats(this.model.getGameState()); // Para actualizar moves si es match o no-match

            if (flipResult.action === 'no_match') {
                // 3. Si no hay match, espera 1 segundo y voltea las cartas de vuelta
                const { cardA, cardB } = flipResult;
                
                // Deshabilita temporalmente el clic
                this.view.boardContainer.style.pointerEvents = 'none';

                setTimeout(() => {
                    // Llama al MODELO para desvoltear
                    this.model.unflipCards(cardA, cardB);

                    // Pide a la VISTA que se actualice
                    this.view.updateCard(this.model.getBoard().find(c => c.id === cardA));
                    this.view.updateCard(this.model.getBoard().find(c => c.id === cardB));

                    // Habilita el clic de nuevo
                    this.view.boardContainer.style.pointerEvents = 'auto';
                }, 1000);
            }
        }
    }

    // Manejador del botón de reinicio
    handleReset = () => {
        this.model.toggleTimer(false); // Detiene el tiempo
        this.initializeGame(); // Reinicia el modelo y la vista
    }
}

// Inicialización de la aplicación MVC
const app = new MemoryGameController(new MemoryGameModel(), new MemoryGameView());