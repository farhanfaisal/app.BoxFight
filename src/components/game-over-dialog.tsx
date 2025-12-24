import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Player } from '@/lib/types';
import { Crown, PartyPopper, Users } from 'lucide-react';

interface GameOverDialogProps {
  winner: Player | 'draw' | null;
  player1Score: number;
  player2Score: number;
  onPlayAgain: () => void;
}

export function GameOverDialog({ winner, player1Score, player2Score, onPlayAgain }: GameOverDialogProps) {
  const isOpen = winner !== null;

  const getTitle = () => {
    if (winner === 'draw') return "It's a Draw!";
    return `Player ${winner} Wins!`;
  };

  const getDescription = () => {
    return `Final Score: Player 1 (${player1Score}) - Player 2 (${player2Score})`;
  };
  
  const getIcon = () => {
    if (winner === 'draw') return <Users className="h-12 w-12 text-muted-foreground" />;
    return <Crown className="h-12 w-12 text-yellow-500" />;
  }

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-background mb-4">
                {getIcon()}
            </div>
          <AlertDialogTitle className="text-center text-2xl font-bold">{getTitle()}</AlertDialogTitle>
          <AlertDialogDescription className="text-center text-lg">
            {getDescription()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={onPlayAgain} className="w-full">
            <PartyPopper className="mr-2 h-4 w-4" />
            Play Again
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
