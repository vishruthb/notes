A compiler translates a program from a source language into machine instructions, in three stages that each hand a representation of the program to the next:
- The [[🚪 Front-end|🚪 front-end]] reads the source text, checks that it forms a valid program, and builds a structured representation of it.
- The [[⚗️ Middle-end|⚗️ middle-end]] analyzes and transforms the intermediate representation to make the code faster or smaller, independent of the source language or the target machine.
- The [[🏭 Back-end|🏭 back-end]] maps the optimized representation onto a real machine's instructions and registers.
