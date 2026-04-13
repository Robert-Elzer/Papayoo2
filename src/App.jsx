import React, { useState, useEffect } from 'react';
import './App.css';
import ScoreEntry from './ScoreEntry';

function App() {
  const [players, setPlayers] = useState([]);
  const [history, setHistory] = useState([]);
  const [setIsAddingScore] = useState(false);
  const [playerName, setPlayerName] = useState(""); 
  const [gameStarted, setGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [currentRoundScores, setCurrentRoundScores] = useState({});
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleSaveRound = (newScores) => {
    const updatedPlayers = players.map(p => ({
      ...p,
      score: p.score + (newScores[p.name] || 0)
    }));
    setPlayers(updatedPlayers);
    setHistory([...history, newScores]);
    setIsAddingScore(false);
  }

  const addPlayer = () => {
    if (playerName.trim() && players.length < 8) {
      setPlayers([...players, { name: playerName.trim(), score: 0 }]);
      setPlayerName(""); // Clear input after adding
    }
  };

  const handleScoreChange = (name, value) => {
    setCurrentRoundScores(prev => ({
      ...prev,
      [name]: value === "" ? "" : Number(value)
    }));
  };

  const currentTotal = Object.values(currentRoundScores).reduce((acc, score) => acc + (Number(score) || 0), 0 );
  const allowedTotals = [210, 250, 290, 330, 370];
  const isValidTotal = allowedTotals.includes(currentTotal);

  const submitRound = () => {
    if (!isValidTotal) return;
    
    // 1. Update player totals
    const updatedPlayers = players.map(p => ({
      ...p,
      score: p.score + (currentRoundScores[p.name] || 0)
    }));
    
    // 2. Update state
    setPlayers(updatedPlayers);
    setHistory([...history, { ...currentRoundScores }]);
    
    // 3. Clear the inputs by resetting state to an empty object
    setCurrentRoundScores({}); 
  };

  // Load data on initial start
  useEffect(() => {
    const savedPlayers = localStorage.getItem('papayoo_players');
    const savedHistory = localStorage.getItem('papayoo_history');
    const savedGameStarted = localStorage.getItem('papayoo_gameStarted');

    if (savedPlayers) setPlayers(JSON.parse(savedPlayers));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedGameStarted) setGameStarted(JSON.parse(savedGameStarted));
  }, []);

  //Save data on chamge
  useEffect(() => {
    localStorage.setItem('papayoo_players', JSON.stringify(players));
    localStorage.setItem('papayoo_history', JSON.stringify(history));
    localStorage.setItem('papayoo_gameStarted', JSON.stringify(gameStarted));
  }, [players, history, gameStarted]);

  //Clear storage when starting a new game
  const resetGame = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="app-container">
      <div className="background-layer">
        <img src="/src/assets/Papayoo.webp" alt="Papayoo Background" className="watermark" />
      </div>
      
    
      <main className="content-layer">
        <h1>Papayoo Score Counter</h1>

        {/* SHOW SETUP ONLY IF GAME NOT STARTED */}
        {!gameStarted && (
          <div className="setup-container">
            <div className="input-group">
              <input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter player name..."
                onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
              />
              <button onClick={addPlayer} className="btn-add">Add Player</button>
            </div>
            
            <ul className="player-list">
              {players.map((p, i) => (
                <li key={i}>
                  {p.name}
                  <button onClick={() => setPlayers(players.filter((_, index) => index !== i))} className="btn-delete">
                    x
                  </button>
                </li>
              ))}
            </ul>

            <button
              className="btn-start"
              disabled={players.length < 3 || players.length > 8}
              onClick={() => setGameStarted(true)}
            >
              Start Game
            </button>
            
            {players.length < 3 && <p className="hint">(Minimum 3 players required)</p>}
            {players.length > 8 && <p className="hint">(Maximum 8 players allowed)</p>}
          </div>
        )} 

        {gameStarted && !isGameOver && (        
          <div className="game-screen-unified">
          <h2>Round {history.length + 1}</h2>

          <div className="round-entry-form">
          {players.map((p) => (
            <div key={p.name} className="entry-card">
            <label>{p.name}</label>
            <input
            type="number"
            inputMode="numeric"
            placeholder='0'
            value={currentRoundScores[p.name] === undefined ? "" : currentRoundScores[p.name]}
            onChange={(e) => handleScoreChange(p.name, e.target.value)}
            /> 
            </div>
          ))}

          <p className={`math-hint ${isValidTotal ? 'valid' : 'invalid'}`}>
            Current Total: {currentTotal}
            {!isValidTotal && " (Must be 210, 250, 290, 330 or 370)"}
          </p>

          <button
          className="btn-submit-round"
          onClick={submitRound}
          disabled={!isValidTotal}
          >
          Submit Round Scores
          </button>
          </div>

          <button
          className="btn-end-game"
          onClick={() => setIsGameOver(true)}
          >
          End Game & see results
          </button>
        
  <button className="fab-history" onClick={() => setIsHistoryOpen(true)}>
  📊 View History
</button>

{isHistoryOpen && (
  <div className="modal-overlay">
    <div className="history-drawer">
      <div className="drawer-header">
        <h3>Game History</h3>
        <button onClick={() => setIsHistoryOpen(false)}>Close ✕</button>
      </div>
      
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Rd</th>
              {players.map(p => <th key={p.name}>{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {history.map((round, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                {players.map(p => <td key={p.name}>{round[p.name] || 0}</td>)}
              </tr>
            ))}
            <tr className="total-row sticky-bottom">
              <td><strong>Σ</strong></td>
              {players.map(p => <td key={p.name}><strong>{p.score}</strong></td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}
        </div>
        )} 
        
          {isGameOver && (
            <div className="modal-overlay">
              <div className="Winner-card results-view">
                <h2>🏆 Final Results 🏆</h2>
                <div className="winner-list">
                {[...players].sort((a, b) => a.score - b.score).map((p, i) => (
                  <div key={p.name} className={`rank-row ${i === 0 ? 'first-place' : ''}`}>
                    <span className='rank-num'>{i + 1}</span>
                    <span className='rank-name'>{p.name}</span>
                    <span className='rank-score'>{p.score} <small>pts</small></span>
                  </div>
                ))}
                </div>
                <button onClick={resetGame}
                className='btn-new-game'>
                New Game
                </button>
              </div>
            </div>
          )}
      </main>
    </div>
  );
}

export default App;