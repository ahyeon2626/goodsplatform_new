class AnimalConnectGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameBoard = document.getElementById('game-board');

        this.animals = [];
        this.connections = []; // 이제 사용 안함 (선 그리기용)
        this.selectedAnimal = null;
        // this.currentPath = []; // 제거
        // this.isDrawing = false; // 제거

        this.level = 1;
        this.score = 0;
        this.timer = 0;
        this.gameStartTime = null;

        this.animalTypes = [
            { type: 'cat', emoji: '🐱', color: '#ffd93d' },
            { type: 'dog', emoji: '🐶', color: '#ff9f43' },
            { type: 'rabbit', emoji: '🐰', color: '#ff6b6b' },
            { type: 'bird', emoji: '🐦', color: '#74b9ff' },
            { type: 'fish', emoji: '🐠', color: '#00cec9' },
            { type: 'elephant', emoji: '🐘', color: '#a29bfe' }
        ];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startNewGame();
        this.startTimer();
    }

    setupEventListeners() {
        // 버튼 이벤트
        document.getElementById('new-game-btn').addEventListener('click', () => this.startNewGame());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetLevel());

        // 게임 보드 전체에 이벤트 리스너 추가
        // 게임 보드 전체에 이벤트 리스너 추가
        this.gameBoard.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        // mousemove, mouseup 제거 (드래그 불필요)

        // 터치 이벤트 (모바일 지원)
        this.gameBoard.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        // touchmove, touchend 제거

        // 마우스가 게임 보드를 벗어날 때 연결 중단
        this.gameBoard.addEventListener('mouseleave', () => this.cancelConnection());
    }

    startNewGame() {
        this.level = 1;
        this.score = 0;
        this.resetLevel();
        this.updateUI();
    }

    resetLevel() {
        this.animals = [];
        this.connections = [];
        this.selectedAnimal = null;

        this.clearCanvas();
        this.clearGameBoard();
        this.generateLevel();
        this.updateStatus('같은 동물끼리 선을 연결하세요. 선이 겹치면 안됩니다!');
    }

    generateLevel() {
        const pairsCount = Math.min(3 + this.level, 6); // 레벨에 따라 동물 쌍 개수 증가
        const usedTypes = [];

        // 랜덤하게 동물 타입 선택
        for (let i = 0; i < pairsCount; i++) {
            let randomType;
            do {
                randomType = this.animalTypes[Math.floor(Math.random() * this.animalTypes.length)];
            } while (usedTypes.includes(randomType.type));
            usedTypes.push(randomType.type);

            // 각 타입마다 2개씩 생성
            for (let j = 0; j < 2; j++) {
                this.createAnimal(randomType);
            }
        }

        this.positionAnimals();
    }

    createAnimal(animalType) {
        const animal = {
            id: this.animals.length,
            type: animalType.type,
            emoji: animalType.emoji,
            color: animalType.color,
            x: 0,
            y: 0,
            element: null,
            connected: false
        };

        this.animals.push(animal);
    }

    positionAnimals() {
        const boardRect = this.gameBoard.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();

        this.animals.forEach((animal, index) => {
            let x, y;
            let attempts = 0;

            // 겹치지 않는 위치 찾기
            do {
                x = Math.random() * (this.canvas.width - 60) + 30;
                y = Math.random() * (this.canvas.height - 60) + 30;
                attempts++;
            } while (this.isPositionOccupied(x, y) && attempts < 50);

            animal.x = x;
            animal.y = y;

            // DOM 요소 생성
            const animalElement = document.createElement('div');
            animalElement.className = `animal ${animal.type}`;
            animalElement.style.left = `${x - 25}px`;
            animalElement.style.top = `${y - 25}px`;
            animalElement.textContent = animal.emoji;
            animalElement.dataset.animalId = animal.id;

            animal.element = animalElement;
            this.gameBoard.appendChild(animalElement);
        });
    }

    isPositionOccupied(x, y) {
        return this.animals.some(animal => {
            if (animal.x === 0 && animal.y === 0) return false;
            const distance = Math.sqrt((animal.x - x) ** 2 + (animal.y - y) ** 2);
            return distance < 70; // 최소 거리
        });
    }


    // 파티클 효과 생성
    createParticleEffect(x, y, color) {
        const particleCount = 20;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.width = '8px';
            particle.style.height = '8px';
            particle.style.borderRadius = '50%';
            particle.style.backgroundColor = color;
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '100';

            // 랜덤 방향 투척
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 50 + 20;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;

            particle.style.transition = 'all 0.5s ease-out';

            this.gameBoard.appendChild(particle);

            // 애니메이션 실행
            requestAnimationFrame(() => {
                particle.style.transform = `translate(${tx}px, ${ty}px) scale(0)`;
                particle.style.opacity = '0';
            });

            // 정리
            setTimeout(() => {
                particle.remove();
            }, 500);
        }
    }

    handleMouseDown(e) {
        e.preventDefault();
        const rect = this.gameBoard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        console.log('Mouse down at board coords:', x, y);

        const clickedAnimal = this.getAnimalAt(x, y);

        if (clickedAnimal && !clickedAnimal.connected) {
            if (!this.selectedAnimal) {
                // 첫 번째 선택
                this.startConnection(clickedAnimal);
            } else {
                // 두 번째 선택 (매칭 시도)
                this.endConnection(clickedAnimal);
            }
        } else if (this.selectedAnimal) {
            // 빈 공간 클릭 시 선택 취소
            this.cancelConnection();
        }
    }

    // MouseMove, MouseUp 핸들러 제거

    // 터치 이벤트 핸들러
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.handleMouseDown(mouseEvent);
    }

    // handleTouchMove, handleTouchEnd 제거

    getAnimalAt(x, y) {
        console.log('Looking for animal at:', x, y);
        const found = this.animals.find(animal => {
            // 동물 요소의 실제 위치 기준으로 계산 (중심점 기준)
            const animalCenterX = animal.x;
            const animalCenterY = animal.y;
            const distance = Math.sqrt((animalCenterX - x) ** 2 + (animalCenterY - y) ** 2);
            console.log(`Animal ${animal.emoji} at (${animalCenterX}, ${animalCenterY}), distance: ${distance}`);
            return distance <= 35; // 클릭 감지 범위 확대
        });
        console.log('Found animal:', found);
        return found;
    }

    startConnection(animal) {
        this.selectedAnimal = animal;

        // 선택된 동물 표시
        animal.element.classList.add('selected');

        // 효과음 재생 (선택적인 부분, 나중에 오디오 추가 가능)

        this.updateStatus(`${animal.emoji} 선택됨! 짝을 찾아주세요.`);
    }

    cancelConnection() {
        if (this.selectedAnimal) {
            this.selectedAnimal.element.classList.remove('selected');

            // 흔들림 효과 추가
            this.selectedAnimal.element.classList.add('shake');
            setTimeout(() => {
                if (this.selectedAnimal && this.selectedAnimal.element) {
                    this.selectedAnimal.element.classList.remove('shake');
                }
            }, 400);

            this.selectedAnimal = null;
        }

        this.updateStatus('짝이 맞지 않습니다. 다시 시도하세요!', 'error');
    }

    // updateCurrentPath 제거

    endConnection(targetAnimal) {
        if (!this.selectedAnimal) return;

        // 같은 동물을 다시 클릭했을 경우 선택 해제
        if (targetAnimal === this.selectedAnimal) {
            this.selectedAnimal.element.classList.remove('selected');
            this.selectedAnimal = null;
            this.updateStatus('선택을 취소했습니다.');
            return;
        }

        if (targetAnimal &&
            targetAnimal.type === this.selectedAnimal.type &&
            !targetAnimal.connected) {

            this.createConnection(this.selectedAnimal, targetAnimal);
        } else {
            // 다른 종류의 동물 클릭 시 실패 처리
            // 현재 선택된 동물과 잘못 클릭된 동물 모두에게 피드백
            this.selectedAnimal.element.classList.remove('selected');
            this.selectedAnimal.element.classList.add('shake');

            if (targetAnimal) {
                targetAnimal.element.classList.add('shake');
            }

            // 애니메이션 종료 후 클래스 제거를 위한 타임아웃
            setTimeout(() => {
                const shaking = document.querySelectorAll('.shake');
                shaking.forEach(el => el.classList.remove('shake'));
            }, 400);

            this.selectedAnimal = null;
            this.updateStatus('다른 동물입니다!', 'error');
        }
    }

    // checkPathCollision 제거

    // pathsIntersect 제거

    // lineSegmentsIntersect 제거

    createConnection(animal1, animal2) {
        // 매칭 성공!
        animal1.connected = true;
        animal2.connected = true;

        // 선택 해제
        animal1.element.classList.remove('selected');
        this.selectedAnimal = null; // 선택된 동물 초기화

        // 성공 애니메이션 클래스 추가
        animal1.element.classList.add('matched');
        animal2.element.classList.add('matched');

        this.score += 100;
        this.updateUI();
        this.updateStatus(`${animal1.emoji} 매칭 성공! +100점`, 'success');

        // 파티클 효과 (새로 추가할 메소드)
        this.createParticleEffect(animal1.x, animal1.y, animal1.color);
        this.createParticleEffect(animal2.x, animal2.y, animal2.color);

        // 모든 동물이 연결되었는지 확인
        if (this.checkLevelComplete()) {
            this.completeLevel();
        }
    }

    checkLevelComplete() {
        return this.animals.every(animal => animal.connected);
    }

    completeLevel() {
        this.level++;
        this.score += 500; // 레벨 완료 보너스
        this.updateUI();
        this.updateStatus(`레벨 ${this.level - 1} 완료! 다음 레벨로...`, 'success');

        setTimeout(() => {
            this.resetLevel();
        }, 2000);
    }

    // drawCurrentPath, redrawConnections 제거됨

    redrawConnections() {
        // 더 이상 선을 그리지 않음
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    clearGameBoard() {
        this.gameBoard.innerHTML = '';
    }

    showHint() {
        // 연결되지 않은 동물 쌍 찾기
        const unconnectedPairs = this.findUnconnectedPairs();
        if (unconnectedPairs.length > 0) {
            const pair = unconnectedPairs[0];
            pair.animal1.element.style.animation = 'pulse 1s infinite';
            pair.animal2.element.style.animation = 'pulse 1s infinite';

            setTimeout(() => {
                pair.animal1.element.style.animation = '';
                pair.animal2.element.style.animation = '';
            }, 3000);

            this.updateStatus(`힌트: ${pair.animal1.emoji} 동물들을 연결해보세요!`);
        }
    }

    findUnconnectedPairs() {
        const pairs = [];
        const processed = new Set();

        this.animals.forEach(animal1 => {
            if (!animal1.connected && !processed.has(animal1.id)) {
                const partner = this.animals.find(animal2 =>
                    animal2.type === animal1.type &&
                    animal2.id !== animal1.id &&
                    !animal2.connected
                );

                if (partner) {
                    pairs.push({ animal1, animal2: partner });
                    processed.add(animal1.id);
                    processed.add(partner.id);
                }
            }
        });

        return pairs;
    }

    startTimer() {
        this.gameStartTime = Date.now();
        setInterval(() => {
            if (this.gameStartTime) {
                const elapsed = Math.floor((Date.now() - this.gameStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                document.getElementById('timer').textContent =
                    `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    updateUI() {
        document.getElementById('level').textContent = this.level;
        document.getElementById('score').textContent = this.score;
    }

    updateStatus(message, type = '') {
        const statusElement = document.getElementById('game-status');
        statusElement.textContent = message;
        statusElement.className = `game-status ${type}`;
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new AnimalConnectGame();
});

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.2); }
        100% { transform: scale(1); }
    }
`;
document.head.appendChild(style);
