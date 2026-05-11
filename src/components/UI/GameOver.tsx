/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Trophy, RotateCcw, Home } from 'lucide-react';
import { PlayerId } from '../../types';
import { COLORS } from '../../constants';

interface GameOverProps {
  winnerId: PlayerId | 0;
  onRestart: () => void;
  onMenu: () => void;
}

export default function GameOver({ winnerId, onRestart, onMenu }: GameOverProps) {
  const winnerColor = winnerId === 0 ? '#fff' : (winnerId === 1 ? COLORS.P1 : winnerId === 2 ? COLORS.P2 : winnerId === 3 ? COLORS.P3 : COLORS.P4);

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-white p-8">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-4"
      >
        <Trophy className="w-32 h-32" style={{ color: winnerColor }} />
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-12"
      >
        <h2 className="text-6xl font-black uppercase tracking-tighter mb-2 italic">
          {winnerId === 0 ? 'IT\'S A DRAW!' : `PLAYER ${winnerId} WINS!`}
        </h2>
        <p className="text-white/40 font-mono tracking-widest uppercase">
          {winnerId === 0 ? 'Nobody survived the arena' : 'The Arena belongs to you'}
        </p>
      </motion.div>

      <div className="flex gap-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRestart}
          className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded-full font-bold uppercase tracking-tight hover:bg-cyan-400 transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
          PLAY AGAIN
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onMenu}
          className="flex items-center gap-2 bg-white/10 border border-white/20 text-white px-8 py-3 rounded-full font-bold uppercase tracking-tight hover:bg-white/20 transition-colors"
        >
          <Home className="w-5 h-5" />
          MAIN MENU
        </motion.button>
      </div>
    </div>
  );
}
