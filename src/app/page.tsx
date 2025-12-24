
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { GameBoard } from '@/components/game-board';
import { PlayerHUD } from '@/components/player-hud';
import { GameOverDialog } from '@/components/game-over-dialog';
import { Button } from '@/components/ui/button';
import { RotateCw, ChevronDown } from 'lucide-react';
import type { Player, LineDirection } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type GridSize = { rows: number; cols: number };

const createEmptyGrid = <T,>(rows: number, cols: number, fill: T): T[][] =>
  Array.from({ length: rows }, () => Array(cols).fill(fill));

const initializeGameState = (gridSize: GridSize) => {
  const { rows, cols } = gridSize;
  const horizontalLines = createEmptyGrid<Player | 0>(rows, cols - 1, 0);
  const verticalLines = createEmptyGrid<Player | 0>(rows - 1, cols, 0);
  const squares = createEmptyGrid<Player | 0>(rows - 1, cols - 1, 0);
  
  return {
    horizontalLines,
    verticalLines,
    squares,
    playerScores: { player1: 0, player2: 0 },
    currentPlayer: 1 as Player,
  };
};

export default function Home() {
  const [gridSize, setGridSize] = useState<GridSize>({ rows: 5, cols: 5 });
  const [gameState, setGameState] = useState(() => initializeGameState(gridSize));
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [pendingGridSize, setPendingGridSize] = useState<GridSize | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const totalSquares = (gridSize.rows - 1) * (gridSize.cols - 1);

  const resetGame = useCallback((newGridSize?: GridSize) => {
    const sizeToUse = newGridSize || gridSize;
    if (newGridSize && (newGridSize.rows !== gridSize.rows || newGridSize.cols !== gridSize.cols)) {
      setGridSize(sizeToUse);
    }
    setGameState(initializeGameState(sizeToUse));
    setWinner(null);
  }, [gridSize]);

  const handleGridSizeChange = (newSize: GridSize) => {
    if (newSize.rows === gridSize.rows && newSize.cols === gridSize.cols) return;
    setPendingGridSize(newSize);
    setIsConfirmDialogOpen(true);
  };

  const confirmReset = () => {
    if (pendingGridSize) {
      resetGame(pendingGridSize);
    }
    setIsConfirmDialogOpen(false);
    setPendingGridSize(null);
  };

  useEffect(() => {
    if (!gameState) return;
    const { player1, player2 } = gameState.playerScores;
    const totalScore = player1 + player2;

    if (totalScore > 0 && totalScore === totalSquares) {
      if (player1 > player2) {
        setWinner(1);
      } else if (player2 > player1) {
        setWinner(2);
      } else {
        setWinner('draw');
      }
    }
  }, [gameState.playerScores, totalSquares]);

  const handleLineClick = useCallback((row: number, col: number, direction: LineDirection) => {
    if (winner) return;

    let { horizontalLines, verticalLines, currentPlayer, squares, playerScores } = gameState;

    if ((direction === 'horizontal' && horizontalLines[row][col]) || (direction === 'vertical' && verticalLines[row][col])) {
      return; 
    }
    
    const newHorizontalLines = horizontalLines.map(r => [...r]);
    const newVerticalLines = verticalLines.map(r => [...r]);

    if (direction === 'horizontal') {
      newHorizontalLines[row][col] = currentPlayer;
    } else {
      newVerticalLines[row][col] = currentPlayer;
    }

    let newSquaresCompleted = 0;
    const newSquares = squares.map(r => [...r]);
    const newScores = { ...playerScores };

    for (let r = 0; r < gridSize.rows - 1; r++) {
      for (let c = 0; c < gridSize.cols - 1; c++) {
        if (
          !newSquares[r][c] &&
          newHorizontalLines[r][c] &&
          newHorizontalLines[r + 1][c] &&
          newVerticalLines[r][c] &&
          newVerticalLines[r][c + 1]
        ) {
          newSquares[r][c] = currentPlayer;
          newSquaresCompleted++;
          if (currentPlayer === 1) {
            newScores.player1++;
          } else {
            newScores.player2++;
          }
        }
      }
    }

    const nextPlayer = newSquaresCompleted > 0 ? currentPlayer : (currentPlayer === 1 ? 2 : 1);

    setGameState({
      horizontalLines: newHorizontalLines,
      verticalLines: newVerticalLines,
      squares: newSquares,
      playerScores: newScores,
      currentPlayer: nextPlayer,
    });
  }, [gameState, winner, gridSize]);


  if (!isClient) {
    const boardWidth = Math.min((gridSize.cols - 1) * 80 + 8 * 2, 800);
    const boardHeight = Math.min((gridSize.rows - 1) * 80 + 8 * 2, 600);
    return (
        <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8">
            <header className="mb-8 text-center">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    DotConnect Duel
                </h1>
                <p className="text-muted-foreground mt-2">Claim the most squares to win!</p>
            </header>

            <div className="flex flex-col lg:flex-row items-center justify-center w-full max-w-[95vw] gap-4 lg:gap-8">
                <Skeleton className="w-48 h-[124px]" />
                <div className="p-4 bg-card rounded-lg shadow-md flex-1 max-w-[90vw]">
                  <Skeleton className="w-full max-w-full" style={{ width: boardWidth, height: boardHeight, maxWidth: "100%" }} />
                </div>
                <Skeleton className="w-48 h-[124px]" />
            </div>

            <footer className="mt-8">
                <Button variant="outline" disabled>
                    <RotateCw className="mr-2 h-4 w-4" />
                    New Game
                </Button>
            </footer>
        </main>
    )
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          DotConnect Duel
        </h1>
        <p className="text-muted-foreground mt-2">Claim the most squares to win!</p>
      </header>

      <div className="flex flex-col lg:flex-row items-center justify-center w-full max-w-[95vw] gap-4 lg:gap-8">
        <PlayerHUD
          player={1}
          score={gameState.playerScores.player1}
          isCurrentPlayer={gameState.currentPlayer === 1}
        />

        <div className="flex flex-col items-center gap-4 order-first lg:order-none flex-1">
          <GameBoard
            rows={gridSize.rows}
            cols={gridSize.cols}
            horizontalLines={gameState.horizontalLines}
            verticalLines={gameState.verticalLines}
            squares={gameState.squares}
            onLineClick={handleLineClick}
            currentPlayer={gameState.currentPlayer}
          />
        </div>

        <PlayerHUD
          player={2}
          score={gameState.playerScores.player2}
          isCurrentPlayer={gameState.currentPlayer === 2}
        />
      </div>
      
      <footer className="mt-8 flex gap-2">
        <Button onClick={() => resetGame()} variant="outline">
          <RotateCw className="mr-2 h-4 w-4" />
          New Game
        </Button>
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="outline">
                    Grid Size: {gridSize.rows}x{gridSize.cols}
                    <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" side="top">
                <DropdownMenuItem onClick={() => handleGridSizeChange({rows: 5, cols: 5})}>5x5</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleGridSizeChange({rows: 8, cols: 8})}>8x8</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleGridSizeChange({rows: 12, cols: 12})}>12x12</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleGridSizeChange({rows: 16, cols: 16})}>16x16</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </footer>

      <GameOverDialog
        winner={winner}
        player1Score={gameState.playerScores.player1}
        player2Score={gameState.playerScores.player2}
        onPlayAgain={() => resetGame()}
      />

      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Game?</AlertDialogTitle>
            <AlertDialogDescription>
              Changing the grid size will reset the current game. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setIsConfirmDialogOpen(false); setPendingGridSize(null); }}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReset}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
