import type { HaskellClauseId } from './hanoiHaskell';

export const HASKELL_SOURCE_TEXT = `{- Largest accepted value is 20. Runtimes start to become unreasonable when n > 20.
 - Returns ([404],[404],[404], 0) if n < 1 || n > 20.
 - The first three elements of the output tuple are lists that represent the three rods.
 - The last element of the output tuple is an integer that is the number of recursive
   calls it took to solve the puzzle.
 - Performs the first move operation in the initial call to towers. -}
hanoi :: Int -> ([Int],[Int],[Int], Int)
hanoi n
    | n == 2          = ([], [], [1,2], 3)
    | n < 1 || n > 20 = ([404],[404],[404], 0)
    | otherwise       = towers ([2..n] ++ [0]) [1,0] [0] 1



{- Explicitly simulates the decision-making and movements required to solve the puzzle.
 - Counts iterations and changes behavior depending on whether the count is even or odd. -}
towers :: [Int] -> [Int] -> [Int] -> Int -> ([Int],[Int],[Int], Int)
towers [0] tB [0] k = ([], init tB, [], k)
towers [0] [0] tC k = ([], [], init tC, k)
towers tA@(a:popA) tB@(b:popB) tC@(c:popC) k
    | (k \`mod\` 2) > 0 = oddOp
    | otherwise       = evenOp
    where
        kpp = k + 1
        oddOp = moveTop tA tB tC kpp
        evenOp
            | a == 1 = towers popA (a:tB) tC kpp
            | b == 1 = towers tA popB (b:tC) kpp
            | c == 1 = towers (c:tA) tB popC kpp



{- Called when the iteration count is odd.
 - Determines where the top/smallest element should go next. -}
moveTop :: [Int] -> [Int] -> [Int] -> Int -> ([Int],[Int],[Int], Int)
moveTop tA@(a:popA) tB@(b:popB) tC@(c:popC) k
    | a == 1 = bAndC
    | b == 1 = aAndC
    | c == 1 = aAndB
    where
        secondSmall i j = minThree i j 0
        bAndC
            | (secondSmall b c) == b = towers tA popB (b:tC) k
            | otherwise              = towers tA (c:tB) popC k
        aAndC
            | (secondSmall c a) == c = towers (c:tA) tB popC k
            | otherwise              = towers popA tB (a:tC) k
        aAndB
            | (secondSmall a b) == a = towers popA (a:tB) tC k
            | otherwise              = towers (b:tA) popB tC k
    
    

-- Helper that determines the minimum of three integers.
minThree :: Int -> Int -> Int -> Int
minThree x 0 0 = x
minThree 0 y 0 = y
minThree 0 0 z = z
minThree x y 0 = min x y
minThree x 0 z = min x z  
minThree 0 y z = min y z
minThree x y z = min x $ min y z`;

export const HASKELL_LINES: readonly string[] = HASKELL_SOURCE_TEXT.split('\n');

export const CLAUSE_LINE_MAP: Record<HaskellClauseId, readonly number[]> = {
  hanoi_guard_n2: [9],
  hanoi_guard_404: [10],
  hanoi_init_call: [11],
  towers_base_B: [18],
  towers_base_C: [19],
  towers_odd_op: [21, 24, 25],
  towers_even_op_a: [22, 24, 26, 27],
  towers_even_op_b: [22, 24, 26, 28],
  towers_even_op_c: [22, 24, 26, 29],
  moveTop_bAndC_takeB: [37, 41, 42, 43],
  moveTop_bAndC_takeC: [37, 41, 42, 44],
  moveTop_aAndC_takeC: [38, 41, 45, 46],
  moveTop_aAndC_takeA: [38, 41, 45, 47],
  moveTop_aAndB_takeA: [39, 41, 48, 49],
  moveTop_aAndB_takeB: [39, 41, 48, 50],
  minThree_x00: [56],
  minThree_0y0: [57],
  minThree_00z: [58],
  minThree_xy0: [59],
  minThree_x0z: [60],
  minThree_0yz: [61],
  minThree_xyz: [62],
};

export function getHighlightedLines(clauses: readonly HaskellClauseId[]): Set<number> {
  const result = new Set<number>();
  for (const clause of clauses) {
    for (const line of CLAUSE_LINE_MAP[clause]) {
      result.add(line);
    }
  }
  return result;
}
