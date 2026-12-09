The front-end turns raw source text into a representation the rest of the compiler can work with, catching errors in the program along the way:
- [[🔍 Scanning|🔍 Scanning]] groups raw characters into tokens, with regular expressions to describe them and finite automata to recognize them.
- [[📄 Parsing|📄 Parsing]] checks that the stream of tokens forms a valid program according to the grammar, building a parse tree top-down with an LL(1) parser.
- [[🏷️ Attributes|🏷️ Attributes]] attach computations to the parse tree to handle semantic analysis, such as type checking and catching variables used before they're declared.
