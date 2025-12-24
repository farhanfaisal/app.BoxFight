'use client';

import { useEffect, useState } from 'react';
import type { Player, LineDirection } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface GameBoardProps {
  rows: number;
  cols: number;
  horizontalLines: (Player | 0)[][];
  verticalLines: (Player | 0)[][];
  squares: (Player | 0)[][];
  onLineClick: (row: number, col: number, direction: LineDirection) => void;
  currentPlayer: Player;
}

const DOT_RADIUS = 8;
const LINE_THICKNESS = 6;
const CELL_SIZE = 80;

export function GameBoard({
  rows,
  cols,
  horizontalLines,
  verticalLines,
  squares,
  onLineClick,
}: GameBoardProps) {
  const [windowSize, setWindowSize] = useState<{ width: number; height: number }>({ width: 800, height: 600 });

  useEffect(() => {
    const updateSize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const width = (cols - 1) * CELL_SIZE + DOT_RADIUS * 2;
  const height = (rows - 1) * CELL_SIZE + DOT_RADIUS * 2;

  const getPlayerColor = (player: Player) => {
    return player === 1 ? 'hsl(var(--primary))' : 'hsl(var(--accent))';
  };
  
  const getPlayerColorClass = (player: Player) => {
    return player === 1 ? 'fill-primary/20' : 'fill-accent/20';
  }

  const renderDots = () => {
    const dots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dots.push(
          <circle
            key={`dot-${r}-${c}`}
            cx={c * CELL_SIZE + DOT_RADIUS}
            cy={r * CELL_SIZE + DOT_RADIUS}
            r={DOT_RADIUS}
            className="fill-border"
          />
        );
      }
    }
    return dots;
  };

  const renderLinesAndClickables = () => {
    const elements = [];

    // Horizontal
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const owner = horizontalLines[r][c];
        const key = `h-line-${r}-${c}`;
        if (owner) {
          elements.push(
            <line
              key={key}
              x1={c * CELL_SIZE + DOT_RADIUS}
              y1={r * CELL_SIZE + DOT_RADIUS}
              x2={(c + 1) * CELL_SIZE + DOT_RADIUS}
              y2={r * CELL_SIZE + DOT_RADIUS}
              stroke={getPlayerColor(owner)}
              strokeWidth={LINE_THICKNESS}
              strokeLinecap="round"
              className="pointer-events-none"
            />
          );
        } else {
          elements.push(
            <rect
              key={key}
              x={c * CELL_SIZE + DOT_RADIUS}
              y={r * CELL_SIZE + DOT_RADIUS - LINE_THICKNESS * 2}
              width={CELL_SIZE}
              height={LINE_THICKNESS * 4}
              className="fill-transparent cursor-pointer hover:fill-primary/20"
              onClick={() => onLineClick(r, c, 'horizontal')}
            />
          );
        }
      }
    }

    // Vertical
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols; c++) {
        const owner = verticalLines[r][c];
        const key = `v-line-${r}-${c}`;
        if (owner) {
          elements.push(
            <line
              key={key}
              x1={c * CELL_SIZE + DOT_RADIUS}
              y1={r * CELL_SIZE + DOT_RADIUS}
              x2={c * CELL_SIZE + DOT_RADIUS}
              y2={(r + 1) * CELL_SIZE + DOT_RADIUS}
              stroke={getPlayerColor(owner)}
              strokeWidth={LINE_THICKNESS}
              strokeLinecap="round"
              className="pointer-events-none"
            />
          );
        } else {
          elements.push(
            <rect
              key={key}
              x={c * CELL_SIZE + DOT_RADIUS - LINE_THICKNESS * 2}
              y={r * CELL_SIZE + DOT_RADIUS}
              width={LINE_THICKNESS * 4}
              height={CELL_SIZE}
              className="fill-transparent cursor-pointer hover:fill-primary/20"
              onClick={() => onLineClick(r, c, 'vertical')}
            />
          );
        }
      }
    }
    return elements;
  };

  const renderSquares = () => {
    const squareElements = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const owner = squares[r][c];
        if (owner) {
          squareElements.push(
            <rect
              key={`square-${r}-${c}`}
              x={c * CELL_SIZE + DOT_RADIUS}
              y={r * CELL_SIZE + DOT_RADIUS}
              width={CELL_SIZE}
              height={CELL_SIZE}
              className={cn(getPlayerColorClass(owner), "pointer-events-none animate-in fade-in duration-500")}
            />
          );
        }
      }
    }
    return squareElements;
  };


  const maxBoardWidth = Math.min(width, windowSize.width * 0.8);
  const maxBoardHeight = Math.min(height, windowSize.height * 0.6);
  const scaleFactor = Math.min(maxBoardWidth / width, maxBoardHeight / height, 1);

  return (
    <ScrollArea className="w-full max-w-[90vw] p-4 bg-card rounded-lg shadow-md">
      <div className="flex items-center justify-center w-full">
        <svg 
          width={width * scaleFactor} 
          height={height * scaleFactor} 
          viewBox={`0 0 ${width} ${height}`}
          className="max-w-full max-h-[70vh]"
        >
          {renderSquares()}
          {renderLinesAndClickables()}
          {renderDots()}
        </svg>
      </div>
    </ScrollArea>
  );
}
