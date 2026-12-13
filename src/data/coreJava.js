export const coreJavaTopics = [
  {
    id: 'java-jvm-jre-jdk',
    title: 'JVM, JRE & JDK — How Java Runs Everywhere',
    tag: 'Must-Know',
    concept:
      'Think of JDK as a complete kitchen (oven + ingredients + recipes) for developers, JRE as the dining room where pre-cooked meals are served, and JVM as the chef that actually executes bytecode on your specific OS. Java source code (.java) is compiled by javac (inside JDK) into platform-independent bytecode (.class), which the OS-specific JVM interprets and JIT-compiles into native machine code.',
    codeLanguage: 'text',
    code: `Hello.java  ──[ javac (JDK) ]──▶  Hello.class (Bytecode)
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
  Windows JVM                       Linux JVM                        macOS JVM
 (Machine Code)                   (Machine Code)                   (Machine Code)

JDK = JRE + Development Tools (javac, jdb, javadoc)
JRE = JVM + Standard Class Libraries (java.lang, java.util, etc.)`,
    spokenScript:
      'In Java, JVM, JRE, and JDK form a layered execution model. At the core is the JVM, the Java Virtual Machine, which reads platform-independent bytecode from .class files and converts it into native machine instructions using an interpreter and a Just-In-Time compiler. Wrapping the JVM with core standard libraries like java.lang and java.util gives us the JRE, which is everything an end user needs to run a compiled Java application. Finally, the JDK wraps the JRE together with developer tools like javac, the debugger, and jar utilities so we can write and compile code. This separation is why Java achieves "Write Once, Run Anywhere": the bytecode is identical, while the JVM implementation is tailored to Windows, Linux, or macOS.',
    followUps: [
      {
        q: 'If bytecode is platform-independent, is the JVM itself platform-independent?',
        a: 'No. Bytecode is platform-independent, but the JVM is platform-dependent—you install a Windows JVM on Windows and a Linux JVM on Linux so each one translates the same bytecode to that OS’s native CPU instructions.',
      },
      {
        q: 'What does the JIT (Just-In-Time) compiler actually do?',
        a: 'Instead of interpreting every line of bytecode repeatedly, the JIT identifies "hot" methods executed frequently and compiles them directly into native machine code at runtime for C-like speed.',
      },
    ],
  },
  {
    id: 'java-memory-gc',
    title: 'Java Memory Model (Heap vs Stack) & Garbage Collection',
    tag: 'Must-Know',
    concept:
      'Stack memory is like a neat stack of trays for each thread: it holds method call frames, local primitives, and object references, and clears automatically when a method returns (LIFO). Heap memory is a shared warehouse where all actual objects (created with new) live. When an object in the Heap has zero reachable references from any live Stack or static root, the Garbage Collector (GC) reclaims its memory automatically.',
    codeLanguage: 'java',
    code: `public class MemoryDemo {
    public static void main(String[] args) {
        int count = 10;                  // Primitive stored on Stack frame
        User u = new User("Arham");      // 'u' ref on Stack; User object on Heap
        process(u);
    }                                    // Frame pops; if no refs remain, eligible for GC

    static void process(User userRef) {  // New Stack frame with copied reference
        String msg = "Hi " + userRef.getName(); // String objects on Heap / Pool
    }
}`,
    spokenScript:
      'Java splits runtime memory mainly into Thread Stacks and a shared Heap. Every thread gets its own Stack, which stores method call frames, local primitive variables, and references pointing to objects. Because it works in LIFO order, stack memory is fast and freed automatically as soon as a method returns. The Heap, on the other hand, is shared across all threads and stores every object created using the new keyword along with instance variables. When no live stack frame or static variable points to an object on the Heap anymore, it becomes unreachable. The Garbage Collector—such as G1GC in modern Java—periodically runs mark-and-sweep across generations, Young and Old, to free unreachable objects and prevent memory leaks.',
    followUps: [
      {
        q: 'What is the difference between StackOverflowError and OutOfMemoryError?',
        a: 'StackOverflowError occurs when the call stack runs out of space—typically due to infinite or overly deep recursion. OutOfMemoryError happens when the Heap (or Metaspace) is full and GC cannot free enough memory for new objects.',
      },
      {
        q: 'Can you force Garbage Collection using System.gc()?',
        a: 'No. System.gc() is only a polite suggestion to the JVM, not a guarantee. The JVM decides if and when to run GC based on heap pressure.',
      },
      {
        q: 'Where are static variables and class metadata stored?',
        a: 'Since Java 8, class metadata lives in Metaspace (native OS memory), while static variable references and the objects they point to reside on the Heap.',
      },
    ],
  },
  {
    id: 'java-oop-pillars',
    title: 'OOP 4 Pillars with Real Backend Examples',
    tag: 'Must-Know',
    concept:
      'OOP keeps large codebases modular and safe. Encapsulation locks internal data behind private fields and validated getters/setters. Abstraction hides messy implementation behind a clean contract. Inheritance reuses shared parent logic in specialized child classes. Polymorphism lets one interface behave differently depending on the runtime object (overloading at compile time, overriding at runtime).',
    codeLanguage: 'java',
    code: `interface PaymentProcessor {              // Abstraction: contract only
    void pay(double amount);
}

class UpiProcessor implements PaymentProcessor {
    private String upiId;                 // Encapsulation: private state

    public UpiProcessor(String upiId) {
        if (!upiId.contains("@")) throw new IllegalArgumentException("Invalid UPI");
        this.upiId = upiId;
    }

    @Override                             // Runtime Polymorphism (Method Overriding)
    public void pay(double amount) {
        System.out.println("Paid " + amount + " via UPI: " + upiId);
    }
}`,
    spokenScript:
      'The four pillars of OOP are Encapsulation, Abstraction, Inheritance, and Polymorphism. Encapsulation bundles data and methods together while restricting direct access using private fields and controlled getters or setters—for instance, validating a balance before updating it. Abstraction exposes only what an object does rather than how it does it, using interfaces or abstract classes, like a PaymentProcessor interface with a pay method. Inheritance allows a subclass to reuse and extend fields and methods from a parent class, though in backend code we prefer composition over deep inheritance trees. Finally, Polymorphism means "many forms": compile-time polymorphism via method overloading, and runtime polymorphism via method overriding, where a PaymentProcessor reference can execute UPI or Card payment logic dynamically at runtime.',
    followUps: [
      {
        q: 'What is the difference between Method Overloading and Method Overriding?',
        a: 'Overloading happens in the same class with the same method name but different parameter lists (resolved at compile time). Overriding happens in a subclass with the exact same method signature to provide specialized behavior (resolved at runtime via dynamic dispatch).',
      },
      {
        q: 'Why do senior engineers say "prefer composition over inheritance"?',
        a: 'Inheritance tightly couples child classes to parent internals and Java only allows single class inheritance. Composition (has-a relationship via dependency injection) lets you swap behaviors flexibly at runtime and test easily.',
      },
    ],
  },
  {
    id: 'java-abstract-vs-interface',
    title: 'Abstract Class vs Interface (Java 8+ Included)',
    tag: 'Frequently Asked',
    concept:
      'Use an Abstract Class when related classes share common state (instance fields, constructors) and partial logic ("is-a" identity, e.g., BaseEntity). Use an Interface to define a pure capability or contract that unrelated classes can implement ("can-do", e.g., Serializable, PaymentGateway). Since Java 8, interfaces can also have default and static methods, and since Java 9, private helper methods.',
    codeLanguage: 'java',
    code: `abstract class BaseEntity {
    protected Long id;                    // Can hold non-final state & constructors
    public Long getId() { return id; }
    public abstract void validate();
}

interface Auditable {
    int MAX_RETRIES = 3;                  // Implicitly public static final
    void audit(String action);            // Abstract contract
    default void logDefault() {           // Java 8+: backward-compatible implementation
        System.out.println("Audited");
    }
}`,
    spokenScript:
      'An abstract class represents a partial template for closely related classes, while an interface defines a behavioral contract that any class can adopt. Key differences are: a class can extend only one abstract class, whereas it can implement multiple interfaces. Abstract classes can have constructors and mutable instance fields, while interface variables are always public static final constants. Even though Java 8 added default and static methods to interfaces—mainly to evolve collections like List.stream without breaking existing code—interfaces still cannot hold instance state. In practice, I use interfaces for service contracts and dependency injection in Spring Boot, and abstract classes only when sharing common state or base lifecycle logic.',
    followUps: [
      {
        q: 'What happens if a class implements two interfaces that have the same default method signature?',
        a: 'The compiler forces the implementing class to override that method and explicitly resolve the ambiguity (e.g., InterfaceA.super.method()).',
      },
      {
        q: 'Can an abstract class exist without any abstract methods?',
        a: 'Yes! Marking a class abstract with zero abstract methods prevents it from being instantiated directly while allowing subclasses to extend it.',
      },
    ],
  },
  {
    id: 'java-strings-immutability',
    title: 'String Immutability, String Pool, StringBuilder vs StringBuffer',
    tag: 'Must-Know',
    concept:
      'Strings in Java are immutable—once created, their characters cannot change. Literals live in a special Heap area called the String Constant Pool so identical literals share memory safely. Concatenating Strings in a loop creates new objects every iteration (O(N^2)), so use StringBuilder (fast, single-threaded) or StringBuffer (synchronized, thread-safe) instead.',
    codeLanguage: 'java',
    code: `String s1 = "java";                 // Stored in String Constant Pool
String s2 = "java";                 // Points to SAME object in Pool (s1 == s2 is true)
String s3 = new String("java");     // Forces new Heap object (s1 == s3 is false, .equals is true)

// Building strings in a loop — O(N) with StringBuilder
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) {
    sb.append(i).append(",");
}`,
    spokenScript:
      'In Java, String is immutable, meaning once a String object is created, its value cannot be altered—any modification creates a new String object. Java designed String this way for three main reasons: first, it enables the String Constant Pool in the Heap, allowing duplicate string literals to share a single reference safely; second, it guarantees security for sensitive values like database URLs or class names; and third, it lets String cache its hashCode, making it an ideal, thread-safe HashMap key. For heavy concatenation inside loops, StringBuilder should be used because it mutates an internal resizable array in O(1) amortized time. StringBuffer offers the same API with synchronized methods, making it thread-safe at the cost of extra locking overhead.',
    followUps: [
      {
        q: 'What is the difference between == and .equals() on Strings?',
        a: '== compares memory references (whether two variables point to the exact same object), while .equals() compares the actual character sequence. Always use .equals() for value comparison.',
      },
      {
        q: 'What does String.intern() do?',
        a: 'If the String Pool already has an equal string, intern() returns the pooled reference; otherwise it adds the string to the pool and returns that reference.',
      },
    ],
  },
  {
    id: 'java-collections-hashmap',
    title: 'Collections Framework & HashMap Internals (Java 8+)',
    tag: 'Must-Know',
    concept:
      'HashMap stores key-value pairs inside an array of buckets (default capacity 16, load factor 0.75). To put(key, val), it hashes key.hashCode(), perturbs it, and computes bucket index = (n - 1) & hash. Collisions inside the same bucket form a LinkedList, and since Java 8, once a single bucket exceeds 8 nodes (and table >= 64), it converts to a Red-Black Tree for O(log N) worst-case lookup instead of O(N).',
    codeLanguage: 'java',
    code: `Map<String, Integer> freq = new HashMap<>();
freq.put("apple", freq.getOrDefault("apple", 0) + 1);

// Choosing the right collection:
// ArrayList   -> O(1) random read, O(N) middle insert
// LinkedList  -> O(1) ends insert/delete, O(N) random read
// HashSet     -> O(1) unique lookup (backed by HashMap)
// TreeMap     -> O(log N) sorted keys (Red-Black Tree)`,
    spokenScript:
      'Java’s Collections Framework separates List, Set, Queue, and Map interfaces. The most frequently tested structure is HashMap. Internally, HashMap maintains an array of Node buckets with a default capacity of 16 and load factor of 0.75, meaning it resizes and rehashes at 12 entries. When you call put, HashMap computes the key’s hashCode, mixes the higher bits to reduce collisions, and finds the bucket index via bitwise AND. If the bucket is empty, it inserts a Node. If another key lands in the same bucket—a hash collision—it checks equality with equals; if keys match, it updates the value, otherwise it appends to a linked list. In Java 8+, if a bucket’s list grows past 8 nodes and the table size is at least 64, HashMap converts that bucket into a balanced Red-Black Tree, improving worst-case lookup from O(N) to O(log N).',
    followUps: [
      {
        q: 'Why is HashMap not thread-safe, and what should you use in concurrent code?',
        a: 'Simultaneous writes can cause lost updates or race conditions (and infinite loops during Java 7 resize). Use ConcurrentHashMap, which uses CAS and per-bucket synchronization without locking the entire map.',
      },
      {
        q: 'Difference between HashMap, LinkedHashMap, and TreeMap?',
        a: 'HashMap has no ordering guarantee (O(1) avg). LinkedHashMap preserves insertion or access order using a doubly-linked list (O(1) avg, great for LRU cache). TreeMap keeps keys sorted using a Red-Black Tree (O(log N)).',
      },
    ],
  },
  {
    id: 'java-equals-hashcode',
    title: 'The equals() and hashCode() Contract',
    tag: 'Tricky',
    concept:
      'Hash-based collections (HashMap, HashSet) first check hashCode() to pick a bucket, and only then use equals() to confirm a match inside that bucket. If you override equals() without overriding hashCode(), two logically equal objects can get different hashCodes, land in different buckets, and silently break HashMap.get() or create duplicates in a HashSet.',
    codeLanguage: 'java',
    code: `class Employee {
    private final int id;
    private final String email;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Employee other)) return false;
        return id == other.id && Objects.equals(email, other.email);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, email);
    }
}`,
    spokenScript:
      'The equals and hashCode contract states two rules: first, if two objects are equal according to equals(), they MUST return the same hashCode(). Second, the reverse is not strictly required—two unequal objects can share a hashCode, which is just a hash collision. This matters whenever objects are used as keys in a HashMap or stored in a HashSet. Because HashMap jumps straight to the bucket determined by hashCode before ever calling equals, overriding equals without hashCode means two equal Employee objects could land in completely different buckets. As a result, HashSet would allow duplicates and HashMap.get would return null. So whenever I override equals in an entity or DTO, I always override hashCode using the exact same immutable fields via Objects.hash.',
    followUps: [
      {
        q: 'What happens if you mutate a field used in hashCode() after putting the object as a key in a HashMap?',
        a: 'The object becomes "lost" in the map! Its hashCode changes, so get() looks in the new bucket while the entry is still sitting in the old bucket. Always make Map keys immutable.',
      },
      {
        q: 'Do you override equals/hashCode using database-generated IDs in JPA entities?',
        a: 'Be careful: before persisting, @GeneratedValue id is null. Using natural business keys (like UUID or unique email) or careful id null checks avoids breaking Set behavior before and after save().',
      },
    ],
  },
  {
    id: 'java-exceptions',
    title: 'Exception Handling: Checked vs Unchecked & try-with-resources',
    tag: 'Frequently Asked',
    concept:
      'All errors inherit from Throwable. Error (like OutOfMemoryError) indicates JVM-level failures you should not catch. Checked exceptions (IOException, SQLException) are verified at compile time and force you to handle or declare throws. Unchecked exceptions (RuntimeException like NullPointerException, IllegalArgumentException) happen at runtime—ideal for business and validation errors in Spring Boot.',
    codeLanguage: 'java',
    code: `// Custom RuntimeException for clean REST API error handling
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String msg) { super(msg); }
}

// try-with-resources auto-closes Connection/Streams (AutoCloseable)
try (BufferedReader br = new BufferedReader(new FileReader("data.txt"))) {
    return br.readLine();
} catch (IOException e) {
    throw new UncheckedIOException("Failed to read file", e);
}`,
    spokenScript:
      'In Java, Throwable branches into Error and Exception. Errors like OutOfMemoryError are fatal system issues that applications shouldn’t try to recover from. Exceptions split into Checked and Unchecked. Checked exceptions, like IOException or SQLException, inherit directly from Exception and are enforced at compile time—you must either catch them or declare throws. Unchecked exceptions inherit from RuntimeException, like NullPointerException or custom business errors such as ResourceNotFoundException, and don’t clutter every method signature. For resource cleanup like database connections or file streams, I always use try-with-resources, which automatically invokes close() on any AutoCloseable object even if an exception is thrown.',
    followUps: [
      {
        q: 'Does a finally block always execute? When might it NOT execute?',
        a: 'It executes whether an exception occurs or not—even if there is a return statement in try. The rare exceptions are calling System.exit(0), a fatal JVM crash, or a daemon thread terminating abruptly.',
      },
      {
        q: 'Why do Spring Boot APIs prefer custom Unchecked (RuntimeException) exceptions?',
        a: 'Spring’s @Transactional rolls back by default only on RuntimeException/Error, and unchecked exceptions keep controller/service signatures clean while @RestControllerAdvice handles them centrally.',
      },
    ],
  },
  {
    id: 'java-8-streams-optional',
    title: 'Java 8+: Lambdas, Streams & Optional',
    tag: 'Must-Know',
    concept:
      'A Lambda is an anonymous function implementing a Functional Interface (an interface with one abstract method, like Predicate or Function). Streams let you process collections declaratively via lazy intermediate operations (filter, map, sorted) followed by one terminal operation (collect, count, findFirst). Optional<T> explicitly models a possibly absent value to eliminate silent NullPointerExceptions.',
    codeLanguage: 'java',
    code: `List<String> activeEmails = users.stream()
    .filter(User::isActive)                  // Intermediate (lazy Predicate)
    .map(u -> u.getEmail().toLowerCase())    // Intermediate (Function)
    .distinct()
    .toList();                               // Terminal (Java 16+)

User user = userRepo.findById(id)
    .orElseThrow(() -> new ResourceNotFoundException("User not found"));`,
    spokenScript:
      'Java 8 introduced functional style through Lambda expressions, Streams, and Optional. A lambda provides a concise implementation of a Functional Interface—any interface with a single abstract method like Predicate, Function, or Consumer. The Stream API lets us process collections as a declarative pipeline rather than nested loops: intermediate operations like filter and map are lazy and build up the pipeline, and nothing actually executes until a terminal operation like collect or findFirst triggers traversal. Finally, Optional is a wrapper that forces callers to explicitly handle missing values using orElse, orElseThrow, or map, instead of passing raw nulls around and hitting NullPointerExceptions in production.',
    followUps: [
      {
        q: 'What is the difference between map() and flatMap() in Streams?',
        a: 'map() transforms each element 1-to-1 (e.g., User -> List<Order>, giving Stream<List<Order>>). flatMap() transforms each element into a Stream and flattens all inner streams into a single Stream<Order>.',
      },
      {
        q: 'Difference between Optional.orElse(x) and Optional.orElseGet(() -> x)?',
        a: 'orElse(x) ALWAYS evaluates expression x even when the Optional is present! orElseGet(Supplier) is lazy and executes the supplier only when the Optional is empty—crucial if fallback calls a DB or service.',
      },
    ],
  },
  {
    id: 'java-multithreading',
    title: 'Multithreading Basics: Thread, Runnable, synchronized & volatile',
    tag: 'Frequently Asked',
    concept:
      'A Process has isolated memory; Threads inside a process share Heap memory, enabling concurrent work. Prefer implementing Runnable (or Callable for returning results/exceptions) over extending Thread so your class stays free to extend another class and works cleanly with ExecutorService thread pools. Use synchronized for mutual exclusion (atomicity + visibility) and volatile to ensure reads/writes bypass CPU cache straight to main memory.',
    codeLanguage: 'java',
    code: `ExecutorService pool = Executors.newFixedThreadPool(4);
Future<Integer> future = pool.submit(() -> {
    // Callable task executed on worker thread
    return 42;
});

class Counter {
    private int count = 0;
    public synchronized void increment() { count++; } // Intrinsic lock
}
// For simple lock-free counters, AtomicInteger uses CPU CAS operations.`,
    spokenScript:
      'In Java, multithreading allows multiple independent paths of execution to share the same Heap while keeping separate Stacks. While you can create threads by extending Thread or implementing Runnable, implementing Runnable or Callable is better practice because Java lacks multiple class inheritance and it decouples the task from thread management, letting us submit tasks to an ExecutorService thread pool. When threads share mutable state, race conditions occur. The synchronized keyword acquires an object monitor lock so only one thread executes that critical section at a time, guaranteeing both atomicity and memory visibility. In contrast, volatile guarantees visibility across threads by reading from main memory, not CPU cache, though it does not make compound operations like count++ atomic—for that we use synchronized or AtomicInteger.',
    followUps: [
      {
        q: 'What happens if you call t.run() instead of t.start()?',
        a: 'Calling run() directly executes the method synchronously on the current thread like a normal method call—no new thread is spawned. start() allocates a new call stack and schedules the thread with the OS.',
      },
      {
        q: 'What is a deadlock and how do you prevent it?',
        a: 'Deadlock occurs when Thread A holds Lock 1 waiting for Lock 2, while Thread B holds Lock 2 waiting for Lock 1. Prevent it by always acquiring locks in a consistent global order or using tryLock with a timeout.',
      },
    ],
  },
];
