The middle-end analyzes and transforms the program between the front-end and the back-end, optimizing it without depending on the source language or the target machine:
- [[🌉 Intermediate Representation|🌉 Intermediate representation]] forms the bridge between the front-end and back-end, as structural graphs or linear three-address code.
- [[🔬 Data Flow|🔬 Data flow]] analysis defines equations over the control-flow graph and iterates them to a fixed point, to learn facts like which definitions reach a point in the program.
