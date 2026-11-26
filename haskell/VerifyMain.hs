module Main (main) where

import Hanoi (hanoi)

formatList :: [Int] -> String
formatList xs = show xs

main :: IO ()
main = mapM_ printCase [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 21]
  where
    printCase n =
      let (tA, tB, tC, k) = hanoi n
      in putStrLn (show n ++ "|" ++ formatList tA ++ "|" ++ formatList tB ++ "|" ++ formatList tC ++ "|" ++ show k)
