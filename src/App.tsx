/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/UI/MainMenu';
import GameOver from './components/UI/GameOver';
import { GameState, PlayerId } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [winner, setWinner] = useState<PlayerId | null>(null);
  const [scores, setScores] = useState<Record<PlayerId, number>>({ 1: 0, 2: 0, 3: 0, 4: 0 });

  const startGame = () => {
    setGameState('PLAYING');
    setWinner(null);
  };

  const handleGameOver = (winnerId: PlayerId | 0) => {
    if (winnerId !== 0) {
      setScores(prev => ({ ...prev, [winnerId]: prev[winnerId] + 1 }));
      setWinner(winnerId);
    } else {
      setWinner(null);
    }
    setGameState('GAMEOVER');
  };

  const goMenu = () => {
    setGameState('MENU');
    setWinner(null);
  };

  return (
    <div className="min-h-screen bg-[#020202] flex items-center justify-center p-4 selection:bg-cyan-500/30">
      <div className="w-full max-w-7xl">
        <AnimatePresence mode="wait">
          {gameState === 'MENU' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.3 }}
            >
              <MainMenu onStart={startGame} scores={scores} />
            </motion.div>
          )}

          {gameState === 'PLAYING' && (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center"
            >
              <GameCanvas onGameOver={handleGameOver} />
            </motion.div>
          )}

          {gameState === 'GAMEOVER' && (
            <motion.div
              key="gameover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <GameOver 
                winnerId={winner ?? 0} 
                onRestart={startGame} 
                onMenu={goMenu} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

