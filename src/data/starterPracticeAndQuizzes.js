export const coreJavaPractice = [
  {
    id: 'cj-p1',
    title: 'First Non-Repeating Character in a String',
    prompt:
      'Given a string s (e.g., "swiss"), return the first character that does not repeat anywhere in the string, or null/\'_\' if none exists. Aim for O(N) time.',
    hint: 'Use a LinkedHashMap<Character, Integer> (or an int[256] frequency array + second pass over s) so insertion order is preserved.',
    hintHinglish:
      'Pehle pass mein har character ki frequency count karo (int[256] ya LinkedHashMap mein), phir dusre pass mein check karo ki kaunsa pehla character count == 1 rakhta hai. O(N) time mein ho jaayega.',
    solution: `public char firstUniqueChar(String s) {
    int[] freq = new int[256];
    for (int i = 0; i < s.length(); i++) {
        freq[s.charAt(i)]++;
    }
    for (int i = 0; i < s.length(); i++) {
        if (freq[s.charAt(i)] == 1) return s.charAt(i);
    }
    return '_';
}`,
    solved: false,
  },
  {
    id: 'cj-p2',
    title: 'Java 8 Streams: Group Employees by Dept & Filter Salary',
    prompt:
      'Given List<Employee> where Employee has getDept() and getSalary(), use Java 8 Streams to produce Map<String, List<String>> mapping each department to names of employees earning > 50,000.',
    hint: 'Chain .filter(e -> e.getSalary() > 50_000) then .collect(Collectors.groupingBy(Employee::getDept, Collectors.mapping(Employee::getName, Collectors.toList()))).',
    hintHinglish:
      'Stream par pehle .filter() lagao salary > 50000 ke liye, phir Collectors.groupingBy() ke saath Collectors.mapping() use karke sirf employee names ki List collect kar lo.',
    solution: `Map<String, List<String>> highEarnersByDept = employees.stream()
    .filter(e -> e.getSalary() > 50_000)
    .collect(Collectors.groupingBy(
        Employee::getDept,
        Collectors.mapping(Employee::getName, Collectors.toList())
    ));`,
    solved: false,
  },
  {
    id: 'cj-p3',
    title: 'Design an Immutable Class in Java',
    prompt:
      'Write a truly immutable Java class UserProfile containing an id, name, and a mutable List<String> roles so external callers cannot modify roles after construction.',
    hint: 'Mark class final, all fields private final, no setters, defensive-copy mutable collections in constructor (List.copyOf) and return unmodifiable copy in getter.',
    hintHinglish:
      'Class ko final banao, saare fields private final rakho, koi setter mat do, aur List<String> roles ko constructor mein List.copyOf(roles) se copy karo taaki bahar ki list change karne par class affect na ho.',
    solution: `public final class UserProfile {
    private final Long id;
    private final String name;
    private final List<String> roles;

    public UserProfile(Long id, String name, List<String> roles) {
        this.id = id;
        this.name = name;
        this.roles = List.copyOf(roles); // Defensive immutable copy
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public List<String> getRoles() { return roles; } // Already unmodifiable
}`,
    solved: false,
  },
];

