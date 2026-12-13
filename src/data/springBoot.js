export const springBootTopics = [
  {
    id: 'sb-ioc-di',
    title: 'IoC Container & Dependency Injection (Constructor vs Field)',
    tag: 'Must-Know',
    concept:
      'Normally your class creates its own dependencies using new Service(), locking you to one concrete implementation. Inversion of Control (IoC) flips this: Spring’s ApplicationContext creates, wires, and manages objects ("Beans") for you. Dependency Injection (DI) supplies those beans into your class—always prefer Constructor Injection so dependencies can be final, non-null, and trivially mockable in unit tests.',
    codeLanguage: 'java',
    code: `@Service
public class OrderService {
    private final OrderRepository orderRepo; // Immutable & guaranteed non-null

    // Constructor Injection (Spring auto-wires single constructor without @Autowired)
    public OrderService(OrderRepository orderRepo) {
        this.orderRepo = orderRepo;
    }
}`,
    spokenScript:
      'Inversion of Control means handing over object creation and lifecycle management from our code to the Spring container, known as the ApplicationContext. Dependency Injection is how IoC is implemented: instead of a class instantiating its dependencies with new, Spring injects the required beans from the outside, keeping components loosely coupled. There are three types of injection—constructor, setter, and field injection using @Autowired on fields. In production, constructor injection is the gold standard because fields can be marked final, dependencies are guaranteed to be initialized before the object is used, circular dependencies fail fast at startup, and we can pass mock objects directly in JUnit tests without spinning up the Spring context.',
    followUps: [
      {
        q: 'What is the default scope of a Spring Bean?',
        a: 'Singleton (one shared instance per Spring ApplicationContext). Note: Singleton beans should be stateless so concurrent requests don’t corrupt shared fields! Other scopes include prototype, request, and session.',
      },
      {
        q: 'How do you resolve NoUniqueBeanDefinitionException when two beans implement the same interface?',
        a: 'Either mark one implementation with @Primary as the default, or specify the exact bean name using @Qualifier("beanName") at the injection point.',
      },
    ],
  },
  {
    id: 'sb-annotations',
    title: 'Key Spring Boot Annotations & Stereotypes',
    tag: 'Must-Know',
    concept:
      '@SpringBootApplication combines @Configuration, @EnableAutoConfiguration (configures Tomcat, Jackson, DataSource automatically based on classpath dependencies), and @ComponentScan. Stereotype annotations (@Controller, @RestController, @Service, @Repository) are all specialized @Component beans that give semantic meaning and extra behavior like JPA exception translation.',
    codeLanguage: 'java',
    code: `@SpringBootApplication // = @Configuration + @EnableAutoConfiguration + @ComponentScan
public class App { ... }

// @RestController = @Controller + @ResponseBody (auto-serializes return to JSON)
// @Service        = Business logic layer marker
// @Repository     = DAO layer + translates DB exceptions to Spring DataAccessException
// @Configuration + @Bean = Register third-party classes (e.g. PasswordEncoder) as Beans`,
    spokenScript:
      'Every Spring Boot app starts with @SpringBootApplication, which is a convenience meta-annotation combining three things: @Configuration to mark it as a bean source, @EnableAutoConfiguration to automatically configure infrastructure like embedded Tomcat or Jackson JSON based on pom.xml dependencies, and @ComponentScan to discover beans in sub-packages. For layering, we use stereotype annotations: @RestController combines @Controller and @ResponseBody so return values serialize straight to JSON; @Service marks business logic beans; and @Repository marks persistence classes while also translating raw SQL exceptions into Spring’s unified DataAccessException. Whenever I need to register a third-party class I don’t own—like BCryptPasswordEncoder or RestTemplate—I define a @Bean method inside a @Configuration class.',
    followUps: [
      {
        q: 'Difference between @Component and @Bean?',
        a: '@Component is a class-level annotation discovered via classpath scanning on classes you write. @Bean is a method-level annotation inside a @Configuration class used when you need custom instantiation logic or third-party library objects.',
      },
      {
        q: 'Difference between @Controller and @RestController?',
        a: '@Controller returns view names (like Thymeleaf/JSP pages) unless @ResponseBody is added. @RestController includes @ResponseBody on every method, returning JSON/XML directly in the HTTP response body.',
      },
    ],
  },
  {
    id: 'sb-layered-arch',
    title: 'Controller – Service – Repository Architecture',
    tag: 'Must-Know',
    concept:
      'Think of a restaurant: the Controller is the waiter (validates incoming HTTP request, extracts params/body, returns status code—zero business logic). The Service is the chef (enforces business rules, orchestrates multiple repos, holds @Transactional boundaries). The Repository is the pantry manager (pure database queries via Spring Data JPA). Keeping layers strict makes testing and maintenance effortless.',
    codeLanguage: 'java',
    code: `@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService taskService;
    public TaskController(TaskService taskService) { this.taskService = taskService; }

    @PostMapping
    public ResponseEntity<TaskResponseDto> create(@Valid @RequestBody TaskRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(dto));
    }
}`,
    spokenScript:
      'I structure Spring Boot APIs into three strict layers: Controller, Service, and Repository. The Controller sits at the HTTP boundary—it maps routes with @GetMapping or @PostMapping, triggers payload validation via @Valid, delegates work to the service, and wraps responses in ResponseEntity with the appropriate HTTP status code. It contains no business logic or database calls. The Service layer holds all domain rules, coordinates calls across multiple repositories, and defines transaction boundaries using @Transactional. Finally, the Repository layer extends JpaRepository to isolate database queries from business rules. This separation keeps code clean, lets me unit-test the Service layer with mocked repositories using Mockito, and makes future database or API changes localized.',
    followUps: [
      {
        q: 'Where should @Transactional be placed—Controller, Service, or Repository?',
        a: 'Always in the Service layer! One business operation may call two or three repository methods that must all succeed or roll back together atomically.',
      },
      {
        q: 'What does ResponseEntity<T> give you over returning T directly?',
        a: 'Full control over the HTTP status code (e.g., 201 Created with Location header), custom response headers, and response body.',
      },
    ],
  },
  {
    id: 'sb-dto-pattern',
    title: 'DTOs (Data Transfer Objects) — Why Never Expose Entities',
    tag: 'Frequently Asked',
    concept:
      'An @Entity maps 1-to-1 to your database table (including sensitive columns like passwordHash, internal audit fields, or lazy collections). Returning or accepting Entities directly in Controllers risks mass-assignment attacks, leaks sensitive fields, triggers Hibernate LazyInitializationException during JSON serialization, and couples your public API contract tightly to DB schema changes.',
    codeLanguage: 'java',
    code: `// Request DTO (Java 17 Record with validation)
public record RegisterUserDto(
    @NotBlank String name,
    @Email String email,
    @Size(min = 8) String password
) {}

// Response DTO (excludes passwordHash!)
public record UserResponseDto(Long id, String name, String email) {}`,
    spokenScript:
      'In REST APIs, I never expose JPA @Entity classes directly in Controller requests or responses—I always map to DTOs, or Java records, at the boundary. Exposing entities causes three real problems: first, security—an attacker could send extra fields like role="ADMIN" in a JSON body (mass assignment), or a response might accidentally serialize a passwordHash. Second, stability—changing a database column name shouldn’t break external API consumers. Third, Hibernate issues—serializing an entity with lazy-loaded relationships outside a transaction can throw a LazyInitializationException or cause infinite JSON recursion on bidirectional links. Using separate Request and Response DTOs keeps the API contract explicit, secure, and decoupled from database tables.',
    followUps: [
      {
        q: 'How do you convert between Entities and DTOs?',
        a: 'For simple models, explicit static mapper methods or constructors keep zero magic and stay fast. For larger projects, MapStruct generates compile-time type-safe mapping code with zero reflection overhead.',
      },
    ],
  },
  {
    id: 'sb-jpa-hibernate',
    title: 'Spring Data JPA, Hibernate & the N+1 Query Problem',
    tag: 'Tricky',
    concept:
      'JPA is the specification (annotations like @Entity, @OneToMany), and Hibernate is the default ORM implementation that turns Java objects into SQL. Spring Data JPA sits on top, generating queries from method names like findByEmailAndActiveTrue(). Watch out for the N+1 problem: fetching 100 Orders (1 query) and then accessing order.getCustomer() inside a loop fires 100 extra queries! Fix it with JOIN FETCH or @EntityGraph.',
    codeLanguage: 'java',
    code: `public interface OrderRepository extends JpaRepository<Order, Long> {
    // Derived query
    Optional<Order> findByOrderNumber(String orderNumber);

    // Solves N+1 problem: fetches Orders + Customers in a single SQL JOIN
    @Query("SELECT o FROM Order o JOIN FETCH o.customer WHERE o.status = :status")
    List<Order> findWithCustomerByStatus(@Param("status") String status);
}`,
    spokenScript:
      'JPA is Java’s standard ORM specification, Hibernate is its default implementation, and Spring Data JPA sits on top to eliminate boilerplate DAO code by generating SQL from interfaces like JpaRepository. For associations, @ManyToOne and @OneToOne default to EAGER fetching, while @OneToMany defaults to LAZY. The classic performance trap here is the N+1 query problem: if I fetch 50 orders in one query and loop over them to read a lazy customer field, Hibernate fires 50 extra SELECT queries. To fix N+1, I either write a JPQL query using JOIN FETCH or use @EntityGraph so everything loads cleanly in a single SQL join.',
    followUps: [
      {
        q: 'What is the difference between CrudRepository, PagingAndSortingRepository, and JpaRepository?',
        a: 'CrudRepository provides basic CRUD. PagingAndSortingRepository adds Pageable/Sort pagination. JpaRepository extends both and adds JPA-specific features like flush(), saveAllAndFlush(), and batch deletes.',
      },
      {
        q: 'What is Dirty Checking in Hibernate?',
        a: 'Inside a @Transactional method, Hibernate tracks changes made to managed entities in the Persistence Context and automatically issues UPDATE SQL statements on transaction commit without needing an explicit save() call.',
      },
    ],
  },
  {
    id: 'sb-validation',
    title: 'Request Validation with Bean Validation (@Valid)',
    tag: 'Frequently Asked',
    concept:
      'Never trust client input. Adding @Valid on a Controller’s @RequestBody or @ModelAttribute triggers Jakarta Bean Validation annotations (@NotBlank, @Email, @Min, @Pattern) before your method even runs. If validation fails, Spring throws MethodArgumentNotValidException, which you format into clean field-level error JSON.',
    codeLanguage: 'java',
    code: `@PostMapping("/register")
public ResponseEntity<UserResponseDto> register(@Valid @RequestBody RegisterUserDto dto) {
    return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(dto));
}

// Common annotations:
// @NotNull  -> not null (allows "" or "   ")
// @NotEmpty -> not null and length > 0 (allows "   ")
// @NotBlank -> not null and trimmed length > 0 (best for Strings!)`,
    spokenScript:
      'I handle input validation declaratively at the API boundary using Jakarta Bean Validation. On my Request DTOs, I annotate fields with constraints like @NotBlank for required strings, @Email, @Size, or @Positive for prices. Then in the Controller, adding @Valid before @RequestBody instructs Spring to run validation before the controller method body executes. If any field fails, Spring short-circuits the request and raises MethodArgumentNotValidException, which my global exception handler catches and converts into a structured 400 Bad Request JSON listing the invalid fields. That way, the Service layer always receives sanitized, valid DTOs.',
    followUps: [
      {
        q: 'What is the difference between @NotNull, @NotEmpty, and @NotBlank?',
        a: '@NotNull rejects only null. @NotEmpty rejects null and empty ("", empty list). @NotBlank is for Strings and rejects null, "", and whitespace-only strings like "   ".',
      },
    ],
  },
  {
    id: 'sb-global-exception',
    title: 'Global Exception Handling (@RestControllerAdvice)',
    tag: 'Must-Know',
    concept:
      'Writing try-catch blocks inside every controller method causes massive code duplication and inconsistent error payloads. @RestControllerAdvice acts as a centralized interceptor across all controllers: any thrown exception matching an @ExceptionHandler method is caught and transformed into a uniform API error response (timestamp, status, message, path).',
    codeLanguage: 'java',
    code: `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ApiError(404, ex.getMessage(), Instant.now()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
          .forEach(err -> errors.put(err.getField(), err.getDefaultMessage()));
        return ResponseEntity.badRequest().body(errors);
    }
}`,
    spokenScript:
      'Instead of scattering try-catch blocks across every Controller, I centralize error handling using @RestControllerAdvice, which combines @ControllerAdvice and @ResponseBody. Inside it, I define @ExceptionHandler methods mapped to specific exceptions—like returning a 404 Not Found for my custom ResourceNotFoundException, 400 Bad Request with field-by-field messages for MethodArgumentNotValidException, and a safe generic 500 response for unexpected errors so stack traces never leak to clients. Every endpoint then returns one predictable JSON error format.',
    followUps: [
      {
        q: 'What is the difference between @ControllerAdvice and @RestControllerAdvice?',
        a: '@RestControllerAdvice includes @ResponseBody, automatically serializing returned error objects into JSON/XML, whereas @ControllerAdvice returns view names unless annotated with @ResponseBody.',
      },
    ],
  },
  {
    id: 'sb-security-jwt',
    title: 'Spring Security & Stateless JWT Authentication Flow',
    tag: 'Must-Know',
    concept:
      'Traditional session auth stores session IDs in server memory, which makes horizontal scaling harder. With JWT (JSON Web Token), the server signs a compact token containing user identity + roles + expiry (Header.Payload.Signature) upon login. On every future request, a custom OncePerRequestFilter extracts Authorization: Bearer <token>, verifies the signature, and sets SecurityContextHolder—completely stateless.',
    codeLanguage: 'java',
    code: `// Stateless SecurityFilterChain (Spring Security 6)
@Bean
SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable()) // Safe to disable for stateless Bearer JWT APIs
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .anyRequest().authenticated())
        .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
        .build();
}`,
    spokenScript:
      'In Spring Security, I implement stateless REST authentication using JWTs. First, during login, AuthenticationManager verifies the user’s email and BCrypt-hashed password via UserDetailsService; on success, the server generates a signed JWT containing the username, roles, and expiration timestamp. For every subsequent request, the client sends this token in the Authorization Bearer header. I register a custom JwtAuthenticationFilter extending OncePerRequestFilter before UsernamePasswordAuthenticationFilter. It parses and verifies the JWT signature, loads the user’s authorities, and populates the SecurityContextHolder for that request alone. Because session creation policy is set to STATELESS, the server stores no session state in memory, making horizontal scaling straightforward.',
    followUps: [
      {
        q: 'Why is a JWT signed, not encrypted—and what should NEVER go inside a JWT payload?',
        a: 'JWT payloads are only Base64Url-encoded, so anyone can decode and read them! Signing only proves the token wasn’t tampered with. Never put passwords, secrets, or sensitive PII inside a JWT.',
      },
      {
        q: 'How do you handle JWT logout or revocation if JWTs are stateless?',
        a: 'Keep access token TTL short (e.g., 15 minutes) paired with refresh tokens stored in Redis/DB, or maintain a Redis token blacklist/denylist checked during filter validation for logged-out tokens.',
      },
    ],
  },
  {
    id: 'sb-http-rest',
    title: 'HTTP Methods, Idempotency & Status Codes',
    tag: 'Must-Know',
    concept:
      'Idempotency means calling the exact same request 1 time or 10 times leaves the server in the same final state. GET, PUT, and DELETE are idempotent; POST is NOT idempotent (calling POST /orders twice creates two orders). Always pick accurate status codes: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized (not logged in), 403 Forbidden (logged in, lacks permission), 404 Not Found, 409 Conflict.',
    codeLanguage: 'http',
    code: `GET    /api/users/42      -> 200 OK (Safe & Idempotent)
POST   /api/users         -> 201 Created (Not Idempotent) | 409 Conflict (Duplicate email)
PUT    /api/users/42      -> 200 OK (Idempotent full replacement)
PATCH  /api/users/42      -> 200 OK (Partial update)
DELETE /api/users/42      -> 204 No Content (Idempotent)

401 Unauthorized = Missing/invalid token ("Who are you?")
403 Forbidden    = Valid token, insufficient role ("I know you, but no access")`,
    spokenScript:
      'RESTful APIs rely on standard HTTP verbs and status codes to communicate clearly. GET retrieves data safely without side effects. POST creates a new resource and is not idempotent, because repeating it creates duplicates. PUT replaces an entire resource and is idempotent—calling it five times yields the same state—while PATCH applies partial updates. DELETE removes a resource. For status codes, I return 200 OK for successful reads or updates, 201 Created when creating resources, and 204 No Content on deletes. On the error side, 400 signals validation issues, 401 means unauthenticated, 403 means authenticated but lacking permission, 404 means missing resource, 409 signals conflicts like duplicate emails, and 500 indicates unexpected server errors.',
    followUps: [
      {
        q: 'What is the exact difference between 401 Unauthorized and 403 Forbidden?',
        a: '401 means authentication failed or is missing (invalid/expired JWT). 403 means the server knows who you are, but your role (e.g., USER trying to hit an ADMIN endpoint) lacks authorization.',
      },
      {
        q: 'Difference between PUT and PATCH?',
        a: 'PUT replaces the entire resource representation (missing fields become null/default), whereas PATCH updates only the specific fields provided in the request payload.',
      },
    ],
  },
];
