export type Player = 1 | 2;

export type LineDirection = 'horizontal' | 'vertical';

export interface Line {
  row: number;
  col: number;
  direction: LineDirection;
}