export const coreJavaQuizzes = [
  {
    id: 'cj-q1',
    question: 'In Java 8+, what happens when a single HashMap bucket exceeds 8 entries (and capacity >= 64)?',
    options: [
      'HashMap throws a ConcurrentModificationException',
      'The bucket converts from a LinkedList to a Red-Black Tree',
      'HashMap automatically switches to LinkedHashMap',
      'New keys overwrite the oldest key in that bucket',
    ],
    correctAnswer: 'The bucket converts from a LinkedList to a Red-Black Tree',
    explanation:
      'Java 8 treeifies buckets past TREEIFY_THRESHOLD (8) when table capacity >= 64, reducing worst-case collision lookup from O(N) to O(log N).',
    explanationHinglish:
      'Java 8 mein jab ek bucket mein 8 se zyada colliding entries hoti hain (aur total buckets >= 64), toh HashMap LinkedList ko Red-Black Tree mein convert kar deta hai taaki lookup O(log N) ho jaaye.',
  },
  {
    id: 'cj-q2',
    question: 'What happens if you override equals() in a class used as a HashMap key, without overriding hashCode()?',
    options: [
      'Compilation error in Java 17+',
      'Two logically equal objects may land in different buckets, breaking get()',
      'HashMap automatically falls back to linear search',
      'Strings and integers stop working in the same map',
    ],
    correctAnswer: 'Two logically equal objects may land in different buckets, breaking get()',
    explanation:
      'HashMap inspects hashCode() first to pick a bucket. Without a matching hashCode(), equal objects get different default Object.hashCode() values and never meet in the same bucket.',
    explanationHinglish:
      'HashMap pehle hashCode() check karke bucket choose karta hai. Agar hashCode() override nahi kiya toh do equal objects alag buckets mein jaayenge aur map.get() null return karega.',
  },
  {
    id: 'cj-q3',
    question: 'Which statement is true about Optional.orElse(expensiveCall()) vs Optional.orElseGet(() -> expensiveCall())?',
    options: [
      'Both execute expensiveCall() only when Optional is empty',
      'orElse() always evaluates expensiveCall() even when Optional has a value',
      'orElseGet() throws NoSuchElementException if empty',
      'They have identical runtime behavior',
    ],
    correctAnswer: 'orElse() always evaluates expensiveCall() even when Optional has a value',
    explanation:
      'Java evaluates method arguments eagerly before calling orElse(), so expensiveCall() always runs. orElseGet() takes a lazy Supplier executed only if empty.',
    explanationHinglish:
      'orElse() mein argument eager hota hai—chahe Optional mein value ho ya na ho, expensiveCall() hamesha chalega. orElseGet() lazy Supplier leta hai jo sirf empty hone par chalta hai.',
  },
  {
    id: 'cj-q4',
    question: 'What is the output behavior of calling thread.run() instead of thread.start()?',
    options: [
      'Spawns a daemon thread in the background',
      'Executes run() synchronously on the current calling thread',
      'Throws IllegalThreadStateException',
      'Queues the task onto ForkJoinPool.commonPool()',
    ],
    correctAnswer: 'Executes run() synchronously on the current calling thread',
    explanation:
      'Only start() asks the JVM/OS to allocate a new call stack and spawn a separate thread. Calling run() directly is just a normal method call on the current thread.',
    explanationHinglish:
      'Naya thread sirf start() se banta hai. Agar aap directly run() call karoge toh wo normal method ki tarah current thread par hi run ho jaayega.',
  },
  {
    id: 'cj-q5',
    question: 'Which Java keyword guarantees memory visibility across threads WITHOUT locking, yet does NOT make count++ atomic?',
    options: ['synchronized', 'transient', 'volatile', 'final'],
    correctAnswer: 'volatile',
    explanation:
      'volatile forces reads/writes straight to main memory (preventing stale CPU cache reads), but compound read-modify-write operations like count++ still need synchronized or AtomicInteger.',
    explanationHinglish:
      'volatile sirf visibility guarantee karta hai (CPU cache ki jagah main memory se read/write), lekin count++ teen steps (read-add-write) hota hai isliye wo atomic nahi banta.',
  },
];

