export const HINGLISH_STARTER_MAP = {
  // ==================== CORE JAVA (10) ====================
  'java-jvm-jre-jdk': {
    conceptHinglish:
      'JDK ko ek poora kitchen samjho (developers ke liye javac compiler aur tools), JRE ko dining room (program run karne ka environment), aur JVM ko actual chef jo .class bytecode ko aapke Windows ya Linux CPU ke native machine code mein convert karke execute karta hai.',
    spokenScriptHinglish:
      'Java mein JVM, JRE aur JDK layered execution model follow karte hain. JVM platform-independent bytecode execute karta hai, JRE JVM + standard libraries deta hai app run karne ke liye, aur JDK JRE + compiler tools deta hai development ke liye.',
    crossAnswersHinglish: [
      'Nahi. Bytecode platform-independent hota hai, lekin JVM platform-dependent hoti hai—Windows ke liye Windows JVM aur Linux ke liye Linux JVM install hoti hai.',
      'JIT compiler baar-baar chalne wale "hot" methods ko pehchan kar runtime par seedha native machine code mein compile kar deta hai taaki execution C-jaise fast ho.',
    ],
  },
  'java-memory-gc': {
    conceptHinglish:
      'Stack memory har thread ke liye ek tray stack jaisi hoti hai—isme method call frames, local primitives aur object references store hote hain aur method return hote hi LIFO order mein clear ho jaate hain. Heap memory ek shared warehouse hai jahan `new` se bane saare objects rehte hain. Jab kisi Heap object par koi live reference nahi bachta, Garbage Collector (GC) use automatically free kar deta hai.',
    spokenScriptHinglish:
      'Java memory mainly Thread Stacks aur shared Heap mein divided hoti hai. Stack fast LIFO memory hai jo method frames aur local variables rakhti hai, jabki Heap saare objects store karta hai. Jab objects unreachable ho jaate hain, Garbage Collector unhe mark-and-sweep karke memory leak rokta hai.',
    crossAnswersHinglish: [
      'StackOverflowError tab aata hai jab call stack bhar jaaye (mostly infinite recursion se). OutOfMemoryError tab aata hai jab Heap/Metaspace full ho jaaye aur GC space free na kar paaye.',
      'Nahi. System.gc() sirf JVM ko ek request/suggestion deta hai, guarantee nahi karta ki GC turant chalega.',
      'Java 8+ se class metadata native OS memory ke Metaspace mein rehta hai, jabki static variables ke objects Heap mein store hote hain.',
    ],
  },
  'java-oop-pillars': {
    conceptHinglish:
      'OOP bade codebases ko clean aur safe rakhta hai. Encapsulation private fields aur validated methods ke peeche data lock karta hai. Abstraction messy implementation chhupa kar sirf clean contract dikhata hai. Inheritance parent class ka common logic child classes mein reuse karta hai. Polymorphism ek hi interface ko runtime par alag-alag behavior dene deta hai (overloading compile-time par, overriding runtime par).',
    spokenScriptHinglish:
      'OOP ke chaar pillars hain: Encapsulation (private data + controlled access), Abstraction (interface ke through sirf contract dikhana), Inheritance (parent logic extend karna), aur Polymorphism (overloading aur runtime method overriding).',
    crossAnswersHinglish: [
      'Overloading ek hi class mein same method name ke saath alag parameters par hota hai (compile-time). Overriding subclass mein exact same signature ke saath behavior customize karne ke liye hota hai (runtime).',
      'Inheritance child ko parent se tightly couple kar deta hai aur Java sirf single inheritance allow karta hai. Composition (dependency injection) se hum runtime par flexible tarike se behavior swap kar sakte hain.',
    ],
  },
  'java-abstract-vs-interface': {
    conceptHinglish:
      'Abstract Class tab use karo jab related classes common state (instance variables, constructors) aur partial logic share karein ("is-a" relation). Interface tab use karo jab alag-alag classes ko ek common capability ya contract dena ho ("can-do"). Java 8+ ke baad interfaces mein default aur static methods bhi aa gaye hain.',
    spokenScriptHinglish:
      'Abstract class related classes ke liye partial template hoti hai jisme constructors aur mutable fields ho sakte hain. Interface pure contract hota hai jise ek class multiple times implement kar sakti hai—Spring Boot mein service contracts ke liye interfaces best hain.',
    crossAnswersHinglish: [
      'Compiler implementing class ko force karega ki wo method override kare aur explicitly InterfaceA.super.method() call karke ambiguity resolve kare.',
      'Haan! Bina kisi abstract method ke bhi class ko abstract mark karne se uska direct object (`new`) nahi banaya ja sakta, sirf extend kiya ja sakta hai.',
    ],
  },
  'java-strings-immutability': {
    conceptHinglish:
      'Java mein Strings immutable hoti hain—ek baar ban gayi toh unke characters change nahi ho sakte. String literals Heap ke String Constant Pool mein store hote hain taaki duplicate literals same memory share karein. Loop mein String jodne se har baar naya object banta hai (O(N^2)), isliye loops mein StringBuilder (fast) ya StringBuffer (thread-safe) use karo.',
    spokenScriptHinglish:
      'String immutability se String Constant Pool memory bachata hai, sensitive data safe rehta hai, aur hashCode cache hone ki wajah se String best HashMap key banta hai. Loops mein concatenation ke liye StringBuilder O(1) amortized time deta hai.',
    crossAnswersHinglish: [
      '== memory references compare karta hai (kya dono same object point kar rahe hain), jabki .equals() actual characters compare karta hai. Values ke liye hamesha .equals() use karo.',
      'intern() check karta hai ki String Pool mein equal string hai ya nahi; agar hai toh wahi reference return karta hai, warna pool mein add karke return karta hai.',
    ],
  },
  'java-collections-hashmap': {
    conceptHinglish:
      'HashMap internally 16 buckets ka ek array use karta hai (load factor 0.75). Jab aap put(key, val) call karte ho, toh key ka hashCode() nikal kar bucket index calculate hota hai. Same bucket mein collision hone par LinkedList banti hai, aur Java 8+ mein 8 nodes se zyada hone par Red-Black Tree ban jaata hai O(log N) lookup ke liye.',
    spokenScriptHinglish:
      'HashMap buckets ka array maintain karta hai (default capacity 16, resize at 12 entries). Hash collision hone par pehle LinkedList use hoti hai, aur Java 8 ke baad bucket size 8 cross karne par (table >= 64) wo Red-Black Tree mein convert ho jaata hai.',
    crossAnswersHinglish: [
      'Concurrent writes mein data loss ya race condition ho sakti hai. Multithreaded code mein ConcurrentHashMap use karo jo per-bucket synchronization aur CAS use karta hai.',
      'HashMap mein koi order nahi hota (O(1)). LinkedHashMap insertion/access order rakhta hai (LRU cache ke liye best). TreeMap keys ko Red-Black Tree mein sorted rakhta hai (O(log N)).',
    ],
  },
  'java-equals-hashcode': {
    conceptHinglish:
      'HashMap aur HashSet pehle hashCode() se bucket dhoondhte hain aur phir us bucket ke andar equals() se match confirm karte hain. Agar aapne sirf equals() override kiya aur hashCode() nahi kiya, toh do barabar objects alag buckets mein jaayenge aur HashMap.get() null de dega.',
    spokenScriptHinglish:
      'Contract ke hisab se agar do objects equals() se equal hain, toh unka hashCode() bhi zaroor same hona chahiye. Agar hashCode() override nahi kiya toh equal keys HashMap mein alag buckets mein chali jaayengi aur lookup fail ho jaayega.',
    crossAnswersHinglish: [
      'Object map mein "kho" jaayega! Naya hashCode alag bucket mein dhoondhega jabki entry purani bucket mein padi hogi. Map keys hamesha immutable rakho.',
      'Save karne se pehle @GeneratedValue id null hoti hai, isliye Set mein save se pehle aur baad mein hashCode badal sakta hai—natural unique key (jaise UUID ya email) use karna safe hota hai.',
    ],
  },
  'java-exceptions': {
    conceptHinglish:
      'Saare errors Throwable se inherit karte hain. Error (jaise OutOfMemoryError) system-level crash hai jise catch nahi karna chahiye. Checked exceptions (IOException, SQLException) compile time par enforce hoti hain. Unchecked exceptions (RuntimeException jaise NullPointerException ya custom API exceptions) runtime par aati hain aur try-with-resources streams ko auto-close karta hai.',
    spokenScriptHinglish:
      'Checked exceptions compile-time par handle ya declare karni padti hain, jabki Unchecked (RuntimeException) code ko clean rakhti hain—Spring Boot APIs mein custom business errors ke liye unchecked exceptions best hoti hain, aur resources ke liye try-with-resources use karte hain.',
    crossAnswersHinglish: [
      'Haan, finally hamesha chalta hai chahe return hi kyun na ho—sirf System.exit(0) ya fatal JVM crash hone par nahi chalta.',
      'Spring @Transactional by default sirf RuntimeException par rollback karta hai, aur unchecked exceptions controller/service signatures ko clean rakhti hain.',
    ],
  },
  'java-8-streams-optional': {
    conceptHinglish:
      'Lambda ek short anonymous function hai jo Functional Interface (single abstract method) implement karta hai. Streams collections par lazy intermediate operations (filter, map) lagakar ek terminal operation (collect, toList) par run hoti hain. Optional<T> missing values ko cleanly handle karke NullPointerExceptions se bachata hai.',
    spokenScriptHinglish:
      'Java 8 Lambdas aur Streams declarative data pipelines banate hain jahan filter/map lazy hote hain aur terminal operation par execute hote hain. Optional null checks ko explicit banata hai orElse aur orElseThrow ke through.',
    crossAnswersHinglish: [
      'map() har element ko 1-to-1 transform karta hai, jabki flatMap() nested Streams (jaise Stream<List<Order>>) ko flatten karke ek single Stream<Order> bana deta hai.',
      'orElse(x) hamesha x ko evaluate karta hai chahe Optional empty na ho; orElseGet(() -> x) lazy hai aur sirf empty hone par chalta hai.',
    ],
  },
  'java-multithreading': {
    conceptHinglish:
      'Ek Process ke andar multiple Threads same Heap share karte hain par unka Stack alag hota hai. Thread extend karne ke bajaye Runnable ya Callable implement karna better hai kyunki class free rehti hai aur ExecutorService thread pools mein easily chalti hai. synchronized locking deta hai, jabki volatile main memory visibility ensure karta hai.',
    spokenScriptHinglish:
      'Multithreading mein hum Runnable/Callable ko ExecutorService pool mein submit karte hain. Shared mutable state ke liye synchronized mutual exclusion aur visibility deta hai, jabki volatile sirf main memory visibility deta hai—atomic count++ ke liye AtomicInteger ya synchronized chahiye.',
    crossAnswersHinglish: [
      'run() directly call karne par naya thread nahi banta, wo current thread par normal method ki tarah chalega. start() hi naya thread stack allocate karta hai.',
      'Deadlock tab hota hai jab Thread A Lock 1 pakad ke Lock 2 ka wait kare aur Thread B Lock 2 pakad ke Lock 1 ka. Ise rokne ke liye locks hamesha fixed global order mein acquire karo.',
    ],
  },

  // ==================== SPRING BOOT & REST APIS (9) ====================
  'sb-ioc-di': {
    conceptHinglish:
      'Normal code mein aap khud `new Service()` banate ho. IoC (Inversion of Control) mein Spring ka ApplicationContext aapke liye objects (Beans) banata aur manage karta hai. Constructor Injection best hai kyunki dependencies `final` reh sakti hain, non-null rehti hain, aur unit testing mein mock pass karna aasaan hota hai.',
    spokenScriptHinglish:
      'IoC object creation ka control Spring ApplicationContext ko deta hai, aur DI beans ko inject karta hai. Constructor Injection gold standard hai kyunki fields final rehti hain, circular dependencies startup par pakdi jaati hain, aur JUnit testing easy hoti hai.',
    crossAnswersHinglish: [
      'Default scope Singleton hota hai (ek ApplicationContext mein ek shared bean instance). Isliye beans stateless honi chahiye.',
      'Ek implementation par @Primary lagao ya injection point par @Qualifier("beanName") specify karo.',
    ],
  },
  'sb-annotations': {
    conceptHinglish:
      '@SpringBootApplication teen cheezon ka combo hai: @Configuration, @EnableAutoConfiguration (classpath dekh kar Tomcat/Jackson auto-setup karta hai), aur @ComponentScan. @RestController, @Service aur @Repository specialized @Component beans hain jo layers ko clean aur meaningful banati hain.',
    spokenScriptHinglish:
      '@SpringBootApplication configuration, auto-configuration aur component scan combine karta hai. @RestController JSON return karta hai, @Service business logic rakhta hai, @Repository SQL exceptions translate karta hai, aur third-party classes ke liye @Configuration mein @Bean use karte hain.',
    crossAnswersHinglish: [
      '@Component apni likhi class par lagta hai auto-scan ke liye, jabki @Bean @Configuration class ke method par lagta hai third-party objects register karne ke liye.',
      '@Controller view template return karta hai, jabki @RestController (@Controller + @ResponseBody) response seedha JSON mein serialize karta hai.',
    ],
  },
  'sb-layered-arch': {
    conceptHinglish:
      'Restaurant ki tarah samjho: Controller waiter hai (HTTP request validate karta hai, DTO leta hai, status code deta hai—zero business logic). Service chef hai (business rules aur @Transactional handle karta hai). Repository pantry manager hai (JpaRepository ke through database queries chalata hai).',
    spokenScriptHinglish:
      'Main Spring Boot APIs ko Controller, Service, aur Repository mein divide karta hoon. Controller HTTP aur validation handle karta hai, Service business logic aur @Transactional boundaries rakhta hai, aur Repository database queries isolate karta hai.',
    crossAnswersHinglish: [
      'Hamesha Service layer mein! Ek business action mein multiple repository calls ek saath commit ya rollback hone chahiye.',
      'ResponseEntity<T> HTTP status code (201 Created, 204 No Content), headers, aur body par full control deta hai.',
    ],
  },
  'sb-dto-pattern': {
    conceptHinglish:
      '@Entity seedha database table se judi hoti hai (jisme passwordHash ya lazy fields ho sakte hain). Controller mein Entities return/accept karne se security leak, mass-assignment attack, aur LazyInitializationException ka risk rehta hai—isliye boundary par hamesha DTOs (ya Java Records) use karo.',
    spokenScriptHinglish:
      'Entities kabhi API boundary par expose nahi karni chahiye kyunki passwordHash leak ho sakta hai, mass-assignment vulnerability aati hai, aur Hibernate lazy-loading errors aa sakte hain. Separate Request/Response DTOs contract ko safe aur decoupled rakhte hain.',
    crossAnswersHinglish: [
      'Simple models ke liye clean static mapper methods fast aur transparent hote hain; bade projects ke liye MapStruct compile-time type-safe code generate karta hai.',
    ],
  },
  'sb-jpa-hibernate': {
    conceptHinglish:
      'JPA specification hai, Hibernate ORM engine hai, aur Spring Data JPA boilerplate kam karta hai. Dhyan rakho N+1 problem se: 100 Orders fetch karke loop mein order.getCustomer() padhne se 100 extra queries fire hoti hain! Solution hai JPQL mein JOIN FETCH ya @EntityGraph lagana.',
    spokenScriptHinglish:
      'JPA specification ke upar Hibernate SQL generate karta hai aur Spring Data JPA repositories simplify karta hai. Classic N+1 query bug ko fix karne ke liye main JOIN FETCH ya @EntityGraph use karta hoon taaki related data ek single SQL join mein load ho.',
    crossAnswersHinglish: [
      'CrudRepository basic CRUD deta hai, PagingAndSortingRepository pagination/sorting add karta hai, aur JpaRepository batch flush aur JPA-specific methods add karta hai.',
      '@Transactional ke andar managed entity mein koi field badalne par Hibernate commit ke time automatically UPDATE query chala deta hai—ise Dirty Checking kehte hain.',
    ],
  },
  'sb-validation': {
    conceptHinglish:
      'Client input par kabhi bharosa mat karo. Request DTO par @NotBlank, @Email, @Size lagao aur Controller ke @RequestBody se pehle @Valid add karo. Galat payload aane par method run hone se pehle hi MethodArgumentNotValidException throw ho jaati hai.',
    spokenScriptHinglish:
      'Main input validation DTOs par Bean Validation annotations aur Controller mein @Valid ke saath handle karta hoon. Invalid data aane par MethodArgumentNotValidException trigger hoti hai jise global handler 400 Bad Request JSON mein convert karta hai.',
    crossAnswersHinglish: [
      '@NotNull sirf null rokta hai, @NotEmpty empty string rokta hai par "   " allow karta hai, aur @NotBlank trim karke non-empty text ensure karta hai.',
    ],
  },
  'sb-global-exception': {
    conceptHinglish:
      'Har controller mein try-catch likhne se code ganda aur duplicate hota hai. @RestControllerAdvice poore app ke liye ek central error catcher hai—yeh @ExceptionHandler methods ke zariye har exception ko ek clean, predictable JSON error format mein convert karta hai.',
    spokenScriptHinglish:
      '@RestControllerAdvice poore application ke exceptions ko ek jagah handle karta hai. Custom ResourceNotFoundException ke liye 404, validation ke liye 400, aur unexpected errors ke liye safe 500 JSON return karke stack traces hide rakhta hai.',
    crossAnswersHinglish: [
      '@RestControllerAdvice mein @ResponseBody built-in hota hai isliye response automatically JSON mein serialize hota hai, jabki @ControllerAdvice view names expect karta hai.',
    ],
  },
  'sb-security-jwt': {
    conceptHinglish:
      'Session auth server memory mein state rakhta hai. Stateless JWT mein login ke baad server signed token deta hai. Har aane wali request par custom OncePerRequestFilter Authorization Bearer header se JWT verify karke SecurityContextHolder set karta hai—bilkul stateless aur scalable.',
    spokenScriptHinglish:
      'Stateless JWT auth mein login par BCrypt verification ke baad signed token issue hota hai. Har request par OncePerRequestFilter token verify karke SecurityContextHolder populate karta hai aur STATELESS session policy server memory free rakhti hai.',
    crossAnswersHinglish: [
      'JWT payload sirf Base64Url-encoded hota hai (encrypted nahi), koi bhi padh sakta hai—signing sirf tampering rokti hai. Passwords ya secrets kabhi JWT mein mat daalo.',
      'Short-lived access tokens (15m) + DB/Redis refresh tokens use karo, ya logout par Redis token blacklist check karo.',
    ],
  },
  'sb-http-rest': {
    conceptHinglish:
      'Idempotency matlab ek request 1 baar bhejo ya 10 baar, server ka final state same rahe. GET, PUT, DELETE idempotent hain; POST nahi hai. Sahi status codes use karo: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 (login missing), 403 (role denied), 404 Not Found, 409 Conflict.',
    spokenScriptHinglish:
      'REST APIs mein GET, PUT, DELETE idempotent hote hain jabki POST har baar naya resource banata hai. Status codes mein 200/201/204 success ke liye, aur 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict ke liye use karte hain.',
    crossAnswersHinglish: [
      '401 matlab authentication missing/invalid ("aap kaun ho?"). 403 matlab aap logged in ho par us action ki permission/role nahi hai.',
      'PUT poora resource replace karta hai, jabki PATCH sirf bheje gaye specific fields update karta hai.',
    ],
  },

  // ==================== SQL, POSTGRESQL & DBMS (8) ====================
  'sql-joins': {
    conceptHinglish:
      'Joins do tables ko shared key par jodte hain. INNER JOIN sirf matching rows deta hai. LEFT JOIN left table ki SAARI rows rakhta hai aur match na hone par right side NULL bharta hai (jaise "jin users ne kabhi order nahi kiya"). SELF JOIN table ko khud se jodta hai.',
    spokenScriptHinglish:
      'INNER JOIN sirf matching rows deta hai, jabki LEFT JOIN left table ki sabhi rows preserve karta hai aur missing matches par NULL deta hai—anti-join patterns (WHERE right.id IS NULL) ke liye bahut useful hai. SELF JOIN hierarchy jaise manager-employee ke liye use hota hai.',
    crossAnswersHinglish: [
      'LEFT JOIN mein right table ki condition WHERE mein dalne se NULL rows filter ho jaati hain aur wo INNER JOIN ban jaata hai. Right-table filter hamesha ON clause mein rakho.',
      'CROSS JOIN dono tables ka Cartesian product (M x N combinations) banata hai.',
    ],
  },
  'sql-groupby-having': {
    conceptHinglish:
      'SQL upar-se-neeche execute nahi hota! Pehle FROM/JOIN chalta hai, phir WHERE individual rows filter karta hai, phir GROUP BY buckets banata hai, phir HAVING un aggregated buckets ko filter karta hai, aur end mein SELECT, ORDER BY, LIMIT chalte hain. SUM/COUNT kabhi WHERE mein mat likho.',
    spokenScriptHinglish:
      'SQL execution order mein WHERE GROUP BY se pehle raw rows filter karta hai, aur HAVING GROUP BY ke baad aggregated buckets ko filter karta hai. Isliye aggregates sirf HAVING mein lag sakte hain, WHERE mein nahi.',
    crossAnswersHinglish: [
      'CTE ke andar DENSE_RANK() OVER (ORDER BY salary DESC) lagakar rnk = 2 filter karo (ties cleanly handle hote hain), ya subquery se MAX(salary) < (SELECT MAX(salary)...) nikalo.',
    ],
  },
  'sql-cte-window': {
    conceptHinglish:
      'CTE (`WITH`) badi nested queries ko readable steps mein todta hai. Window functions (`OVER`) rows ko collapse kiye bina har row ke saath ranking ya running total dete hain: ROW_NUMBER (1,2,3,4), RANK (1,2,2,4 — gap), DENSE_RANK (1,2,2,3 — no gap).',
    spokenScriptHinglish:
      'CTEs complex SQL ko modular banate hain, aur Window Functions bina rows collapse kiye partition-wise ranking aur aggregations dete hain. Top-N per group ke liye DENSE_RANK inside a CTE mera go-to pattern hai.',
    crossAnswersHinglish: [
      'Non-correlated subquery ek baar independently chalti hai; correlated subquery outer query ke har row ke liye baar-baar run hoti hai isliye aksar JOIN/CTE se slow hoti hai.',
    ],
  },
  'sql-indexing': {
    conceptHinglish:
      'Index book ke peeche index jaisa hota hai: poori table scan karne (O(N)) ke bajaye B-Tree se O(log N) mein row mil jaati hai. Composite index Leftmost Prefix Rule maanta hai: (user_id, created_at) index user_id par kaam karega, par akela created_at par nahi.',
    spokenScriptHinglish:
      'B-Tree index lookups ko O(N) Seq Scan se O(log N) Index Scan par le aata hai, lekin writes (INSERT/UPDATE/DELETE) thoda slow hote hain kyunki index bhi update hota hai. Composite indexes Leftmost Prefix Rule follow karte hain aur hum EXPLAIN ANALYZE se verify karte hain.',
    crossAnswersHinglish: [
      'Bahut chhoti tables par, low-cardinality columns (jaise boolean) par, ya heavy-write log tables par jahan reads kam hon.',
      'Clustered index table ke rows ka physical disk order decide karta hai (ek hi ho sakta hai). Non-clustered index ek alag B-Tree hota hai pointers ke saath.',
    ],
  },
  'sql-normalization': {
    conceptHinglish:
      'Normalization duplicate data aur update/delete anomalies hatata hai. 1NF: atomic cells (no comma lists). 2NF: composite key ke partial part par dependency nahi. 3NF: transitive dependency nahi (non-key column dusre non-key par depend na kare). Analytics ke liye kabhi-kabhi controlled denormalization bhi karte hain.',
    spokenScriptHinglish:
      '1NF atomic values ensure karta hai, 2NF partial key dependencies hatata hai, aur 3NF non-key attributes ke beech transitive dependencies khatam karta hai. Transactional OLTP systems mein 3NF default hai, aur heavy read analytics ke liye kabhi denormalize karte hain.',
    crossAnswersHinglish: [
      'BCNF 3NF ka stricter version hai jahan har functional dependency X -> Y ke liye X ka superkey hona mandatory hai.',
    ],
  },
  'sql-acid': {
    conceptHinglish:
      'ACID database ko reliable banata hai: Atomicity matlab "sab kuch ya kuch nahi" (paise kate toh credit bhi hone chahiye), Consistency matlab constraints hamesha valid rahein, Isolation matlab concurrent users ek dusre ka adhoora data na dekhein, aur Durability matlab commit ke baad crash hone par bhi WAL log se data safe rahe.',
    spokenScriptHinglish:
      'ACID properties transactions ko crash-safe banati hain: Atomicity all-or-nothing guarantee deti hai, Consistency constraints valid rakhti hai, Isolation concurrent transactions ko alag rakhti hai, aur Durability WAL logs ke through committed data permanent rakhti hai.',
    crossAnswersHinglish: [
      'Write-Ahead Logging (WAL) ke through: changes pehle disk ke sequential WAL mein append hote hain, isliye crash ke baad committed data recover aur incomplete transactions undo ho sakte hain.',
    ],
  },
  'sql-transactions-isolation': {
    conceptHinglish:
      'Isolation levels concurrency aur consistency ke beech balance banate hain. Dirty Read (uncommitted data padhna), Non-Repeatable Read (same row do baar padhne par badal jaana), Phantom Read (nayi rows aa jaana). PostgreSQL default READ COMMITTED hai; wallet/inventory updates ke liye SELECT ... FOR UPDATE lock lagao.',
    spokenScriptHinglish:
      'SQL ke 4 isolation levels concurrency anomalies control karte hain. PostgreSQL ka default READ COMMITTED dirty reads rokta hai, jabki Repeatable Read aur Serializable stricter snapshots dete hain. Critical wallet updates ke liye main SELECT FOR UPDATE row locking use karta hoon.',
    crossAnswersHinglish: [
      'Pessimistic locking (SELECT FOR UPDATE) row ko pehle hi lock kar leta hai (high contention ke liye). Optimistic locking @Version column se update time par conflict check karta hai (low contention ke liye).',
    ],
  },
  'sql-vs-nosql': {
    conceptHinglish:
      'SQL (PostgreSQL, MySQL) strict tables, foreign keys, complex JOINs aur strong ACID transactions deta hai. NoSQL (MongoDB JSON documents, Redis key-value) flexible schema aur easy horizontal scaling deta hai. Dono projects mein use karne se aapko strong real-world edge milta hai!',
    spokenScriptHinglish:
      'PostgreSQL jaise SQL databases strict schema, JOINs aur ACID transactions ke liye best hain (jaise ReachInbox mein outbox/emails ke liye), jabki MongoDB flexible evolving documents ke liye aur Redis ultra-fast queues aur rate-limiting ke liye use hota hai.',
    crossAnswersHinglish: [
      'Haan! PostgreSQL ka JSONB column type relational tables ke saath flexible JSON store, query aur GIN-index karne deta hai.',
    ],
  },

  // ==================== DSA & CODING PATTERNS (15) ====================
  'dsa-01-kadane': {
    conceptHinglish:
      'Har index par bas ek sawal poocho: "Kya pichhle running sum mein current number jodna faydemand hai, ya current number se fresh start karna better hai?" Agar runningSum 0 se neeche gir gaya toh use aage le jaana nuksan hi karega—isliye reset kar do.',
    spokenScriptHinglish:
      'O(N) time aur O(1) space mein max subarray sum ke liye main Kadane’s Algorithm use karta hoon. Har step par currSum = max(nums[i], currSum + nums[i]) aur maxSum update hota hai. Dono ko nums[0] se start karne par all-negative arrays bhi sahi chalte hain.',
    crossAnswersHinglish: [
      'Kyunki currSum aur maxSum dono nums[0] se initialize hote hain (0 se nahi), isliye all-negative array mein bhi sabse bada negative number sahi return hota hai.',
      'Jab nums[i] > currSum + nums[i] ho tab tempStart = i mark karo, aur jab currSum > maxSum ho tab bestStart = tempStart aur bestEnd = i save kar lo.',
    ],
  },
  'dsa-02-prefix-sum': {
    conceptHinglish:
      'Jab array mein negative numbers hon tab Sliding Window kaam nahi karta—tab Prefix Sum + HashMap use karo! Agar (currentPrefixSum - k) pehle HashMap mein aa chuka hai, matlab beech ke subarray ka sum exact k hai.',
    spokenScriptHinglish:
      'Negative numbers hone ki wajah se Sliding Window fail hota hai, isliye main running Prefix Sum ke saath HashMap use karta hoon jo har prefix sum ki frequency store karta hai. Map ko (0, 1) se seed karke har step par (sum - k) ka count add karne se O(N) time mein answer milta hai.',
    crossAnswersHinglish: [
      'Sliding window monotonicity par chalta hai ki window badhane se sum badhega aur ghatane se kam hoga. Negative numbers is rule ko tod dete hain.',
    ],
  },
  'dsa-03-dutch-flag': {
    conceptHinglish:
      '3 pointers (low, mid, high) se 0s, 1s, 2s ko ek hi O(N) pass aur O(1) space mein sort karo. Important rule: jab nums[mid] ko high ke saath swap karo toh mid ko aage mat badhao, kyunki high se aayi nayi value abhi check nahi hui hai!',
    spokenScriptHinglish:
      'Dutch National Flag 3 pointers (low, mid, high) use karke 0s, 1s aur 2s ko single O(N) pass mein sort karta hai. 0 par low aur mid dono badhte hain, 1 par sirf mid, aur 2 par high se swap karke sirf high ghatta hai taaki nayi incoming value check ho sake.',
    crossAnswersHinglish: [
      'low aur mid ke beech ki values pehle se scanned aur known hoti hain, lekin high par rakhi value unscanned hoti hai isliye mid ko use check karna padta hai.',
    ],
  },
  'dsa-04-anagram-palindrome': {
    conceptHinglish:
      'Lowercase anagrams ke liye sorting (O(N log N)) ke bajaye int[26] array use karo (O(N) time, O(1) space): s ke liye count badhao, t ke liye ghatao, aur end mein check karo saare 26 buckets zero hain ya nahi.',
    spokenScriptHinglish:
      'O(N) time aur O(1) extra space ke liye main size-26 frequency array use karta hoon: pehle lengths check karo, phir ek loop mein s ke chars increment aur t ke decrement karo, aur verify karo ki saare buckets zero hon.',
    crossAnswersHinglish: [
      'Unicode ya emojis support karne ke liye int[26] ki jagah HashMap<Integer, Integer> (codePoints par) ya HashMap<Character, Integer> use kar sakte hain.',
    ],
  },
  'dsa-05-string-lcp': {
    conceptHinglish:
      'Vertical scanning mein har string ka i-th character ek saath compare karte hain aur pehle mismatch ya shortest string end hote hi turant substring(0, i) return kar dete hain—bina extra strings allocate kiye.',
    spokenScriptHinglish:
      'Vertical scanning mein main pehli string ke har index i ko baaki saari strings se compare karta hoon. Pehle mismatch ya length end par turant substring(0, i) return hota hai—O(S) time aur O(1) space mein.',
    crossAnswersHinglish: [
      'Haan, strings sort karke sirf first aur last string compare kar sakte hain (O(N log N * L)), lekin vertical scanning bina sorting ke aksar fast hoti hai.',
    ],
  },
  'dsa-06-two-sum-topk': {
    conceptHinglish:
      'HashMap O(N^2) nested loop ko O(N) mein badalta hai: har element par check karo ki (target - nums[i]) pehle map mein aaya hai ya nahi! Top-K Frequent ke liye frequency count karke size-K Min-Heap (O(N log K)) ya Bucket Sort (O(N)) use karo.',
    spokenScriptHinglish:
      'Two Sum mein main ek pass mein HashMap use karta hoon: pehle complement (target - nums[i]) map mein check karta hoon aur match milte hi indices return karta hoon, warna current value aur index store karta hoon.',
    crossAnswersHinglish: [
      'Agar array pehle se sorted hai toh HashMap ke bajaye Two Pointers (left=0, right=n-1) use karo—time O(N) aur space O(1) ho jaayega.',
    ],
  },
  'dsa-07-group-anagrams': {
    conceptHinglish:
      'Saare anagrams ka canonical signature same hota hai. Har word ke chars sort karke (ya int[26] count key "1#0#2#..." banakar) HashMap mein computeIfAbsent ke through group kar lo.',
    spokenScriptHinglish:
      'Har word ko sorted char string ya frequency-count key mein convert karke HashMap<String, List<String>> mein computeIfAbsent se group kar dete hain.',
    crossAnswersHinglish: [
      'Delimiter (#) ke bina [1, 11] aur [11, 1] dono "111" bankar galat collide kar jaayenge!',
    ],
  },
  'dsa-08-two-pointers-water': {
    conceptHinglish:
      'Container With Most Water mein dono ends se start karo. Width andar aate hi ghatti hai, isliye chhoti height ko rakhne se area kabhi badh nahi sakta—hamesha chhoti height wale pointer ko andar move karo!',
    spokenScriptHinglish:
      'Ends par do pointers rakhkar har step par area calculate karte hain aur hamesha shorter line wale pointer ko andar badhate hain, kyunki taller line move karne par height tab bhi shorter line se capped rehti aur width bhi ghat jaati.',
    crossAnswersHinglish: [
      '3Sum mein pehle array sort karte hain, ek number nums[i] fix karte hain, aur baaki array par Two Pointers chalakar duplicates skip karte hain.',
    ],
  },
  'dsa-09-two-pointers-inplace': {
    conceptHinglish:
      'Ek slow `write` pointer aur ek fast `read` pointer rakho. Fast saare elements scan karta hai; jab bhi non-zero mile, use `write` par swap karke `write++` kar do—order bhi preserved aur O(1) space.',
    spokenScriptHinglish:
      'In-place compaction ke liye slow write pointer aur fast read pointer use karte hain. Jab bhi read par non-zero milta hai, write ke saath swap karke write aage badha dete hain—O(N) time aur O(1) space.',
    crossAnswersHinglish: [
      'Agar zero zyada hon toh swap tabhi karo jab write != read, ya non-zero overwrite karke end mein baaki slots zero fill kar do.',
    ],
  },
  'dsa-10-sliding-window': {
    conceptHinglish:
      'Sliding Window [left..right] ko valid rakho. Jab duplicate char mile toh `left` ko seedha `(lastSeen + 1)` par jump karao—lekin `Math.max(left, lastSeen.get(c) + 1)` zaroor lagao taaki `left` kabhi peeche na jaa sake!',
    spokenScriptHinglish:
      'Dynamic Sliding Window ke saath HashMap mein har character ka last index store karte hain. Duplicate milne par Math.max(left, lastSeen + 1) se left jump karta hai taaki window hamesha valid rahe O(N) time mein.',
    crossAnswersHinglish: [
      '"abba" mein jab right index 3 ("a") par pahunchta hai, left index 2 par hota hai. Bina Math.max ke purana "a" index 0+1=1 left ko peeche "b" mein kheench lega!',
    ],
  },
  'dsa-11-stack-parentheses': {
    conceptHinglish:
      'Nested matching ya nearest greater/smaller questions mein Stack (Java mein `ArrayDeque`, purani `Stack` nahi!) use karo. Open bracket par uska expected closing bracket push karne se check ek line ka ho jaata hai.',
    spokenScriptHinglish:
      'Java ke fast ArrayDeque ko stack ki tarah use karke open brackets par unka closing partner push karte hain. Closing milne par pop karke match verify karte hain aur end mein stack empty check karte hain.',
    crossAnswersHinglish: [
      'Monotonic Stack strictly increasing ya decreasing order maintain karta hai, jisse Next Greater Element ya Daily Temperatures O(N) mein solve hote hain.',
    ],
  },
  'dsa-12-reverse-linkedlist': {
    conceptHinglish:
      'Arrows ko ek-ek karke ulta ghumao: `curr.next = prev` karne se PEHLE `nextTemp = curr.next` save kar lo taaki baaki list kho na jaaye. Loop end par `prev` naya head hota hai!',
    spokenScriptHinglish:
      'Iterative reversal ke liye prev, curr aur nextTemp pointers use karte hain. Pehle nextTemp save karke curr.next ko prev par point karte hain, phir dono pointers aage badhate hain—O(N) time aur O(1) space.',
    crossAnswersHinglish: [
      'Recursive version O(N) call-stack space leta hai aur bahut lambi list par StackOverflowError de sakta hai, jabki iterative version O(1) space leta hai.',
    ],
  },
  'dsa-13-fast-slow-pointers': {
    conceptHinglish:
      'Floyd’s Tortoise & Hare mein slow 1 step aur fast 2 steps chalta hai. Fast end par pahunche toh slow middle par hota hai; agar cycle ho toh fast slow ko loop mein pakad kar collide karta hai O(1) space mein.',
    spokenScriptHinglish:
      'Bina HashSet ke O(1) space mein cycle detect karne ke liye slow ko 1 step aur fast ko 2 steps move karte hain. Agar cycle hogi toh dono zaroor collide karenge, warna fast null par pahunch jaayega.',
    crossAnswersHinglish: [
      'Collision ke baad ek pointer ko head par reset karo aur dono ko 1-1 step chalao—jahan wo dobara milenge wahi cycle ka start node hoga!',
    ],
  },
  'dsa-14-binary-search': {
    conceptHinglish:
      'Overflow se bachne ke liye hamesha `mid = low + (high - low) / 2` likho. Rotated Sorted Array mein bhi har midpoint par kam se kam EK half (left ya right) zaroor sorted hota hai—sorted half check karke target dhoondho in O(log N)!',
    spokenScriptHinglish:
      'Overflow-safe mid formula ke saath Rotated Sorted Array mein bhi har step par kam se kam ek half sorted rehta hai. Main nums[low] <= nums[mid] se sorted half identify karke check karta hoon ki target us range mein hai ya nahi.',
    crossAnswersHinglish: [
      'Bahut bade indices ke liye (low + high) int limit cross karke negative overflow kar sakta hai, jabki low + (high - low) / 2 hamesha safe rehta hai.',
    ],
  },
  'dsa-15-trees-recursion': {
    conceptHinglish:
      'Tree problems ya toh DFS recursion (Inorder BST ko sorted deta hai; Pre/Post height ya paths nikalte hain) se solve hoti hain ya BFS Queue se (har level ke start par `size = q.size()` snapshot lo taaki levels alag rahein).',
    spokenScriptHinglish:
      'Depth aur path problems ke liye DFS recursion use karte hain, aur level-order ya shortest unweighted path ke liye ArrayDeque BFS use karte hain jahan har iteration ke start par q.size() snapshot lena key trick hai.',
    crossAnswersHinglish: [
      'DFS mein har node ke liye valid (min, max) Long range pass karo: left child strictly (min, node.val) aur right child (node.val, max) mein hona chahiye.',
    ],
  },

  // ==================== PROJECT DEFENSE (3) ====================
  'proj-spring-boot-api': {
    conceptHinglish:
      'Java Backend interview mein aapko apni Spring Boot REST API ka full flow clear bolna aana chahiye: Request pehle JWT filter se pass hoti hai, phir @Valid DTO Controller mein check hoti hai, @Transactional Service business logic chalati hai, JpaRepository DB save karta hai, aur errors @RestControllerAdvice mein jaate hain.',
    spokenScriptHinglish:
      'Meri Spring Boot API mein strict Controller-Service-Repository layering hai. JwtAuthFilter token verify karta hai, Controller @Valid DTOs check karta hai, Service @Transactional rules chalata hai, aur @RestControllerAdvice unified JSON errors deta hai.',
    crossAnswersHinglish: [
      'Passwords hamesha BCryptPasswordEncoder se hash hote hain, aur roles @PreAuthorize ya SecurityFilterChain rules se enforce hote hain.',
      'SQL logging se N+1 queries pakad kar JOIN FETCH / @EntityGraph lagate hain, EXPLAIN ANALYZE se B-Tree indexes add karte hain, aur Pageable pagination use karte hain.',
      'Constructor injection dependencies ko final aur immutable rakhta hai aur JUnit/Mockito unit tests bina Spring server ke chalane deta hai.',
    ],
  },
  'proj-reachinbox': {
    conceptHinglish:
      'ReachInbox ek production-deployed distributed email scheduler hai (TypeScript, Node.js, PostgreSQL, Redis/BullMQ, React, Docker). Isme cron polling ke bajaye BullMQ Redis ZSET delays use hote hain, zero lost jobs ke liye PostgreSQL ACID Transactional Outbox hai, aur race-free rate limiting ke liye atomic Redis Lua scripts hain.',
    spokenScriptHinglish:
      'ReachInbox mein maine cron polling hatakar Redis sorted sets (BullMQ) se exact millisecond delays use kiye, PostgreSQL ACID Transactional Outbox se zero job loss guarantee kiya, aur atomic Redis Lua scripts se race-free hourly sender rate-limiting implement ki.',
    crossAnswersHinglish: [
      'Cron har minute wasteful DB polling karta hai aur sirf 1-minute accuracy deta hai. Redis ZSET exact millisecond delay par pop karta hai built-in worker locks ke saath.',
      'DB aur Redis mein alag-alag likhne par beech mein crash aane se data mismatch ho sakta hai. Single PostgreSQL ACID transaction mein email + outbox likhne se zero data loss hota hai.',
      'Alag GET aur INCR commands ke beech do workers race condition kar sakte hain. Redis Lua script single thread par atomically check-and-increment karta hai.',
    ],
  },
  'proj-book-reselling': {
    conceptHinglish:
      'Book Reselling & Exchange Platform ek full-stack MERN marketplace hai (React Vite, Tailwind, React Context, 5 Express routers, MongoDB Atlas, JWT, Cloudinary, Netlify). Isme one-click reselling auto-metadata, backend-calculated 5% platform fee, aur credit wallet ledger hai.',
    spokenScriptHinglish:
      'Ye MERN circular marketplace hai jahan React Context auth state manage karta hai aur Express ke 5 modular routers JWT middleware ke saath books, exchanges aur credit wallets handle karte hain—5% fee calculation aur Multer-Cloudinary image upload ke saath.',
    crossAnswersHinglish: [
      'Client-side price ya fee DevTools/Postman se tamper ho sakti hai, isliye pricing aur wallet math hamesha backend par hona chahiye.',
      'Multer uploads ko seedha Cloudinary CDN par pipe kiya gaya aur MongoDB mein sirf image URL store hua taaki Express server stateless rahe.',
      'Agar PostgreSQL aur Spring Boot mein rebuild karoon toh wallet debit aur exchange update ko @Transactional + SELECT FOR UPDATE row lock mein wrap karoonga.',
    ],
  },
};
