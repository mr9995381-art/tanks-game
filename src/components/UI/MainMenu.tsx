/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Trophy, Play, Settings, Users, Keyboard } from 'lucide-react';
import { COLORS } from '../../constants';
import { PlayerId } from '../../types';

interface MainMenuProps {
  onStart: () => void;
  scores: Record<PlayerId, number>;
}

export default function MainMenu({ onStart, scores }: MainMenuProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] text-white p-8">
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, type: 'spring' }}
        className="text-center mb-12"
      >
        <h1 className="text-8xl font-black italic tracking-tighter mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 select-none">
          NEON<span className="text-cyan-400">TANK</span>
        </h1>
        <p className="text-cyan-400/60 uppercase tracking-[0.5em] text-sm font-bold">Arena Battle Royale</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 max-w-2xl w-full">
        <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-4"
        >
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-default">
                <div className="flex items-center gap-3 mb-4">
                    <Keyboard className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">Controls</h3>
                </div>
                <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">P1 (Cyan)</span>
                        <div className="flex gap-4">
                            <span className="text-cyan-400 font-bold">Wins: {scores[1]}</span>
                            <span>WASD + Space</span>
                        </div>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">P2 (Pink)</span>
                        <div className="flex gap-4">
                            <span className="text-pink-500 font-bold">Wins: {scores[2]}</span>
                            <span>Arrows + Enter</span>
                        </div>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">P3 (Green)</span>
                        <div className="flex gap-4">
                            <span className="text-green-500 font-bold">Wins: {scores[3]}</span>
                            <span>IJKL + U</span>
                        </div>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">P4 (Yellow)</span>
                        <div className="flex gap-4">
                            <span className="text-yellow-500 font-bold">Wins: {scores[4]}</span>
                            <span>N8456 + N0</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>

        <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col gap-4"
        >
             <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-default h-full">
                <div className="flex items-center gap-3 mb-4">
                    <Settings className="w-5 h-5 text-pink-500" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-pink-500">Power-ups</h3>
                </div>
                <ul className="space-y-2 text-xs text-white/70">
                    <li className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                        <span>Speed Boost x1.5</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                        <span>Rapid Fire x2</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                        <span>Invincibility Shield</span>
                    </li>
                    <li className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span>Emergency Repair</span>
                    </li>
                </ul>
            </div>
        </motion.div>
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart}
        className="group relative flex items-center gap-4 bg-white text-black px-12 py-4 rounded-full font-black uppercase tracking-tighter text-2xl hover:bg-cyan-400 transition-colors"
      >
        <Play className="fill-current w-6 h-6" />
        START BATTLE
        <div className="absolute -inset-1 bg-white/20 blur-xl group-hover:bg-cyan-400/50 rounded-full transition-all opacity-0 group-hover:opacity-100"></div>
      </motion.button>

      <p className="mt-8 text-white/20 font-mono text-[10px] uppercase tracking-widest">Supports up to 4 players on one keyboard</p>
    </div>
  );
}