export const springBootPractice = [
  {
    id: 'sb-p1',
    title: 'Design a Pagination + Filtering REST Endpoint',
    prompt:
      'Write a Spring Boot @GetMapping("/api/orders") controller method accepting optional status, page (default 0), and size (default 10) returning Page<OrderResponseDto>.',
    hint: 'Use @RequestParam(required = false) String status and Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending()).',
    hintHinglish:
      '@RequestParam use karke status, page aur size lo, aur Spring Data JPA ka PageRequest.of(page, size) service ko pass karo taaki DB se sirf ek page ka data aaye.',
    solution: `@GetMapping("/api/orders")
public ResponseEntity<Page<OrderResponseDto>> listOrders(
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {
    Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
    return ResponseEntity.ok(orderService.getOrders(status, pageable));
}`,
    solved: false,
  },
  {
    id: 'sb-p2',
    title: 'Fix an N+1 Query in Spring Data JPA',
    prompt:
      'Your endpoint calls orderRepo.findAll() and then accesses order.getCustomer().getName() for 200 orders, firing 201 SQL queries. Write the repository method to fetch everything in 1 query.',
    hint: 'Use either @Query("SELECT o FROM Order o JOIN FETCH o.customer") or @EntityGraph(attributePaths = {"customer"}).',
    hintHinglish:
      'JpaRepository method par @EntityGraph(attributePaths = {"customer"}) ya JPQL mein JOIN FETCH o.customer lagane se 201 queries ki jagah sirf 1 SQL JOIN query chalegi.',
    solution: `public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"customer"})
    List<Order> findAllByStatus(String status);
}`,
    solved: false,
  },
  {
    id: 'sb-p3',
    title: 'Create a Custom Exception + Global Handler',
    prompt:
      'Implement a DuplicateEmailException mapped to HTTP 409 Conflict inside @RestControllerAdvice returning a timestamped JSON body.',
    hint: 'Extend RuntimeException, then add @ExceptionHandler(DuplicateEmailException.class) returning ResponseEntity.status(HttpStatus.CONFLICT).body(...).',
    hintHinglish:
      'RuntimeException extend karke DuplicateEmailException banao, aur @RestControllerAdvice class mein @ExceptionHandler ke saath HttpStatus.CONFLICT (409) return karo.',
    solution: `@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(DuplicateEmailException.class)
    public ResponseEntity<Map<String, Object>> handleConflict(DuplicateEmailException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
            "status", 409,
            "error", ex.getMessage(),
            "timestamp", Instant.now().toString()
        ));
    }
}`,
    solved: false,
  },
];

export const springBootQuizzes = [
  {
    id: 'sb-q1',
    question: 'Why is Constructor Injection preferred over Field Injection (@Autowired on fields) in Spring Boot?',
    options: [
      'Field injection is deprecated in Java 21',
      'Constructor injection enables final fields, fail-fast circular checks, and easy unit testing',
      'Constructor injection makes beans prototype-scoped automatically',
      'Field injection does not support @Service classes',
    ],
    correctAnswer: 'Constructor injection enables final fields, fail-fast circular checks, and easy unit testing',
    explanation:
      'With constructor injection, dependencies are immutable (final), guaranteed non-null, and you can instantiate services with mocks in plain JUnit without Spring.',
    explanationHinglish:
      'Constructor injection se fields final reh sakti hain, dependencies kabhi null nahi hoti, aur bina Spring context start kiye Mockito ke saath fast unit tests likh sakte hain.',
  },
  {
    id: 'sb-q2',
    question: 'Which Bean Validation annotation rejects null, empty "", AND whitespace-only "   " strings?',
    options: ['@NotNull', '@NotEmpty', '@NotBlank', '@NonNull'],
    correctAnswer: '@NotBlank',
    explanation:
      '@NotNull allows "", @NotEmpty allows "   ", while @NotBlank trims whitespace and verifies length > 0.',
    explanationHinglish:
      '@NotNull sirf null rokta hai, @NotEmpty blank spaces "   " allow kar deta hai, lekin @NotBlank trim karke check karta hai ki string sach mein khaali na ho.',
  },
  {
    id: 'sb-q3',
    question: 'A user sends a valid JWT belonging to role USER to an ADMIN-only endpoint. Which HTTP status code should the server return?',
    options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '409 Conflict'],
    correctAnswer: '403 Forbidden',
    explanation:
      '401 means authentication failed/missing ("who are you?"). 403 means authenticated successfully, but insufficient permissions ("no access").',
    explanationHinglish:
      '401 tab aata hai jab token missing ya invalid ho. Jab token valid ho par user ke paas ADMIN role na ho, toh 403 Forbidden return hota hai.',
  },
  {
    id: 'sb-q4',
    question: 'Which HTTP method is NOT idempotent?',
    options: ['GET', 'PUT', 'DELETE', 'POST'],
    correctAnswer: 'POST',
    explanation:
      'Calling POST /orders twice creates two separate orders. GET, PUT (full replace), and DELETE leave the resource in the same state if repeated.',
    explanationHinglish:
      'POST ko do baar call karne par do naye records ban jaate hain, isliye POST idempotent nahi hota. GET, PUT aur DELETE idempotent hote hain.',
  },
  {
    id: 'sb-q5',
    question: 'What is the default transaction rollback rule for Spring’s @Transactional?',
    options: [
      'Rolls back on all Throwable including Checked Exceptions',
      'Rolls back only on unchecked RuntimeException and Error',
      'Never rolls back unless rollbackFor is specified',
      'Commits partial queries on failure',
    ],
    correctAnswer: 'Rolls back only on unchecked RuntimeException and Error',
    explanation:
      'By default @Transactional rolls back on RuntimeException and Error. If you want rollback on a checked exception, add @Transactional(rollbackFor = Exception.class).',
    explanationHinglish:
      'By default Spring sirf RuntimeException ya Error aane par rollback karta hai. Checked exception par rollback karwane ke liye rollbackFor = Exception.class lagana padta hai.',
  },
];

