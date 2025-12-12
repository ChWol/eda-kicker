/**
 * Kicker Tournament - Table Football Championship
 * A single-elimination tournament bracket generator
 */

class KickerTournament {
    constructor() {
        this.players = [];
        this.bracket = [];
        this.currentMatch = null;
        this.matchCounter = 0;
        
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        // Phases
        this.registrationPhase = document.getElementById('registration-phase');
        this.tournamentPhase = document.getElementById('tournament-phase');

        // Registration elements
        this.playerNameInput = document.getElementById('player-name');
        this.addPlayerBtn = document.getElementById('add-player-btn');
        this.playersList = document.getElementById('players-list');
        this.playerCount = document.getElementById('player-count');
        this.startTournamentBtn = document.getElementById('start-tournament-btn');

        // Tournament elements
        this.bracketContainer = document.getElementById('bracket-container');
        this.newTournamentBtn = document.getElementById('new-tournament-btn');

        // Match modal elements
        this.matchModal = document.getElementById('match-modal');
        this.roundName = document.getElementById('round-name');
        this.matchNumber = document.getElementById('match-number');
        this.modalPlayer1 = document.getElementById('modal-player1');
        this.modalPlayer2 = document.getElementById('modal-player2');
        this.score1Input = document.getElementById('score1');
        this.score2Input = document.getElementById('score2');
        this.submitScoreBtn = document.getElementById('submit-score-btn');

        // Winner modal elements
        this.winnerModal = document.getElementById('winner-modal');
        this.winnerName = document.getElementById('winner-name');
        this.closeWinnerBtn = document.getElementById('close-winner-btn');
        
        // Theme toggle
        this.christmasToggle = document.getElementById('christmas-toggle');
    }

