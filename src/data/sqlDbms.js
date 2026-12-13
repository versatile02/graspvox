export const sqlDbmsTopics = [
  {
    id: 'sql-joins',
    title: 'SQL Joins (INNER, LEFT, RIGHT, FULL, SELF)',
    tag: 'Must-Know',
    concept:
      'Joins combine rows from two tables using a shared key (usually Foreign Key -> Primary Key). INNER JOIN returns only matching pairs. LEFT JOIN keeps ALL rows from the left table and fills unmatched right columns with NULL (great for finding "users who never placed an order"). SELF JOIN joins a table to itself (e.g., Employee -> Manager ID).',
    codeLanguage: 'sql',
    code: `-- Find all users and their order count (including users with 0 orders)
SELECT u.id, u.name, COUNT(o.id) AS total_orders
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name;

-- Find users who have NEVER placed an order (anti-join pattern)
SELECT u.id, u.name
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.id IS NULL;`,
    spokenScript:
      'SQL Joins combine rows across normalized tables based on a related column, typically a foreign key. INNER JOIN returns only rows that match in both tables. LEFT JOIN returns every row from the left table along with matching rows from the right table, inserting NULLs when no match exists—this is super useful for finding missing relationships, such as customers with zero orders by filtering WHERE right.id IS NULL. RIGHT JOIN mirrors LEFT JOIN, FULL OUTER JOIN keeps unmatched rows from both sides, and SELF JOIN joins a table to itself, like matching employees to their managers in the same table.',
    followUps: [
      {
        q: 'In a LEFT JOIN, what is the difference between putting a filter in ON vs WHERE?',
        a: 'Putting a condition on the right table in the WHERE clause (e.g., WHERE o.status = \'PAID\') turns the LEFT JOIN into an INNER JOIN because NULL rows get filtered out! Put right-table conditions inside the ON clause to preserve unmatched left rows.',
      },
      {
        q: 'What is a CROSS JOIN?',
        a: 'A Cartesian product pairing every row of table A with every row of table B (M x N rows). Rarely needed except for generating combinations like size x color matrices.',
      },
    ],
  },
  {
    id: 'sql-groupby-having',
    title: 'WHERE vs GROUP BY vs HAVING & SQL Execution Order',
    tag: 'Must-Know',
    concept:
      'SQL does NOT execute top-to-bottom as you write it! First FROM/JOIN gathers rows, then WHERE filters individual rows BEFORE grouping, then GROUP BY collapses rows into buckets, then HAVING filters those aggregated groups, and finally SELECT, DISTINCT, ORDER BY, and LIMIT run. Never use aggregate functions like SUM() inside WHERE—use HAVING.',
    codeLanguage: 'sql',
    code: `-- Execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT
SELECT department, COUNT(*) AS emp_count, AVG(salary) AS avg_sal
FROM employees
WHERE active = TRUE               -- Filters raw rows BEFORE grouping
GROUP BY department
HAVING COUNT(*) >= 5              -- Filters aggregated groups AFTER grouping
ORDER BY avg_sal DESC
LIMIT 3;`,
    spokenScript:
      'The key difference between WHERE and HAVING comes down to SQL’s actual execution order. Even though we write SELECT first, the database engine executes FROM and JOINs first, then WHERE to filter individual rows before any grouping happens, then GROUP BY to aggregate rows into buckets, and then HAVING to filter those grouped buckets based on aggregate values like COUNT or SUM. Finally, SELECT, ORDER BY, and LIMIT run. That’s why you cannot use an aggregate like AVG(salary) inside a WHERE clause—the groups don’t exist yet—and why filtering raw rows early in WHERE is much faster than filtering them in HAVING.',
    followUps: [
      {
        q: 'How do you find the 2nd highest salary in SQL?',
        a: 'Two classic ways: using DENSE_RANK() OVER (ORDER BY salary DESC) in a CTE and filtering rnk = 2 (handles ties cleanly!), or SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees).',
      },
    ],
  },
  {
    id: 'sql-cte-window',
    title: 'Subqueries, CTEs (WITH) & Window Functions',
    tag: 'Frequently Asked',
    concept:
      'A CTE (WITH clause) gives a temporary named result set that makes complex nested queries readable step-by-step. Window functions (OVER) calculate rankings or running totals across related rows WITHOUT collapsing them into a single row like GROUP BY does. Know the trio: ROW_NUMBER (1,2,3,4), RANK (1,2,2,4 — skips), DENSE_RANK (1,2,2,3 — no gaps).',
    codeLanguage: 'sql',
    code: `-- Top 2 highest-paid employees per department (handles ties cleanly)
WITH ranked_emp AS (
    SELECT name, department, salary,
           DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
    FROM employees
)
SELECT name, department, salary
FROM ranked_emp
WHERE rnk <= 2;`,
    spokenScript:
      'While subqueries nest queries inside parentheses, CTEs using the WITH keyword break complex logic into clean, readable steps. Window functions take analytics further by letting us compute aggregates or rankings across a partition of rows while still keeping every individual row intact, unlike GROUP BY which collapses rows. For ranking, ROW_NUMBER assigns unique sequential numbers even on ties; RANK assigns ties the same rank and skips the next number; and DENSE_RANK assigns ties the same rank without leaving gaps, making DENSE_RANK inside a CTE my go-to pattern for "top N per category" questions.',
    followUps: [
      {
        q: 'Difference between a Correlated Subquery and a Non-Correlated Subquery?',
        a: 'A non-correlated subquery runs once independently and passes its result to the outer query. A correlated subquery references columns from the outer query, so it re-executes per outer row—often slower than rewriting as a JOIN or CTE.',
      },
    ],
  },
  {
    id: 'sql-indexing',
    title: 'Database Indexing (B-Tree Internals & Trade-offs)',
    tag: 'Must-Know',
    concept:
      'An index is like the index at the back of a textbook: instead of scanning every page (Full Table Scan, O(N)), PostgreSQL walks a balanced B-Tree in O(log N) to jump straight to matching disk rows. Composite indexes follow the Leftmost Prefix Rule: an index on (user_id, created_at) speeds up queries on (user_id) and (user_id, created_at), but NOT queries on (created_at) alone.',
    codeLanguage: 'sql',
    code: `-- Composite index supporting WHERE user_id = ? ORDER BY created_at DESC
CREATE INDEX idx_emails_user_created ON emails (user_id, created_at DESC);

-- Inspect query plan in PostgreSQL to verify Index Scan vs Seq Scan
EXPLAIN ANALYZE
SELECT * FROM emails WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;`,
    spokenScript:
      'In PostgreSQL and MySQL, a standard index uses a balanced B-Tree data structure sorted by the indexed column, storing pointers to the actual table rows on disk. Without an index, a WHERE query performs a Sequential Scan in O(N); with an index, lookup drops to O(log N). However, indexes aren’t free: every INSERT, UPDATE, or DELETE has to update the B-Tree as well, which slows down write-heavy tables and consumes extra disk and RAM. For multi-column composite indexes, the Leftmost Prefix Rule applies—an index on (user_id, created_at) accelerates lookups on user_id alone or both columns together, but not on created_at alone. I verify index usage with EXPLAIN ANALYZE.',
    followUps: [
      {
        q: 'When would you NOT put an index on a column?',
        a: 'On very small tables, low-cardinality columns (like boolean is_active where 50% of rows match—a sequential scan is faster), or write-heavy log/audit tables rarely queried by that column.',
      },
      {
        q: 'Difference between Clustered and Non-Clustered Index?',
        a: 'A Clustered Index dictates the physical storage order of table rows on disk (so a table can have only one, e.g., InnoDB Primary Key). A Non-Clustered Index stores a separate B-Tree holding key values and pointers back to the actual rows.',
      },
    ],
  },
  {
    id: 'sql-normalization',
    title: 'Normalization (1NF, 2NF, 3NF, BCNF) & Denormalization',
    tag: 'Frequently Asked',
    concept:
      'Normalization removes duplicate data and prevents insert/update/delete anomalies. 1NF: atomic values, no repeating arrays/lists in one cell. 2NF: in 1NF + no partial dependency on part of a composite primary key. 3NF: in 2NF + no transitive dependency (non-key column depending on another non-key column, like zip -> city). Denormalization intentionally re-adds controlled redundancy for faster read-heavy analytics.',
    codeLanguage: 'text',
    code: `Unnormalized:  Order(order_id, items="Pen,Book", cust_id, cust_name)
1NF (Atomic):  OrderItem(order_id, item_name, cust_id, cust_name)
2NF (No Partial Dep on composite key (order_id, item_name)):
               Order(order_id, cust_id, cust_name) + OrderItem(order_id, item_name)
3NF (No Transitive Dep: order_id -> cust_id -> cust_name):
               Customer(cust_id, cust_name)
               Order(order_id, cust_id)
               OrderItem(order_id, item_name)`,
    spokenScript:
      'Normalization organizes relational tables to eliminate redundant data and prevent update, insert, and delete anomalies. In 1NF, every column holds atomic values with no comma-separated lists. In 2NF, every non-key attribute must depend on the entire primary key, eliminating partial dependencies on composite keys. In 3NF, there are no transitive dependencies—meaning non-key columns cannot depend on other non-key columns, such as storing customer_name inside an orders table instead of referencing customer_id. While 3NF is my default for transactional OLTP systems, we sometimes intentionally denormalize—like caching an order_total or read view—when read performance outweighs the cost of updating duplicate fields.',
    followUps: [
      {
        q: 'What is BCNF and how does it differ from 3NF?',
        a: 'Boyce-Codd Normal Form is a slightly stricter 3NF: for every functional dependency X -> Y, X MUST be a superkey (eliminating rare anomalies when a table has multiple overlapping candidate keys).',
      },
    ],
  },
  {
    id: 'sql-acid',
    title: 'ACID Properties with Real-World Scenarios',
    tag: 'Must-Know',
    concept:
      'ACID guarantees database reliability under crashes and concurrency. Atomicity ("all or nothing": debiting A and crediting B both succeed or both roll back). Consistency (constraints like balance >= 0 and foreign keys stay valid before and after). Isolation (concurrent transfers don’t see half-finished states). Durability (once committed, WAL logs ensure data survives a power crash).',
    codeLanguage: 'sql',
    code: `BEGIN;
  UPDATE accounts SET balance = balance - 500 WHERE id = 1 AND balance >= 500;
  UPDATE accounts SET balance = balance + 500 WHERE id = 2;
  INSERT INTO transactions (from_id, to_id, amount) VALUES (1, 2, 500);
COMMIT;
-- If any statement fails or crashes before COMMIT, ROLLBACK undoes all 3 changes.`,
    spokenScript:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability, which ensure transactional reliability. Atomicity means "all or nothing"—if transferring ₹500 debits Account A and fails before crediting Account B, the whole transaction rolls back. Consistency guarantees the database moves from one valid state to another, respecting all constraints, foreign keys, and invariants. Isolation ensures concurrent transactions don’t interfere with each other or read uncommitted intermediate states. Durability guarantees that once a transaction commits, it is permanently persisted—typically via a Write-Ahead Log—even if the server crashes a millisecond later. In my ReachInbox project, I relied on PostgreSQL ACID transactions to atomically write email records and outbox events together.',
    followUps: [
      {
        q: 'How does PostgreSQL actually achieve Atomicity and Durability under crashes?',
        a: 'Using WAL (Write-Ahead Logging). Changes are appended sequentially to the WAL on disk before modifying data pages, allowing recovery/redo of committed transactions and rollback/undo of incomplete ones on restart.',
      },
    ],
  },
  {
    id: 'sql-transactions-isolation',
    title: 'Transactions, Isolation Levels & Row Locking',
    tag: 'Tricky',
    concept:
      'Higher isolation prevents concurrency anomalies at the cost of lower throughput/more locks. Dirty Read: reading uncommitted data that might roll back. Non-Repeatable Read: re-reading a row sees another commit’s update. Phantom Read: re-running a range query sees newly inserted rows. PostgreSQL defaults to READ COMMITTED; use SERIALIZABLE or pessimistic row locks (SELECT ... FOR UPDATE) for inventory/wallet updates.',
    codeLanguage: 'sql',
    code: `-- Prevent race conditions on wallet deduction using row-level lock
BEGIN;
SELECT balance FROM wallets WHERE user_id = 10 FOR UPDATE;
-- Row is locked until COMMIT/ROLLBACK; safe to check balance & update
UPDATE wallets SET balance = balance - 100 WHERE user_id = 10;
COMMIT;`,
    spokenScript:
      'Databases trade off concurrency against consistency through four SQL isolation levels. Read Uncommitted allows dirty reads and isn’t even enabled in PostgreSQL. Read Committed—the default in PostgreSQL and Oracle—prevents dirty reads by only reading committed data, though non-repeatable reads can occur if another transaction commits between two reads. Repeatable Read guarantees consistent snapshots within a transaction, preventing non-repeatable reads. Serializable is the strictest level, preventing phantom reads as if transactions ran sequentially. For critical sections like deducting a user’s credit wallet or claiming a job, I use explicit row-level locking via SELECT FOR UPDATE inside a transaction so concurrent requests wait cleanly.',
    followUps: [
      {
        q: 'Difference between Optimistic Locking and Pessimistic Locking?',
        a: 'Pessimistic locking (SELECT FOR UPDATE) locks the row upfront assuming conflicts are frequent. Optimistic locking adds a @Version column and checks WHERE id=? AND version=? on update—best when conflicts are rare and you want zero lock contention.',
      },
    ],
  },
  {
    id: 'sql-vs-nosql',
    title: 'SQL vs NoSQL (PostgreSQL vs MongoDB)',
    tag: 'Frequently Asked',
    concept:
      'SQL (PostgreSQL, MySQL) stores structured relational tables with strict schemas, complex multi-table JOINs, and strong ACID guarantees—scaling vertically easily (and via read replicas/sharding). NoSQL (MongoDB document store, Redis key-value) stores flexible JSON/BSON documents without rigid schemas, making horizontal sharding and rapid schema evolution easy. Having used BOTH PostgreSQL and MongoDB in your projects gives you a major edge here!',
    codeLanguage: 'text',
    code: `Choose SQL (PostgreSQL) when:
  • Strict relationships & integrity matter (Fintech, Orders, Auth, Outbox/Jobs)
  • You need complex JOINs, aggregations, and multi-row ACID transactions

Choose NoSQL (MongoDB / Redis) when:
  • Data is polymorphic/evolving JSON (Catalogs, Logs, User Profiles, CMS)
  • You need ultra-fast key-value caching/queues (Redis) or massive horizontal write scale`,
    spokenScript:
      'SQL databases like PostgreSQL store structured data in normalized tables with predefined schemas, strong foreign-key integrity, powerful JOINs, and mature ACID transactions. NoSQL databases—like MongoDB for flexible JSON documents or Redis for in-memory key-value structures—drop rigid schemas to scale horizontally across distributed nodes easily. In fact, I’ve used both intentionally in my own projects: in Book Reselling App, MongoDB worked nicely for flexible book listings and nested metadata; whereas in ReachInbox, I chose PostgreSQL specifically because I needed strict ACID transactions and relational constraints between users, senders, emails, and outbox events, paired with Redis solely for fast queue scheduling and atomic rate-limiting.',
    followUps: [
      {
        q: 'Can you store flexible JSON inside PostgreSQL today?',
        a: 'Yes! PostgreSQL’s JSONB column type lets you store, query, and even GIN-index semi-structured JSON right alongside strict relational tables—often giving the best of both worlds.',
      },
    ],
  },
];