export const sqlDbmsPractice = [
  {
    id: 'sql-p1',
    title: 'Find the 2nd Highest Salary per Department',
    prompt:
      'Write a SQL query on employees(id, name, department, salary) returning the 2nd highest distinct salary in each department (handling ties).',
    hint: 'Use DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) inside a CTE, then filter WHERE rnk = 2.',
    hintHinglish:
      'CTE mein DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) lagao taaki ties handle hon, phir outer query mein WHERE rnk = 2 filter kar do.',
    solution: `WITH ranked AS (
    SELECT department, name, salary,
           DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
    FROM employees
)
SELECT department, name, salary
FROM ranked
WHERE rnk = 2;`,
    solved: false,
  },
  {
    id: 'sql-p2',
    title: 'Find Duplicate Emails in Users Table',
    prompt:
      'Given users(id, email), write a query returning every email that appears more than once along with its count.',
    hint: 'GROUP BY email and filter aggregated groups with HAVING COUNT(*) > 1.',
    hintHinglish:
      'GROUP BY email lagao aur group count filter karne ke liye WHERE ki jagah HAVING COUNT(*) > 1 use karo.',
    solution: `SELECT email, COUNT(*) AS occurrences
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
    solved: false,
  },
  {
    id: 'sql-p3',
    title: 'Customers Who Never Placed an Order',
    prompt:
      'Given customers(id, name) and orders(id, customer_id), return customers with zero orders without using NOT IN (which breaks on NULLs).',
    hint: 'Use a LEFT JOIN on c.id = o.customer_id and check WHERE o.id IS NULL (or NOT EXISTS).',
    hintHinglish:
      'customers ko orders ke saath LEFT JOIN karo aur WHERE o.id IS NULL check karo—yeh NULL values par bhi safely kaam karta hai.',
    solution: `SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;`,
    solved: false,
  },
];

export const sqlDbmsQuizzes = [
  {
    id: 'sql-q1',
    question: 'In SQL execution order, which clause runs BEFORE SELECT and AFTER GROUP BY?',
    options: ['WHERE', 'FROM', 'HAVING', 'ORDER BY'],
    correctAnswer: 'HAVING',
    explanation:
      'Execution order is FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
    explanationHinglish:
      'SQL mein pehle FROM aur WHERE chalte hain, phir GROUP BY groups banata hai, uske baad HAVING un groups ko filter karta hai, aur phir SELECT chalta hai.',
  },
  {
    id: 'sql-q2',
    question: 'Given a composite B-Tree index on (user_id, created_at), which query CANNOT efficiently use this index?',
    options: [
      'WHERE user_id = 10',
      'WHERE user_id = 10 AND created_at > \'2026-01-01\'',
      'WHERE created_at > \'2026-01-01\'',
      'WHERE user_id = 10 ORDER BY created_at DESC',
    ],
    correctAnswer: 'WHERE created_at > \'2026-01-01\'',
    explanation:
      'The Leftmost Prefix Rule requires the leading column (user_id) to be in the predicate; querying created_at alone skips the tree root ordering.',
    explanationHinglish:
      'Composite index Leftmost Prefix Rule follow karta hai. Index (user_id, created_at) par bana hai toh sirf created_at par filter karne se index use nahi ho paayega.',
  },
  {
    id: 'sql-q3',
    question: 'What happens if you filter a LEFT JOIN right-table column inside WHERE (e.g., WHERE o.status = \'PAID\')?',
    options: [
      'Unmatched left rows remain with NULL status',
      'It silently converts the LEFT JOIN into an INNER JOIN',
      'PostgreSQL throws a syntax error',
      'It returns a CROSS JOIN',
    ],
    correctAnswer: 'It silently converts the LEFT JOIN into an INNER JOIN',
    explanation:
      'Unmatched left rows have NULL for o.status, and NULL = \'PAID\' is false, so WHERE drops them. Put right-table conditions inside ON instead.',
    explanationHinglish:
      'Unmatched rows mein o.status NULL hota hai, aur WHERE o.status = \'PAID\' un NULL rows ko hata deta hai—isliye LEFT JOIN behave karta hai INNER JOIN jaisa.',
  },
  {
    id: 'sql-q4',
    question: 'Which anomaly is prevented by READ COMMITTED (PostgreSQL’s default isolation level)?',
    options: ['Dirty Reads', 'Non-Repeatable Reads', 'Phantom Reads', 'Lost Updates without locking'],
    correctAnswer: 'Dirty Reads',
    explanation:
      'READ COMMITTED guarantees a query never sees uncommitted changes from another transaction (no dirty reads), though re-reading within the same transaction can see newly committed updates.',
    explanationHinglish:
      'READ COMMITTED sirf committed data dikhata hai isliye Dirty Reads ruk jaate hain, lekin Repeatable Read aur Serializable hi non-repeatable ya phantom reads rokte hain.',
  },
  {
    id: 'sql-q5',
    question: 'Which Normal Form eliminates transitive dependencies (non-key column depending on another non-key column)?',
    options: ['1NF', '2NF', '3NF', 'Unnormalized'],
    correctAnswer: '3NF',
    explanation:
      '1NF enforces atomic values, 2NF removes partial key dependencies, and 3NF removes transitive dependencies between non-key attributes.',
    explanationHinglish:
      '3NF transitive dependency hatata hai—matlab koi non-key column kisi dusre non-key column par depend nahi karna chahiye.',
  },
];

export const dsaPractice = [
  {
    id: 'dsa-p1',
    title: 'Best Time to Buy and Sell Stock (Single Pass)',
    prompt:
      'Given daily stock prices[], maximize profit from one buy and one later sell. Return 0 if no profit is possible.',
    hint: 'Track minPriceSeenSoFar as you scan left to right, and update maxProfit = Math.max(maxProfit, price - minPrice).',
    hintHinglish:
      'Left se right scan karte hue ab tak ka minPrice track karo, aur har din (price - minPrice) check karke maxProfit update karo. O(N) time, O(1) space.',
    solution: `public int maxProfit(int[] prices) {
    int minPrice = Integer.MAX_VALUE, maxProfit = 0;
    for (int p : prices) {
        minPrice = Math.min(minPrice, p);
        maxProfit = Math.max(maxProfit, p - minPrice);
    }
    return maxProfit;
}`,
    solved: false,
  },
  {
    id: 'dsa-p2',
    title: 'Merge Two Sorted Linked Lists',
    prompt:
      'Given heads of two sorted linked lists l1 and l2, merge them into one sorted list in O(N + M) time and O(1) space.',
    hint: 'Use a dummy sentinel node (`ListNode dummy = new ListNode(0)`) and a `tail` pointer so edge cases on head are effortless.',
    hintHinglish:
      'Ek dummy node banao aur tail pointer se chhoti node attach karte jao. Loop ke baad jo list bachi hai use directly tail.next mein jod do.',
    solution: `public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (l1 != null && l2 != null) {
        if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
        else { tail.next = l2; l2 = l2.next; }
        tail = tail.next;
    }
    tail.next = (l1 != null) ? l1 : l2;
    return dummy.next;
}`,
    solved: false,
  },
  {
    id: 'dsa-p3',
    title: 'Product of Array Except Self (No Division)',
    prompt:
      'Return an array answer[] where answer[i] equals product of all nums except nums[i], in O(N) time without using division.',
    hint: 'Two passes on the output array: first pass stores prefix product to the left of i; second pass multiplies by running suffix product from the right.',
    hintHinglish:
      'Do passes mein solve karo: pehle pass mein left side ka product result[i] mein store karo, aur dusre pass mein right side se running suffix product multiply karte jao.',
    solution: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) {
        res[i] = prefix;
        prefix *= nums[i];
    }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        res[i] *= suffix;
        suffix *= nums[i];
    }
    return res;
}`,
    solved: false,
  },
];

