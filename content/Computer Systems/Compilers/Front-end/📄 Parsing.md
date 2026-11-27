A parser's job is to take a stream of tokens from the scanner and determine if they form a valid program according to the grammar's rules. An LL(1) parser does this top-down, left-to-right, using **1 token of lookahead**. In order to build an LL(1) parser, we need a parsing table that tells us which production rule to use given a nonterminal $A$ and the next token $x$.

This process can be formalized into 3 steps.
#### Preface: grammar notation
A CFG has terminals which include actual tokens like $x$, $y$, $+$, nonterminals which are abstract categories like $S$, $\text{Expr}$, $\text{List}$, and production rules that can look like $A \rightarrow B C d$.

The symbol $\epsilon$ means empty. In practice, a production rule like $B \rightarrow \epsilon$ means that $B$ can produce nothing.
### 1. Compute first sets
$\text{FIRST}(X)$ is just telling us what terminals can x start with.
- If $X$ is a terminal, first(x) = {x}
- If $X \rightarrow \epsilon$ is a production, we add $\epsilon$ to first(x)
- If $X \rightarrow Y_{1} Y_{2} Y_{3} ...$, we add $\text{FIRST}(Y_{1})$ minus $\epsilon$. If $\epsilon \in\text{FIRST}(Y_1)$, we also $\text{FIRST}(Y_{2})$ minus $\epsilon$, and so on. If all of them can be $\epsilon$, then we add $\epsilon$.

**Example:**
```
1: S → A z
2: A → B D
3: B → x
4: B → ε
5: D → y
6: D → ε
```

We want to find first(s). We start with s -> a z, so we look at first(a), which is a -> b d. We then look at first(b), which gives b -> x, which gives {x}. We also have b -> e, which gives {e} as well. Following the same process for d, we have {y, e}. Since both b and d can be e, then a can as well. That means that first(a) = {x, y, e}. However, s has z as well in s -> a z, so we conclude that first(s) = {x, y, z}.
### 2. Compute follow sets
follow(x) sets tell us what terminals can appear immediately after x in any derivation.
- Add EOF or \$ to follow(start symbol)
- If there's a production a -> a b b, add first(b) minus e to follow(b)
- If there's a production a -> a b or a -> a b b where e $\in$ first(b), we add follow(a) to follow(b)

From the above example, we can start with follow(s) = {EOF}, as it's the start symbol. We then go to s -> a z. follow(a) gets first(z) = {z}, so follow(a) = {z}. Next is a -> b d, follow(b) gets first(d), giving us follow(b) = {y}. Since d can be e, follow(b) also gets follow(a) = {z}, so follow(b) = {y, z}. Lastly, in a -> b d, follow(d) gets follow(a) = {z}, so follow(d) = {z}.
### 3. Compute first+ sets per production rule
This is what actually goes in the table.
- If e $\notin$ first(rhs), first+(a -> a) = first(a)
- If e $\in$ first(rhs), first+(a -> a) = first(a) $\cup$ follow(a)

If the right hand side can vanish entirely, then we'd choose this rule when we see anything that could follow a. Following the same example:
- Rule 1: s -> a z. first(az) = {x, y, z}. No e. first+ = {x, y, z}.
- Rule 2: a -> b d. first(bd) = {x, y, e}. Since e is present, first+ = {x, y} $\cup$ follow(a) = {x, y, z}
- Rule 3: b -> x, so first+ = {x}
- Rule 4: b -> e, since e is present, first+ = follow(b) = {y, z}.
- Rule 5: d -> y, so first+ = {y}
- Rule 6: d -> e, since e is present, first+ = follow(d) = {z}.

Now, all we need to do is just fill in the LL(1) table. For each rule a -> a, we put that rule number in the table[a, t] for every terminal t in first+(a -> a).

|     | x   | y   | z   | EOF |
| --- | --- | --- | --- | --- |
| s   | 1   | 1   | 1   | err |
| a   | 2   | 2   | 2   | err |
| b   | 3   | 4   | 4   | err |
| d   | err | 5   | 6   | err |

> [!important]
> A grammar is LL(1) iff no cell in this table has more than one rule. If two rules for the same nonterminal have overlapping first+ sets, we have a conflict and the grammar is not LL(1).

The skeleton parser uses this table with a stack, pushing EOF then the start symbol. It loops if the top-of-stack is a terminal, matching it with current input and pop. If it is a nonterminal, we look up `TABLE[TOS, curr_word]`, pop TOS, and push the RHS in reverse order. It's done when both stack + input are EOF.