    bindEvents() {
        // Registration events
        this.addPlayerBtn.addEventListener('click', () => this.addPlayer());
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPlayer();
        });
        this.startTournamentBtn.addEventListener('click', () => this.startTournament());
        this.newTournamentBtn.addEventListener('click', () => this.resetTournament());

        // Score control events
        document.querySelectorAll('.score-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleScoreButton(e));
        });

        // Submit score event
        this.submitScoreBtn.addEventListener('click', () => this.submitScore());

        // Winner modal close
        this.closeWinnerBtn.addEventListener('click', () => this.resetTournament());

        // Close modal on outside click
        this.matchModal.addEventListener('click', (e) => {
            if (e.target === this.matchModal) {
                // Don't close - force user to enter score
            }
        });

        // Christmas theme toggle
        this.christmasToggle.addEventListener('change', () => this.toggleChristmasTheme());
        
        // Load saved theme preference
        this.loadThemePreference();
    }

    toggleChristmasTheme() {
        document.body.classList.toggle('christmas', this.christmasToggle.checked);
        localStorage.setItem('kickerChristmasTheme', this.christmasToggle.checked);
    }

    loadThemePreference() {
        const savedTheme = localStorage.getItem('kickerChristmasTheme');
        if (savedTheme === 'true') {
            this.christmasToggle.checked = true;
            document.body.classList.add('christmas');
        }
    }

    addPlayer() {
        const name = this.playerNameInput.value.trim();
        
        if (!name) {
            this.shakeElement(this.playerNameInput);
            return;
        }

        if (this.players.includes(name)) {
            alert('This player/team is already registered!');
            this.playerNameInput.select();
            return;
        }

        if (this.players.length >= 32) {
            alert('Maximum 32 players allowed!');
            return;
        }

        this.players.push(name);
        this.updatePlayersList();
        this.playerNameInput.value = '';
        this.playerNameInput.focus();
    }

    updatePlayersList() {
        this.playersList.innerHTML = this.players.map((player, index) => `
            <div class="player-tag" data-index="${index}">
                <span class="name">
                    <span class="number">${index + 1}</span>
                    ${this.escapeHtml(player)}
                </span>
                <button class="remove-btn" onclick="tournament.removePlayer(${index})">×</button>
            </div>
        `).join('');

        this.playerCount.textContent = this.players.length;
        this.startTournamentBtn.disabled = this.players.length < 2;
    }

    removePlayer(index) {
        this.players.splice(index, 1);
        this.updatePlayersList();
    }

    shakeElement(element) {
        element.classList.add('shake');
        setTimeout(() => element.classList.remove('shake'), 500);
    }

    startTournament() {
        if (this.players.length < 2) {
            alert('Need at least 2 players to start!');
            return;
        }

        // Shuffle players for random seeding
        const shuffledPlayers = [...this.players].sort(() => Math.random() - 0.5);
        
        // Calculate bracket size (round up to nearest power of 2)
        const bracketSize = Math.pow(2, Math.ceil(Math.log2(shuffledPlayers.length)));
        
        // Generate bracket structure
        this.generateBracket(shuffledPlayers, bracketSize);
        
        // Switch to tournament phase
        this.registrationPhase.classList.remove('active');
        this.tournamentPhase.classList.add('active');
        
        // Render bracket
        this.renderBracket();
        
        // Highlight first available match
        this.highlightNextMatch();
    }

    generateBracket(players, bracketSize) {
        this.bracket = [];
        const numRounds = Math.log2(bracketSize);
        
        // Create all rounds
        for (let round = 0; round < numRounds; round++) {
            const numMatches = bracketSize / Math.pow(2, round + 1);
            const matches = [];
            
            for (let match = 0; match < numMatches; match++) {
                matches.push({
                    id: `r${round}-m${match}`,
                    round: round,
                    matchIndex: match,
                    player1: null,
                    player2: null,
                    score1: null,
                    score2: null,
                    winner: null,
                    completed: false
                });
            }
            
            this.bracket.push(matches);
        }

        // Seed first round with players (with byes if needed)
        const firstRound = this.bracket[0];
        const byeCount = bracketSize - players.length;
        
        // Create seeded positions (standard tournament seeding)
        const seededPositions = this.generateSeededPositions(bracketSize);
        
        // Place players in seeded positions
        for (let i = 0; i < players.length; i++) {
            const pos = seededPositions[i];
            const matchIndex = Math.floor(pos / 2);
            const isPlayer1 = pos % 2 === 0;
            
            if (isPlayer1) {
                firstRound[matchIndex].player1 = { name: players[i], seed: i + 1 };
            } else {
                firstRound[matchIndex].player2 = { name: players[i], seed: i + 1 };
            }
        }

        // Handle byes - advance players with byes
        firstRound.forEach((match, matchIndex) => {
            if (match.player1 && !match.player2) {
                // Player 1 has a bye
                match.winner = match.player1;
                match.completed = true;
                match.player2 = { name: 'BYE', seed: '-' };
                this.advanceWinner(0, matchIndex, match.player1);
            } else if (!match.player1 && match.player2) {
                // Player 2 has a bye
                match.winner = match.player2;
                match.completed = true;
                match.player1 = { name: 'BYE', seed: '-' };
                this.advanceWinner(0, matchIndex, match.player2);
            } else if (!match.player1 && !match.player2) {
                // Empty match (double bye) - mark as completed with no winner advancing
                match.player1 = { name: 'BYE', seed: '-' };
                match.player2 = { name: 'BYE', seed: '-' };
                match.completed = true;
                match.winner = null; // No one advances from a double bye
            }
        });

        // Process any cascading auto-advances (e.g., when byes create more byes in later rounds)
        this.processAllAutoAdvances();
    }

    generateSeededPositions(size) {
        // Standard tournament seeding pattern
        if (size === 2) return [0, 1];
        
        const smaller = this.generateSeededPositions(size / 2);
        const positions = [];
        
        for (let i = 0; i < smaller.length; i++) {
            positions.push(smaller[i] * 2);
            positions.push(size - 1 - smaller[i] * 2);
        }
        
        return positions;
    }

    advanceWinner(round, matchIndex, winner) {
        if (round + 1 >= this.bracket.length) {
            return; // Finals completed
        }

        const nextRound = this.bracket[round + 1];
        const nextMatchIndex = Math.floor(matchIndex / 2);
        const isPlayer1 = matchIndex % 2 === 0;

        if (isPlayer1) {
            nextRound[nextMatchIndex].player1 = winner;
        } else {
            nextRound[nextMatchIndex].player2 = winner;
        }

        // Check if this creates an auto-advance situation (one player waiting, opponent's match was a bye)
        this.checkAutoAdvance(round + 1, nextMatchIndex);
    }

    checkAutoAdvance(round, matchIndex) {
        if (round >= this.bracket.length) return;
        
        const match = this.bracket[round][matchIndex];
        
        // Skip if match is already completed
        if (match.completed) return;
        
        // Skip if no players yet
        if (!match.player1 && !match.player2) return;
        
        // If both players present, match needs to be played normally
        if (match.player1 && match.player2) return;
        
        // We have exactly one player - check if the other slot will ever be filled
        const feederMatch1Index = matchIndex * 2;     // feeds into player1 slot
        const feederMatch2Index = matchIndex * 2 + 1; // feeds into player2 slot
        
        const previousRound = this.bracket[round - 1];
        
        // If there's no previous round, can't determine - skip
        if (!previousRound) return;
        
        const feederMatch1 = previousRound[feederMatch1Index];
        const feederMatch2 = previousRound[feederMatch2Index];
        
        // Determine which player slot is empty
        const missingPlayer1 = !match.player1;
        const missingPlayer2 = !match.player2;
        
        // A feeder slot is "permanently empty" (no real player coming) if:
        // 1. Feeder match doesn't exist (out of bounds)
        // 2. Feeder match is completed AND we still don't have a player in that slot
        //    (this means the winner was null/BYE or already should have been set)
        
        const feeder1PermanentlyEmpty = !feederMatch1 || 
            (feederMatch1.completed && missingPlayer1);
        
        const feeder2PermanentlyEmpty = !feederMatch2 || 
            (feederMatch2.completed && missingPlayer2);
        
        let canAutoAdvance = false;
        
        // If player1 is missing and that slot will never be filled, auto-advance player2
        if (missingPlayer1 && feeder1PermanentlyEmpty && match.player2) {
            canAutoAdvance = true;
        }
        
        // If player2 is missing and that slot will never be filled, auto-advance player1
        if (missingPlayer2 && feeder2PermanentlyEmpty && match.player1) {
            canAutoAdvance = true;
        }
        
        if (canAutoAdvance) {
            const waitingPlayer = match.player1 || match.player2;
            match.player1 = match.player1 || { name: 'BYE', seed: '-' };
            match.player2 = match.player2 || { name: 'BYE', seed: '-' };
            match.winner = waitingPlayer;
            match.completed = true;
            match.score1 = match.player1.name === 'BYE' ? '-' : 'W';
            match.score2 = match.player2.name === 'BYE' ? '-' : 'W';
            
            // Recursively advance
            this.advanceWinner(round, matchIndex, waitingPlayer);
        }
    }

    processAllAutoAdvances() {
        // Process auto-advances for all rounds after initial bracket setup
        // Keep looping until no more changes are made
        let changed = true;
        let iterations = 0;
        const maxIterations = this.bracket.length * 10; // Safety limit
        
        while (changed && iterations < maxIterations) {
            changed = false;
            iterations++;
            
            for (let round = 1; round < this.bracket.length; round++) {
                for (let matchIndex = 0; matchIndex < this.bracket[round].length; matchIndex++) {
                    const match = this.bracket[round][matchIndex];
                    
                    // Check if this match has one player and could auto-advance
                    if (!match.completed && (match.player1 || match.player2) && !(match.player1 && match.player2)) {
                        const wasCompleted = match.completed;
                        this.checkAutoAdvance(round, matchIndex);
                        if (match.completed && !wasCompleted) {
                            changed = true;
                        }
                    }
                }
            }
        }
    }

    getRoundName(roundIndex, totalRounds) {
        const roundsFromFinal = totalRounds - roundIndex - 1;
        
        switch (roundsFromFinal) {
            case 0: return '🏆 Final';
            case 1: return 'Semi-Finals';
            case 2: return 'Quarter-Finals';
            default: return `Round ${roundIndex + 1}`;
        }
    }

    renderBracket() {
        const totalRounds = this.bracket.length;
        
        let html = '<div class="bracket">';
        
        this.bracket.forEach((round, roundIndex) => {
            const roundName = this.getRoundName(roundIndex, totalRounds);
            
            html += `
                <div class="round" data-round="${roundIndex}">
                    <div class="round-title">${roundName}</div>
                    <div class="matches-container">
            `;
            
            round.forEach((match, matchIndex) => {
                const isPlayable = this.isMatchPlayable(match);
                const matchClasses = [
                    'match-card',
                    match.completed ? 'completed' : '',
                    isPlayable && !match.completed ? 'active' : ''
                ].filter(Boolean).join(' ');

                html += `
                    <div class="${matchClasses}" data-match-id="${match.id}">
                        ${this.renderPlayer(match.player1, match.score1, match.winner, 1)}
                        ${this.renderPlayer(match.player2, match.score2, match.winner, 2)}
                        ${isPlayable && !match.completed ? `
                            <button class="play-btn" onclick="tournament.openMatchModal('${match.id}')">
                                ▶ Play Match
                            </button>
                        ` : ''}
                    </div>
                `;
            });
            
            html += '</div></div>';
        });
        
        html += '</div>';
        this.bracketContainer.innerHTML = html;
    }

    renderPlayer(player, score, winner, playerNum) {
        const isEmpty = !player;
        const isWinner = winner && player && winner.name === player.name;
        const isLoser = winner && player && winner.name !== player.name && player.name !== 'BYE';
        
        const classes = [
            'player',
            isWinner ? 'winner' : '',
            isLoser ? 'loser' : ''
        ].filter(Boolean).join(' ');

        if (isEmpty) {
            return `
                <div class="${classes}">
                    <div class="player-info">
                        <span class="seed">?</span>
                        <span class="player-name tbd">TBD</span>
                    </div>
                    <span class="score">-</span>
                </div>
            `;
        }

        const isBye = player.name === 'BYE';
        
        return `
            <div class="${classes}">
                <div class="player-info">
                    <span class="seed">${player.seed}</span>
                    <span class="player-name ${isBye ? 'tbd' : ''}">${this.escapeHtml(player.name)}</span>
                </div>
                <span class="score">${score !== null ? score : '-'}</span>
            </div>
        `;
    }

    isMatchPlayable(match) {
        return match.player1 && match.player2 && 
               match.player1.name !== 'BYE' && match.player2.name !== 'BYE' &&
               !match.completed;
    }

    highlightNextMatch() {
        for (const round of this.bracket) {
            for (const match of round) {
                if (this.isMatchPlayable(match) && !match.completed) {
                    // Match found - it will be highlighted in render
                    return;
                }
            }
        }
    }

    findMatch(matchId) {
        for (const round of this.bracket) {
            for (const match of round) {
                if (match.id === matchId) {
                    return match;
                }
            }
        }
        return null;
    }

    openMatchModal(matchId) {
        const match = this.findMatch(matchId);
        if (!match) return;

        this.currentMatch = match;
        this.matchCounter++;

        const totalRounds = this.bracket.length;
        this.roundName.textContent = this.getRoundName(match.round, totalRounds);
        this.matchNumber.textContent = this.matchCounter;
        this.modalPlayer1.textContent = match.player1.name;
        this.modalPlayer2.textContent = match.player2.name;
        this.score1Input.value = 0;
        this.score2Input.value = 0;

        this.matchModal.classList.add('active');
        this.score1Input.focus();
    }

    handleScoreButton(e) {
        const btn = e.target;
        const player = btn.dataset.player;
        const input = player === '1' ? this.score1Input : this.score2Input;
        const isPlus = btn.classList.contains('plus');
        
        let value = parseInt(input.value) || 0;
        
        if (isPlus) {
            value = Math.min(99, value + 1);
        } else {
            value = Math.max(0, value - 1);
        }
        
        input.value = value;
    }

    submitScore() {
        const score1 = parseInt(this.score1Input.value) || 0;
        const score2 = parseInt(this.score2Input.value) || 0;

        if (score1 === score2) {
            alert('Scores cannot be tied! There must be a winner.');
            return;
        }

        const match = this.currentMatch;
        match.score1 = score1;
        match.score2 = score2;
        match.winner = score1 > score2 ? match.player1 : match.player2;
        match.completed = true;

        // Advance winner to next round
        this.advanceWinner(match.round, match.matchIndex, match.winner);

        // Process any auto-advances that might result from this win
        this.processAllAutoAdvances();

        // Close modal
        this.matchModal.classList.remove('active');
        this.currentMatch = null;

        // Re-render bracket
        this.renderBracket();

        // Check if tournament is complete
        if (this.isTournamentComplete()) {
            this.showWinner();
        } else {
            this.highlightNextMatch();
        }
    }

    isTournamentComplete() {
        const finalMatch = this.bracket[this.bracket.length - 1][0];
        return finalMatch.completed;
    }

    showWinner() {
        const finalMatch = this.bracket[this.bracket.length - 1][0];
        this.winnerName.textContent = finalMatch.winner.name;
        this.winnerModal.classList.add('active');
    }

    resetTournament() {
        this.players = [];
        this.bracket = [];
        this.currentMatch = null;
        this.matchCounter = 0;

        // Reset UI
        this.updatePlayersList();
        this.winnerModal.classList.remove('active');
        this.matchModal.classList.remove('active');
        
        // Switch to registration phase
        this.tournamentPhase.classList.remove('active');
        this.registrationPhase.classList.add('active');
        
        this.playerNameInput.focus();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize tournament
const tournament = new KickerTournament();

// Add some CSS for shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    .shake {
        animation: shake 0.5s ease;
        border-color: #e74c3c !important;
    }
`;
document.head.appendChild(style);