export const dsaQuizzes = [
  {
    id: 'dsa-q1',
    question: 'Why does Kadane’s Algorithm initialize maxSum = nums[0] instead of 0?',
    options: [
      'To avoid ArrayIndexOutOfBounds on empty arrays',
      'So arrays with all negative integers return the least negative number instead of 0',
      'To make space complexity O(N)',
      'Because Java ints default to 1',
    ],
    correctAnswer: 'So arrays with all negative integers return the least negative number instead of 0',
    explanation:
      'If all elements are negative (e.g., [-4, -1, -7]), initializing maxSum = 0 would wrongly return 0 when no empty subarray is allowed.',
    explanationHinglish:
      'Agar saare numbers negative hon (jaise [-4, -1, -7]), toh 0 se initialize karne par answer galat 0 aayega. nums[0] se start karne par sahi -1 return hota hai.',
  },
  {
    id: 'dsa-q2',
    question: 'In Binary Search, why write mid = low + (high - low) / 2 instead of (low + high) / 2?',
    options: [
      'It runs faster on 64-bit CPUs',
      'It prevents signed 32-bit integer overflow when low + high > Integer.MAX_VALUE',
      'It works on unsorted arrays',
      'It avoids division by zero',
    ],
    correctAnswer: 'It prevents signed 32-bit integer overflow when low + high > Integer.MAX_VALUE',
    explanation:
      'Summing two large positive indices can overflow int into negative territory, causing ArrayIndexOutOfBoundsException.',
    explanationHinglish:
      'Bade indices ke liye low + high integer limit cross karke negative overflow kar sakta hai, jabki low + (high - low) / 2 hamesha safe rehta hai.',
  },
  {
    id: 'dsa-q3',
    question: 'In the Dutch National Flag (0s, 1s, 2s) algorithm, why do we NOT increment mid after swapping with high?',
    options: [
      'Because high only holds 0s',
      'Because the swapped element coming from high has not been inspected yet',
      'Because mid only moves backward',
      'To make it O(N log N)',
    ],
    correctAnswer: 'Because the swapped element coming from high has not been inspected yet',
    explanation:
      'Elements left of mid are already inspected, whereas elements at high are unscanned—so mid must examine the newly swapped element before moving.',
    explanationHinglish:
      'high se jo element swap hokar mid par aata hai usko abhi tak check nahi kiya gaya hai, isliye mid ko wahi ruk kar us nayi value ko check karna padta hai.',
  },
  {
    id: 'dsa-q4',
    question: 'Why prefer ArrayDeque over java.util.Stack for stack coding problems in Java?',
    options: [
      'Stack cannot store Integers',
      'Stack extends Vector and synchronizes every push/pop, adding unnecessary lock overhead',
      'ArrayDeque sorts elements automatically',
      'Stack uses O(N^2) memory',
    ],
    correctAnswer: 'Stack extends Vector and synchronizes every push/pop, adding unnecessary lock overhead',
    explanation:
      'Legacy java.util.Stack acquires locks on every operation. ArrayDeque is faster and recommended in Java’s official Javadocs.',
    explanationHinglish:
      'Purani Stack class har operation par synchronize lock lagati hai jo single-threaded DSA mein slow hota hai; ArrayDeque fast aur modern choice hai.',
  },
  {
    id: 'dsa-q5',
    question: 'What is the time and space complexity of Floyd’s Cycle Detection (Fast & Slow pointers) on a LinkedList?',
    options: [
      'O(N) time, O(N) space',
      'O(N log N) time, O(1) space',
      'O(N) time, O(1) space',
      'O(log N) time, O(1) space',
    ],
    correctAnswer: 'O(N) time, O(1) space',
    explanation:
      'Both pointers visit each node at most a constant number of times using only two reference variables.',
    explanationHinglish:
      'Slow aur fast pointers sirf 2 variables use karte hain (O(1) space) aur linear pass (O(N) time) mein cycle detect kar lete hain.',
  },
];

