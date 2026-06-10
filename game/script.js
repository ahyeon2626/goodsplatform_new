class SlidingPuzzle {
    constructor() {
        this.size = 4;
        this.tiles = [];
        this.moves = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.isGameWon = false;
        
        this.initializeElements();
        this.initializeGame();
        this.bindEvents();
    }
    
    initializeElements() {
        this.board = document.getElementById('puzzle-board');
        this.moveCount = document.getElementById('move-count');
        this.timer = document.getElementById('timer');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.solveBtn = document.getElementById('solve-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.difficultySelect = document.getElementById('difficulty');
        this.winModal = document.getElementById('win-modal');
        this.playAgainBtn = document.getElementById('play-again');
        this.finalMoves = document.getElementById('final-moves');
        this.finalTime = document.getElementById('final-time');
    }
    
    initializeGame() {
        this.size = parseInt(this.difficultySelect.value);
        this.createSolvedState();
        this.renderBoard();
        this.resetTimer();
        this.moves = 0;
        this.updateMoveCount();
        this.isGameWon = false;
    }
    
    createSolvedState() {
        this.tiles = [];
        for (let i = 1; i < this.size * this.size; i++) {
            this.tiles.push(i);
        }
        this.tiles.push(null); // 빈 공간
    }
    
    renderBoard() {
        this.board.innerHTML = '';
        this.board.className = `puzzle-board grid-${this.size}`;
        
        this.tiles.forEach((tile, index) => {
            const tileElement = document.createElement('div');
            tileElement.className = 'tile';
            
            if (tile === null) {
                tileElement.className += ' empty';
            } else {
                tileElement.textContent = tile;
                tileElement.onclick = () => this.moveTile(index);
            }
            
            this.board.appendChild(tileElement);
        });
        
        this.updateMovableTiles();
    }
    
    updateMovableTiles() {
        const emptyIndex = this.tiles.indexOf(null);
        const tileElements = this.board.children;
        
        // 모든 타일에서 movable 클래스 제거
        for (let i = 0; i < tileElements.length; i++) {
            tileElements[i].classList.remove('movable');
        }
        
        // 이동 가능한 타일에 movable 클래스 추가
        const movableIndices = this.getMovableIndices(emptyIndex);
        movableIndices.forEach(index => {
            if (tileElements[index]) {
                tileElements[index].classList.add('movable');
            }
        });
    }
    
    getMovableIndices(emptyIndex) {
        const row = Math.floor(emptyIndex / this.size);
        const col = emptyIndex % this.size;
        const movable = [];
        
        // 위쪽 타일
        if (row > 0) movable.push(emptyIndex - this.size);
        // 아래쪽 타일
        if (row < this.size - 1) movable.push(emptyIndex + this.size);
        // 왼쪽 타일
        if (col > 0) movable.push(emptyIndex - 1);
        // 오른쪽 타일
        if (col < this.size - 1) movable.push(emptyIndex + 1);
        
        return movable;
    }
    
    moveTile(index) {
        if (this.isGameWon) return;
        
        const emptyIndex = this.tiles.indexOf(null);
        const movableIndices = this.getMovableIndices(emptyIndex);
        
        if (movableIndices.includes(index)) {
            // 타일과 빈 공간 교체
            [this.tiles[index], this.tiles[emptyIndex]] = [this.tiles[emptyIndex], this.tiles[index]];
            
            this.moves++;
            this.updateMoveCount();
            
            if (!this.startTime) {
                this.startTimer();
            }
            
            this.renderBoard();
            
            if (this.checkWin()) {
                this.gameWon();
            }
        }
    }
    
    shuffle() {
        this.resetTimer();
        this.moves = 0;
        this.updateMoveCount();
        this.isGameWon = false;
        
        // 해결 가능한 상태를 보장하기 위해 실제 이동으로 섞기
        for (let i = 0; i < 1000; i++) {
            const emptyIndex = this.tiles.indexOf(null);
            const movableIndices = this.getMovableIndices(emptyIndex);
            const randomIndex = movableIndices[Math.floor(Math.random() * movableIndices.length)];
            [this.tiles[randomIndex], this.tiles[emptyIndex]] = [this.tiles[emptyIndex], this.tiles[randomIndex]];
        }
        
        this.renderBoard();
    }
    
    solve() {
        this.createSolvedState();
        this.renderBoard();
        this.gameWon();
    }
    
    reset() {
        this.initializeGame();
    }
    
    checkWin() {
        for (let i = 0; i < this.tiles.length - 1; i++) {
            if (this.tiles[i] !== i + 1) {
                return false;
            }
        }
        return this.tiles[this.tiles.length - 1] === null;
    }
    
    gameWon() {
        this.isGameWon = true;
        this.stopTimer();
        
        this.finalMoves.textContent = this.moves;
        this.finalTime.textContent = this.timer.textContent;
        
        setTimeout(() => {
            this.winModal.classList.remove('hidden');
        }, 500);
    }
    
    updateMoveCount() {
        this.moveCount.textContent = this.moves;
    }
    
    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            this.timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    resetTimer() {
        this.stopTimer();
        this.startTime = null;
        this.timer.textContent = '00:00';
    }
    
    bindEvents() {
        this.shuffleBtn.onclick = () => this.shuffle();
        this.solveBtn.onclick = () => this.solve();
        this.resetBtn.onclick = () => this.reset();
        
        this.difficultySelect.onchange = () => {
            this.initializeGame();
        };
        
        this.playAgainBtn.onclick = () => {
            this.winModal.classList.add('hidden');
            this.shuffle();
        };
        
        // 키보드 조작 추가
        document.addEventListener('keydown', (e) => {
            if (this.isGameWon) return;
            
            const emptyIndex = this.tiles.indexOf(null);
            let targetIndex = -1;
            
            switch(e.key) {
                case 'ArrowUp':
                    targetIndex = emptyIndex + this.size;
                    break;
                case 'ArrowDown':
                    targetIndex = emptyIndex - this.size;
                    break;
                case 'ArrowLeft':
                    targetIndex = emptyIndex + 1;
                    break;
                case 'ArrowRight':
                    targetIndex = emptyIndex - 1;
                    break;
            }
            
            if (targetIndex >= 0 && targetIndex < this.tiles.length) {
                this.moveTile(targetIndex);
            }
        });
        
        // 모달 바깥 클릭시 닫기
        this.winModal.onclick = (e) => {
            if (e.target === this.winModal) {
                this.winModal.classList.add('hidden');
            }
        };
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new SlidingPuzzle();
}); 