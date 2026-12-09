The back-end maps the optimized intermediate representation onto a real machine, with its own instructions, latencies, and limited registers:
- [[🧩 Instruction Selection|🧩 Instruction selection]] chooses the cheapest machine instructions that implement each piece of the IR.
- [[↕️ Instruction Scheduling|↕️ Instruction scheduling]] reorders instructions to fill the cycles spent waiting on the results of slower ones.
- [[🎨 Register Allocation|🎨 Register allocation]] maps the IR's unlimited virtual registers onto the machine's few physical ones, using liveness analysis.