export const projectPractice = [
  {
    id: 'proj-p1',
    title: 'Whiteboard Defense: Transactional Outbox Pattern',
    prompt:
      'Draw/write the SQL + enqueue flow you would explain in 45 seconds when an interviewer asks: "How does ReachInbox guarantee an email is never lost if Redis crashes right after saving to PostgreSQL?"',
    hint: 'Show both INSERT INTO emails and INSERT INTO outbox_events inside ONE BEGIN...COMMIT transaction, plus startup reconciliation.',
    hintHinglish:
      'Ek hi PostgreSQL BEGIN...COMMIT transaction mein emails aur outbox_events dono insert karo, aur server restart par pending outbox rows ko dobara Redis mein push karo.',
    solution: `BEGIN;
  INSERT INTO emails (id, recipient, scheduled_at, status)
  VALUES ($1, $2, $3, 'SCHEDULED');

  INSERT INTO outbox_events (email_id, dispatched)
  VALUES ($1, FALSE);
COMMIT;
-- Background relay + startup sweep ensures Redis ZSET always gets any pending outbox event.`,
    solved: false,
  },
  {
    id: 'proj-p2',
    title: 'Whiteboard Defense: Atomic Rate Limiting with Redis Lua',
    prompt:
      'Explain why two concurrent BullMQ workers checking `GET sender:hour` then calling `INCR` can violate an hourly cap, and show how a single Redis Lua script solves it.',
    hint: 'Redis executes a Lua script atomically on its single command thread—no other worker can interleave between GET and INCR.',
    hintHinglish:
      'Do workers ek saath GET karke same count padh sakte hain (race condition). Redis Lua script ek single atomic step mein check aur increment karta hai.',
    solution: `-- Executed atomically on Redis single thread:
local current = tonumber(redis.call('GET', KEYS[1]) or '0')
if current >= tonumber(ARGV[1]) then
  return 0 -- Limit reached: caller runs BullMQ moveToDelayed()
end
redis.call('INCR', KEYS[1])
redis.call('EXPIRE', KEYS[1], 3600)
return 1`,
    solved: false,
  },
];

