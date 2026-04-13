import React, { useState } from 'react';

function ScoreEntry({ players, onSaveRound, onCancel, history }) {
    const [roundScores, setRoundScores] = useState(
        players.reduce((acc, p) => ({ ...acc, [p.name]: "" }), {})
    );

    const handleInputChange = (playerName, value) => {
      const numericValue = value === "" ? "" : parseInt(value);
        setRoundScores({
            ...roundScores,
            [playerName]: numericValue
        });
    };

    const totalPoints = Object.values(roundScores).reduce((a, b) => (a || 0) + (b || 0), 0);
    const allowedTotals = [210, 250, 290, 330, 370];
    const isValid = allowedTotals.includes(totalPoints);
    
    return (
        <div className="score-modal">
            <h3>Round {history.length + 1}</h3>
            <p className={`status ${isValid ? 'valid' : 'invalid'}`}>
            {isValid ? `✓ Total: ${totalPoints}` : `Total: ${totalPoints}`}
            </p>

            <div className="input-grid">
                {players.map((player) => (
                    <div key={player.name} className="input-row">
                        <label>{player.name}</label>
                        <input
                            type="number"
                            inputMode="numeric"
                            value={roundScores[player.name]}
                            onChange={(e) => handleInputChange(player.name, e.target.value)}
                            placeholder="0"
                        />
                    </div>
                ))}
            </div>

            <div className="Modal-Actions">
                <button className="btn-cancel"
                    onClick={onCancel}>
                    Cancel
                </button>
                <button
                    className="btn-save"
                    disabled={!isValid}
                    onClick={() => onSaveRound(roundScores)}
                    >
                    Save Round
                </button>
            </div>

            {history.length > 0 && (
                <div className="history-section">
                <h4>Previous Rounds</h4>
                <table>
            <thead>
              <tr>
                {players.map(p => <th key={p.name}>{p.name[0]}</th>)}
              </tr>
            </thead>
            <tbody>
              {history.map((round, i) => (
                <tr key={i}>
                  {players.map(p => <td key={p.name}>{round[p.name]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ScoreEntry;