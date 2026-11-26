Threads cooperate in multithreaded programs in order to share resources, access data structures like a memory cache in a webs server, and to coordinate their execution (relative execution). With multiple cooperating threads, we have non-deterministic results and scheduling order **does** matter.
# Problems
### Race conditions
Results depend on the timing execution of the code. Will only sometimes result in data corruption or some other incorrect behavior.
### Interleaved executions
Threads interleave executions arbitrarily and at different rates, and scheduling is not under program control.
### Shared resources
Threads can access shared resources (e.g. variables) and data structures (buffers, queues, etc.).
- Local variables are **not shared**, as they refer to data on each thread's own stack.
- Global variables and static objects are **shared**, and are stored in the static data segment accessible by any thread.
- Dynamic objects and other heap objects are **shared**, as they are allocated from the heap with `malloc/free` or `new/delete`.
### [[💀 Deadlock|💀 Deadlock]]
Threads can become stuck in a cycle of resource waits. If each thread holds one lock and waits for another, none can move forward.
# Synchronization
A way to control cooperation to restrict the possible interleavings of thread executions.
- **Mechanisms** to control access to shared resources: locks, mutexes, [[🔗 Semaphores|🔗 semaphores]], [[🖥️ Monitors|🖥️ monitors]], [[🔮 Condition Variables|🔮 condition variables]], etc.
- **Patterns** for coordinating access to shared resources: producer-consumer, reader-writer, etc.
# Mutual exclusion
Goal is to create **critical sections**.
- Section of code in which only one thread may be executing at a given time
- All other threads are forced to wait on entry
- Thread leaves critical section => another can enter

Mutual exclusion allows us to create critical sections, with at most one thread in a critical section at once, allowing us to have larger atomic blocks (sections of code executed without interruption).
# Critical section
### Goals
(Safety) mutual exclusion
- If one thread is in the critical section, then no other thread is.

(Liveness) progress
- If some thread t is not in the critical section, then t can't prevent some thread s from entering the critical section
- A thread in the critical section will eventually leave

(Liveness) bounded waiting
- Some waiting thread t will eventually enter the critical section

Performance
- Overhead of entering and exiting the critical section is small, relative to work being done within it
### Building critical sections
- Atomic read/write
- Locks: primitive minimal semantics, used to build others, provides mutual exclusion
- [[🔗 Semaphores|🔗 Semaphores]] and condition variables: basic, easy to get the hang of, harder to program with
- Monitors: high-level, requires language support, implicit operations
- Messages: atomic transfer of data across a channel => distributed systems
# Locks
An object in memory providing two operations:
- `acquire()` or `lock()` to enter a critical section
- `release()` or `unlock()` to leave a critical section

Threads pair calls to `acquire` and `release`. Between `acquire`/`release`, the thread holds the lock, and `acquire` does not return until any previous holder releases.

Implementation of `acquire`/`release` needs to be atomic, executing as though it can't be interrupted.
- Use a queue to block waiters
- Leave interrupts enabled within critical section
- Use disabling interrupts and/or spinning only to protect the critical sections within `acquire`/`release`

**Limitation:** locks don't provide ordering or sequencing.
## Spinlocks
- Threads waiting to acquire lock spin in test-and-set loop
- Wastes CPU cycles
- Longer the critical section, longer the spin
- Greater chance for lock holder to be interrupted
- Good to use as primitives to build high-level synchronization constructs
## Disabling interrupts
- Doesn't work on multicore CPUs
- Should not disable interrupts for long periods of time
- Can miss or delay important events (e.g. timer, I/O)
# Implementation
Implements a lock using a queue to block waiters while using a guard on the lock itself.

```c
struct lock {
    bool held = False;
    bool guard = False;
    queue Q;
}

void acquire(lock) {
    disable interrupts;
    while (test_and_set( & lock -> guard));
    if (lock -> held) {
        put current thread on lock -> Q;
        lock -> guard = False;
        block current thread;
    }
    lock -> held = True;
    lock -> guard = False;
    enable interrupts;
}

void release(lock) {
    disable interrupts;
    while (test_and_set( & lock -> guard));
    if (lock -> Q is empty)
        lock -> held = False;
    else
        move a waiting thread to the
    ready queue;
    lock -> guard = False;
    enable interrupts;
}
```