export const projectQuizzes = [
  {
    id: 'proj-q1',
    question: 'In ReachInbox, why use BullMQ + Redis sorted sets (ZSET) instead of a 1-minute cron job polling PostgreSQL?',
    options: [
      'Cron jobs cannot run on Linux servers',
      'Redis ZSET gives millisecond-accurate delayed execution without wasteful DB polling queries',
      'PostgreSQL cannot store timestamps',
      'BullMQ replaces the need for any database',
    ],
    correctAnswer: 'Redis ZSET gives millisecond-accurate delayed execution without wasteful DB polling queries',
    explanation:
      'Polling DB tables every minute creates unnecessary read load and coarse 60s granularity; Redis sorted sets pop delayed jobs at exact millisecond timestamps.',
    explanationHinglish:
      'Har minute cron se DB poll karna wasteful hai aur sirf 1-minute precision deta hai. Redis ZSET exact millisecond delay par job trigger karta hai.',
  },
  {
    id: 'proj-q2',
    question: 'In the Book Reselling platform, why must the 5% platform fee be computed on the Express backend rather than React?',
    options: [
      'JavaScript in browsers cannot multiply decimals',
      'Client payloads can be manipulated in DevTools/Postman, so the server must remain source of truth',
      'MongoDB blocks numbers sent from React',
      'Netlify strips numbers from JSON requests',
    ],
    correctAnswer: 'Client payloads can be manipulated in DevTools/Postman, so the server must remain source of truth',
    explanation:
      'Never trust client-computed totals or balances; attackers can alter outgoing JSON requests easily.',
    explanationHinglish:
      'Frontend se aane wala koi bhi price ya fee DevTools/Postman se modify ho sakti hai, isliye pricing aur wallet logic hamesha backend par hona chahiye.',
  },
  {
    id: 'proj-q3',
    question: 'In a Spring Boot REST API, which component executes BEFORE the @RestController to validate a Bearer JWT?',
    options: [
      'JpaRepository',
      'A custom filter extending OncePerRequestFilter inside SecurityFilterChain',
      '@RestControllerAdvice',
      'Jackson ObjectMapper',
    ],
    correctAnswer: 'A custom filter extending OncePerRequestFilter inside SecurityFilterChain',
    explanation:
      'Spring Security’s filter chain intercepts HTTP requests before DispatcherServlet reaches any @RestController.',
    explanationHinglish:
      'Controller tak pahunchne se pehle hi Spring Security ka OncePerRequestFilter JWT header verify karke SecurityContext set kar deta hai.',
  },
];
