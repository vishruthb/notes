# Theory
Algebraic data types (ADTs) build complex data from sums and products.
- [[📦 Product Types|📦 Product types]] combine fields (logical **and**).
- [[🔀 Sum Types|🔀 Sum types]] choose between constructors (logical **or**).
- [[🌳 Recursive Types|🌳 Recursive types]] reference themselves.
- [[🌀 Polymorphic Data|🌀 Polymorphic data]] abstracts over element types.
### Expressiveness
Tuples, lists, `Maybe`, `Either`, user trees—all ADTs.
### Example
```haskell
data Result a
  = Success a
  | Failure String
```

> [!note]
> Pattern matching + compiler exhaustiveness = strong invariants.
# Implementation
Define once, then use in pattern matches, derive instances:
```haskell
data Color = Red | Green | Blue
  deriving (Eq, Show)
```

Deriving saves boilerplate for `Eq`, `Ord`, `Read`, `Show`, etc.