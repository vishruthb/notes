# Theory
Combinators are functions that manipulate functions.

| Combinator | Type | Purpose |
|------------|------|---------|
| `(.)` | $$ (b \to c) \to (a \to b) \to a \to c $$ | Composition |
| `flip` | $$ (a \to b \to c) \to b \to a \to c $$ | Swap arguments |
| `($)` | $$ (a \to b) \to a \to b $$ | Low‑precedence application |
| `id` | $$ a \to a $$ | Identity |
### Eta-conversion
- **Expansion**: $f \;\Longrightarrow\; \lambda x.\, f\,x$
- **Contraction**: $\lambda x.\, f\,x \;\Longrightarrow\; f$ (when $x$ not free in $f$)
# Implementation
```haskell
-- Point‑free rewrite
sumOfSquares = sum . map (^2)

-- Re‑order for foldl
foldl (flip (:)) [] xs   ==   reverse xs
```