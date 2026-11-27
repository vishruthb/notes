A sequential execution stream within a process (PC, SP, registers)
- Each thread is bound to a single process, but a process can have multiple threads
- Threads are the basic **unit of scheduling**, processes serve as the **containers** in which threads execute
# Address space
|               |                                                          |                                                 |
| ------------- | -------------------------------------------------------- | ----------------------------------------------- |
| 0xffffffff    | Stack (thread 1)<br>Stack (thread 2)<br>Stack (thread 3) | SP (thread 1)<br>SP (thread 2)<br>SP (thread 3) |
| &uarr;        | &darr; &uarr;                                            | Stack pointer (SP)                              |
| Address space | Heap (dynamic memory alloc)                              |                                                 |
| &darr;        | Static data (data segment)                               |                                                 |
| 0x00000000    | Code (text segment)                                      | PC (thread 3)<br>PC (thread 1)<br>PC (thread 2)
# Thread control blocks
Each PCB contains two kinds of information:
- Shared information
	- Memory: code/data/heap segments, page tables
	- I/O and files: open file descriptors
- Per-thread information (in thread control blocks):
	- State (ready, running, or waiting)
	- PC, registers
	- Execution stack
# TCBs and hardware state
While a thread is running, its hardware state (PC, SP, regs) is in the CPU, where hardware registers contain the current values.
- OS stops running a thread => saves the registers into the thread's TCB
- OS resumes running a thread => loads the registers from the values stored in that thread's TCB

**Context switch** is the process of changing the CPU hardware state from one thread to another, as often as every millisecond.
# Thread queues
OS maintains a collection of queues to keep track of threads.
- Ready queue => threads that are ready to run
- Waiting queues => can be many, one for each type of wait (disk, timer, network, synchronization)

Each TCB is queued on a state queue according to its current state. When a thread changes state, the OS unlinks its TCB from one queue and links it into another.
# Thread scheduling
## Non-preemptive scheduling
- Threads voluntarily give up the CPU with `yield()`

`yield()`:
- Gives up the CPU to another thread, **context switching** to the other thread
- Returns when another thread calls yield
### Thread context switch
All done in assembly.
- Saves context of the currently running thread, pushing all machine state onto its stack or TCB
- Restores context of the next thread, popping all machine state from the next thread's stack or TCB
- The next thread becomes the current thread
- Return to caller as new thread
## Preemptive scheduling
- Uses involuntary context switches, uses timer interrupts to regain control of the CPU
- Timer interrupt handler forces current thread to yield
- Preemptive scheduling is the default in OS, as OS cannot rely on threads to cooperate
# Process/thread separation
- Separating threads and processes makes it easier to support concurrent applications, as concurrency does not require creating new processes
- Concurrency (multithreading) can be used to:
	- Improve program structure
	- Handling concurrent events (e.g. web requests)
	- Writing parallel programs
	- Useful with many cores or just one core
# Kernel-level threads
Aka. OS-managed threads
- Windows: threads
- POSIX threads: pthreads

OS manages threads and processes:
- All thread operations are implemented in the kernel
- OS schedules all the threads in the system

Makes concurrency much cheaper than processes, much less state to allocate and initialize.
## User and kernel stacks
|                  |                  |                                                            |
| ---------------- | ---------------- | ---------------------------------------------------------- |
| Process          | User-level stack | Use kernel stack during system call, event handling &darr; |
| Operating system | Kernel stack     | &larr;                                                     |
- Multiple kernel threads (OS manages, schedules)
- Physical parallelism (can run on multiple cores)
- Multiple separate system calls/events
## Limitations
- Suffer from overhead for fine-grained concurrency
- Thread operations still require sys calls
- Have to be general to support languages, runtimes, etc.
# User-level threads
Threads that are managed entirely by a runtime system (user-level library).
- Small and fast, represented by a PC, registers, stack, and small TCB
- Creating a new thread, switching between threads, and synchronizing threads are done via procedure calls
- User-level thread operations 10-100x faster than kernel threads
- Multiple user threads multiplexed on top of kernel thread
	- No physical parallelism
	- Only one sys call/event at a time
## Limitations
Invisible to the OS -> OS can make poor decisions:
- Blocking a process that initiated an I/O, even though the process has other user-level threads that can execute
- Scheduling a process with no runnable user-level threads
# Multithreading models
- Many-to-one:
	- Many user-level threads mapped to a single kernel thread
	- Used in user-level threads
- One-to-one:
	- Each user thread to a single kernel thread
	- Used in kernel-level threads
- Many-to-many model
	- Allows many user level threads to be mapped to many kernel threads
	- Used in user-level threads
	- M:N threading models
# Controlling execution
- `sleep()`: moves the thread to the waiting/blocked state, usually waiting for a condition or resource
- `yield()`: voluntarily gives up the CPU, placing the thread back on the ready queue
- `finish()`: signals that a thread is done executing, allowing for cleanup
- `join()`: blocks the calling thread until another specified thread finishes