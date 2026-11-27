An operating system (OS) sits between applications and hardware, providing abstractions to the applications and implementing abstractions and managing resources for the hardware.
# OS & hardware
- Resource allocation
- Resource reclamation
- Protection (between & from applications) and interactions rely on hardware support
# OS & applications
- The OS defines a set of logical resources (objects) and a set of well-defined operations on these objects (interfaces)
	- Files: create, read, write
	- Threads: create, yield, exit
- Provides illusion of "infinite memory" or "sole application running"
# Design
## User level:
- Application, libraries
- Run in user mode, **cannot execute privileged instructions**
## Kernel level:
- Portable OS layer & machine-dependent layer
- Run in kernel mode, **can execute privileged instructions**
# Protections
OS uses:
- [🚑 Privileged instructions](🚑%20Privileged%20Instructions.md)
- [[🧠 Memory Protections|🧠 Memory protections]]
To protect itself from applications and protect applications from each other, while still performing special tasks like managing resources
# Interactions
OS is essentially a giant interrupt handler, so once the system is booted up, all entries to the kernel occurs due to [[🎡 Events|🎡 events]] such as:
- [[💥 Faults|💥 Faults]]
- [[📞 System Calls|📞 System calls]]
- Timer and I/O [[🛑 Interrupts|🛑 interrupts]]

This happens via events at the user level and through the dispatcher at the kernel level that directs to interrupt service routines, system services, and fault handlers within the OS.
# Referencing data
- Processes and the OS are in different address spaces
- Use names instead of pointers, such as the integer object handles or descriptors such as the Unix file descriptors
# Processes
- A [[🏠 Process|🏠 process]] is the OS's abstraction for a running program, used to manage execution, scheduling, and other resources. Includes things such as an address space, OS resources and accounting information, and execution state
# Threads
- [[🧍🏼‍♂️Threads|🧍🏼‍♂️Threads]] are sequential execution streams within a process, allowing us to divide a process into smaller, concurrent units of work.
# Concurrency
[[🚴‍♂️ Concurrency|🚴‍♂️ Concurrency]] allows for multiple tasks to be in progress at once.
- Application benefits:
	- Web servers -> handle multiple requests simultaneously
	- Multicore -> utilize multiple cores with one application
	- Overlapping I/O -> perform multiple I/O operations in parallel
- Can use multiple processes by 1) creating several processes (e.g. via `fork()`) and 2) setting up a shared memory region between them
- Inefficient due to space and time
	- Space: PCBs, memory-management state (page tables)
	- Time: create data structures, fork and copy address space
- Cooperating processes share same code and data (address space) and resources (file, sockets, etc.), but have their own execution state (PC, SP, registers)
- [[💀 Deadlock|💀 Deadlock]]s happens when two or more threads each hold one resource and wait indefinitely for the other's.
# Synchronization primitives
Locks are useful for implementing critical sections, but have limited semantics as they just provide mutual exclusion, which doesn't solve all synchronization problems. Ideally, we'd like to be able to wait for shared resources to become available, allow multiple threads to generate different resources, and use certain conditions to decide when to enter a critical section.
- [[🔗 Semaphores|🔗 Semaphores]] allow us to enforce critical sections via mutual exclusion while enabling coordination between threads via scheduling, helping us solve problems like producer-consumer and reader-writer
- [[🔮 Condition Variables|🔮 Condition variables]] allow a thread to sleep until another signals that a condition is true. Always used with a **lock**.
- [[🖥️ Monitors|🖥️ Monitors]] provide a high-level construct that bundles a mutex and its condition variables into one object.
# CPU scheduling
The [[🗓️ Scheduler|🗓️ scheduler]] allows for CPU resources to be shared across processes or threads by time-slicing the CPU.
# Managing memory
[[🍎 Memory Management|🍎 Memory management]] allows us to share the memory on one server amongst many processes.
