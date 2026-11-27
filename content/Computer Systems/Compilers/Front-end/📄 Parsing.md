A parser's job is to take a stream of tokens from the scanner and determine if they form a valid program according to the grammar's rules. An LL(1) parser does this top-down, left-to-right, using **1 token of lookahead**. In order to build an LL(1) parser, we need a parsing table that tells us which production rule to use given a nonterminal $A$ and the next token $x$.

This process can be formalized into 3 steps.
#### Preface: grammar notation
A CFG has terminals which include actual tokens like $x$, $y$, $+$, nonterminals which are abstract categories like $S$, $\text{Expr}$, $\text{List}$, and production rules that can look like $A \rightarrow B C d$.

The symbol $\epsilon$ means empty. In practice, a production rule like $B \rightarrow \epsilon$ means that $B$ can produce nothing.
### 1. Compute first sets
$\text{FIRST}(X)$ is just telling us what terminals can $X$ start with.
- If $X$ is a terminal, first(X) = {X}
- If $X \rightarrow \epsilon$ is a production, we add $\epsilon$ to first(X)
- If $X \rightarrow Y_{1} Y_{2} Y_{3} ...$, we add $\text{FIRST}(Y_{1})$ minus $\epsilon$. If $\epsilon \in\text{FIRST}(Y_1)$, we also add $\text{FIRST}(Y_{2})$ minus $\epsilon$, and so on. If all of them can be $\epsilon$, then we add $\epsilon$.

**Example:**
```
1: S → A z
2: A → B D
3: B → x
4: B → ε
5: D → y
6: D → ε
```

We want to find first(S). We start with S -> A z, so we look at first(A), which is A -> B D. We then look at first(B), which gives B -> x, which gives {x}. We also have B -> ε, which gives {ε} as well. Following the same process for D, we have {y, ε}. Since both B and D can be ε, then A can as well. That means that first(A) = {x, y, ε}. However, S has z as well in S -> A z, so we conclude that first(S) = {x, y, z}.
### 2. Compute follow sets
follow(X) sets tell us what terminals can appear immediately after X in any derivation.
- Add EOF or \$ to follow(start symbol)
- If there's a production A -> α B β, add first(β) minus ε to follow(B)
- If there's a production A -> α B, or A -> α B β where ε $\in$ first(β), we add follow(A) to follow(B)

From the above example, we can start with follow(S) = {EOF}, as it's the start symbol. We then go to S -> A z. follow(A) gets first(z) = {z}, so follow(A) = {z}. Next is A -> B D, follow(B) gets first(D), giving us follow(B) = {y}. Since D can be ε, follow(B) also gets follow(A) = {z}, so follow(B) = {y, z}. Lastly, in A -> B D, follow(D) gets follow(A) = {z}, so follow(D) = {z}.
### 3. Compute first+ sets per production rule
This is what actually goes in the table.
- If ε $\notin$ first(α), first+(A -> α) = first(α)
- If ε $\in$ first(α), first+(A -> α) = first(α) $\cup$ follow(A)

If the right hand side can vanish entirely, then we'd choose this rule when we see anything that could follow A. Following the same example:
- Rule 1: S -> A z. first(A z) = {x, y, z}. No ε. first+ = {x, y, z}.
- Rule 2: A -> B D. first(B D) = {x, y, ε}. Since ε is present, first+ = {x, y} $\cup$ follow(A) = {x, y, z}
- Rule 3: B -> x, so first+ = {x}
- Rule 4: B -> ε, since ε is present, first+ = follow(B) = {y, z}.
- Rule 5: D -> y, so first+ = {y}
- Rule 6: D -> ε, since ε is present, first+ = follow(D) = {z}.

Now, all we need to do is just fill in the LL(1) table. For each rule A -> α, we put that rule number in the table[A, t] for every terminal t in first+(A -> α).

|     | x   | y   | z   | EOF |
| --- | --- | --- | --- | --- |
| S   | 1   | 1   | 1   | err |
| A   | 2   | 2   | 2   | err |
| B   | 3   | 4   | 4   | err |
| D   | err | 5   | 6   | err |

> [!important]
> A grammar is LL(1) iff no cell in this table has more than one rule. If two rules for the same nonterminal have overlapping first+ sets, we have a conflict and the grammar is not LL(1).

The skeleton parser uses this table with a stack, pushing EOF then the start symbol. It loops if the top-of-stack is a terminal, matching it with current input and pop. If it is a nonterminal, we look up `TABLE[TOS, curr_word]`, pop TOS, and push the RHS in reverse order. It's done when both stack + input are EOF.