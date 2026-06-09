-- Complete Java Programming Quiz Database - Full Document Conversion
-- Categories creation
INSERT INTO categories (name, display_name, icon, color) VALUES 
('java-basics', 'Java Basics', '☕', 'bg-orange-500'),
('oop', 'Object-Oriented Programming', '🏗️', 'bg-blue-500'),
('java-strings', 'Java Strings', '🔤', 'bg-cyan-500'),
('memory-management', 'Memory Management & JVM', '🧠', 'bg-purple-500'),
('exceptions', 'Exception Handling', '⚠️', 'bg-red-500'),
('collections', 'Collections Framework', '📚', 'bg-green-500'),
('multithreading', 'Multithreading', '🔄', 'bg-yellow-500'),
('java-versioning', 'Java Versions & Features', '🆕', 'bg-indigo-500'),
('security', 'Security & OWASP', '🛡️', 'bg-red-600'),
('web-principles', 'Web & REST Principles', '🌐', 'bg-cyan-600'),
('design-patterns', 'Design Patterns & SOLID', '🎨', 'bg-pink-500'),
('spring-framework', 'Spring Framework', '🌱', 'bg-emerald-500'),
('testing', 'Testing & Quality', '🧪', 'bg-lime-500'),
('deployment', 'CI/CD & Docker', '🚀', 'bg-sky-500'),
('git', 'Git & Version Control', '📝', 'bg-gray-600'),
('databases', 'Database & JPA/Hibernate', '🗃️', 'bg-teal-500'),
('sql', 'SQL Fundamentals', '💾', 'bg-slate-500')   
ON CONFLICT (name) DO NOTHING;


-- JAVA BASICS QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'Why is Java considered platform independent?', 
'Java is platform independent because Java code is compiled to bytecode, which runs on the Java Virtual Machine (JVM). The JVM is platform-specific, but bytecode is universal across all JVMs.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Why is Java considered platform independent?'), 'Java compiles to bytecode that runs on any JVM', true, 1),
((SELECT id FROM questions WHERE question_text = 'Why is Java considered platform independent?'), 'Java code runs directly on any operating system', false, 2),
((SELECT id FROM questions WHERE question_text = 'Why is Java considered platform independent?'), 'Java automatically adapts to different hardware', false, 3),
((SELECT id FROM questions WHERE question_text = 'Why is Java considered platform independent?'), 'Java uses universal machine code', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'Which methods does the Object class provide in Java?', 
'The Object class is the parent of all objects in Java and provides fundamental methods like clone(), equals(), finalize(), getClass(), hashCode(), toString(), and threading methods (notify, notifyAll, wait).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Which methods does the Object class provide in Java?'), 'clone, equals, hashCode, toString, notify, wait', true, 1),
((SELECT id FROM questions WHERE question_text = 'Which methods does the Object class provide in Java?'), 'get, set, add, remove, size', false, 2),
((SELECT id FROM questions WHERE question_text = 'Which methods does the Object class provide in Java?'), 'start, stop, run, sleep', false, 3),
((SELECT id FROM questions WHERE question_text = 'Which methods does the Object class provide in Java?'), 'read, write, open, close', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'Does Java use pass-by-value or pass-by-reference?', 
'Java always uses pass-by-value. When passing objects, Java passes the value of the reference (not the reference itself), so you can modify the object but cannot reassign the reference.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Does Java use pass-by-value or pass-by-reference?'), 'Always pass-by-value', true, 1),
((SELECT id FROM questions WHERE question_text = 'Does Java use pass-by-value or pass-by-reference?'), 'Always pass-by-reference', false, 2),
((SELECT id FROM questions WHERE question_text = 'Does Java use pass-by-value or pass-by-reference?'), 'Pass-by-value for primitives, pass-by-reference for objects', false, 3),
((SELECT id FROM questions WHERE question_text = 'Does Java use pass-by-value or pass-by-reference?'), 'Depends on the method signature', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'Why is Java not considered 100% object-oriented?', 
'Java is not 100% object-oriented because it supports primitive data types (int, char, boolean, etc.) which are not objects. In a purely OOP language, everything should be an object.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Why is Java not considered 100% object-oriented?'), 'Because of primitive data types', true, 1),
((SELECT id FROM questions WHERE question_text = 'Why is Java not considered 100% object-oriented?'), 'Because it supports procedural programming', false, 2),
((SELECT id FROM questions WHERE question_text = 'Why is Java not considered 100% object-oriented?'), 'Because it has static methods', false, 3),
((SELECT id FROM questions WHERE question_text = 'Why is Java not considered 100% object-oriented?'), 'Because it supports multiple inheritance', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'What does the final keyword do when applied to different elements?', 
'The final keyword prevents modification after creation: final variables cannot be reassigned, final methods cannot be overridden, final classes cannot be extended, and final parameters cannot be modified in method body.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What does the final keyword do when applied to different elements?'), 'Prevents modification: variables, methods, classes, parameters', true, 1),
((SELECT id FROM questions WHERE question_text = 'What does the final keyword do when applied to different elements?'), 'Makes everything public and accessible', false, 2),
((SELECT id FROM questions WHERE question_text = 'What does the final keyword do when applied to different elements?'), 'Optimizes performance and memory usage', false, 3),
((SELECT id FROM questions WHERE question_text = 'What does the final keyword do when applied to different elements?'), 'Enables multiple inheritance capabilities', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'What is a static block and when is it executed?', 
'A static block is used to initialize static variables and is executed when the class is loaded into memory, before the constructor. It has no access modifiers and cannot access instance variables.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a static block and when is it executed?'), 'Initializes static variables, executed when class is loaded', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a static block and when is it executed?'), 'Initializes instance variables, executed after constructor', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a static block and when is it executed?'), 'Handles exceptions, executed during runtime errors', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a static block and when is it executed?'), 'Creates objects, executed when new keyword is used', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'How can you make a class immutable in Java?', 
'To make a class immutable: declare class as final, make all fields private and final, provide no setter methods, create defensive copies for mutable fields in getters, and ensure all mutable fields are final.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'How can you make a class immutable in Java?'), 'Final class, private final fields, no setters, defensive copies', true, 1),
((SELECT id FROM questions WHERE question_text = 'How can you make a class immutable in Java?'), 'Use synchronized keyword on all methods', false, 2),
((SELECT id FROM questions WHERE question_text = 'How can you make a class immutable in Java?'), 'Make all methods static and final', false, 3),
((SELECT id FROM questions WHERE question_text = 'How can you make a class immutable in Java?'), 'Implement Serializable interface only', false, 4);

-- STRINGS QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-strings'), 
'What is the difference between == and equals() for strings?', 
'The == operator compares references (whether two string objects point to the same memory location), while equals() compares the actual content/values of the strings.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between == and equals() for strings?'), '== compares references, equals() compares content', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between == and equals() for strings?'), '== compares content, equals() compares references', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between == and equals() for strings?'), 'Both compare content but with different syntax', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between == and equals() for strings?'), 'equals() is faster than ==', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-strings'), 
'Why would you use char[] for passwords instead of String?', 
'char[] is preferred for passwords because Strings are collected only by GC and cannot be explicitly removed, char[] does not have toString() preventing unexpected exposure, and you can overwrite char[] to minimize exposure window.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Why would you use char[] for passwords instead of String?'), 'Better security: can be overwritten, no GC dependency', true, 1),
((SELECT id FROM questions WHERE question_text = 'Why would you use char[] for passwords instead of String?'), 'char[] is faster than String for text processing', false, 2),
((SELECT id FROM questions WHERE question_text = 'Why would you use char[] for passwords instead of String?'), 'char[] uses less memory than String', false, 3),
((SELECT id FROM questions WHERE question_text = 'Why would you use char[] for passwords instead of String?'), 'char[] supports encryption automatically', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-strings'), 
'What is the Java String pool?', 
'The Java String pool (String constant pool) is a special area in the Heap that stores string objects to reuse string literals, avoiding unnecessary code duplication and optimizing memory usage.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the Java String pool?'), 'Special heap area for reusing string literals', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the Java String pool?'), 'Database connection pool for strings', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the Java String pool?'), 'Thread pool for string operations', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the Java String pool?'), 'Cache for string method results', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-strings'), 
'Why are Strings immutable in Java?', 
'Strings are immutable for security reasons (shared references cannot be changed), thread safety, and to enable string pooling. Immutability prevents security vulnerabilities and race conditions.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'Why are Strings immutable in Java?'), 'Security, thread safety, and string pooling', true, 1),
((SELECT id FROM questions WHERE question_text = 'Why are Strings immutable in Java?'), 'To save memory space only', false, 2),
((SELECT id FROM questions WHERE question_text = 'Why are Strings immutable in Java?'), 'To make them faster to process', false, 3),
((SELECT id FROM questions WHERE question_text = 'Why are Strings immutable in Java?'), 'Because they extend Object class', false, 4);

-- MEMORY MANAGEMENT QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'memory-management'), 
'What is a JIT compiler and how does it work?', 
'JIT (Just-In-Time) compiler is part of JVM that improves performance by identifying frequently called bytecode portions, translating them to native code, caching results, and performing dynamic optimizations like method elimination and inlining.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a JIT compiler and how does it work?'), 'Translates frequently used bytecode to optimized native code', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a JIT compiler and how does it work?'), 'Compiles Java source code to bytecode', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a JIT compiler and how does it work?'), 'Manages garbage collection processes', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a JIT compiler and how does it work?'), 'Handles thread synchronization', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'memory-management'), 
'What is the structure of Java Heap memory?', 
'Java Heap consists of Young Generation (newly created objects), Old Generation (objects that survived GC), and Permanent Generation/Metaspace (class metadata). Objects move from Young to Old as they survive garbage collection cycles.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the structure of Java Heap memory?'), 'Young Generation, Old Generation, Permanent/Metaspace', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the structure of Java Heap memory?'), 'Stack, Heap, Method Area only', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the structure of Java Heap memory?'), 'Primary, Secondary, Cache memory', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the structure of Java Heap memory?'), 'Local, Global, Static memory areas', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'memory-management'), 
'What is the main difference between Heap and Stack memory?', 
'Heap stores objects and arrays dynamically allocated at runtime and is shared among threads. Stack stores method calls, local variables, and references, with each thread having its own stack memory.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the main difference between Heap and Stack memory?'), 'Heap stores objects globally, Stack stores method calls per thread', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between Heap and Stack memory?'), 'Heap is faster than Stack memory', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between Heap and Stack memory?'), 'Stack stores objects, Heap stores primitives', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between Heap and Stack memory?'), 'Both store the same type of data', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'memory-management'), 
'What is the difference between shallow copy and deep copy?', 
'Shallow copy copies only the main object but shares sub-objects (references), so changes in sub-objects affect both copies. Deep copy creates completely independent copies of the object and all its sub-objects.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between shallow copy and deep copy?'), 'Shallow copy shares sub-objects, deep copy creates independent copies', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between shallow copy and deep copy?'), 'Deep copy is faster than shallow copy', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between shallow copy and deep copy?'), 'Shallow copy copies everything, deep copy copies references', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between shallow copy and deep copy?'), 'Both create identical copies with same performance', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'memory-management'), 
'What is the difference between serial and throughput garbage collectors?', 
'Serial GC uses single-threaded "stop-the-world" algorithm for small applications with low heap sizes. Throughput GC uses multi-threaded "stop-the-world" algorithm for medium to large-scale applications with better performance.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between serial and throughput garbage collectors?'), 'Serial uses single thread, Throughput uses multiple threads', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between serial and throughput garbage collectors?'), 'Serial is faster than Throughput GC', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between serial and throughput garbage collectors?'), 'Throughput GC never pauses application threads', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between serial and throughput garbage collectors?'), 'Both use identical algorithms with different names', false, 4);

-- EXCEPTION HANDLING QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'exceptions'), 
'When is the finally block NOT executed?', 
'The finally block is not executed when System.exit() is called, when there is an infinite loop in try/catch blocks, or when the thread is interrupted abnormally. Normal returns or exceptions still execute finally.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'When is the finally block NOT executed?'), 'When System.exit() is called or infinite loop occurs', true, 1),
((SELECT id FROM questions WHERE question_text = 'When is the finally block NOT executed?'), 'When return statement is used in try block', false, 2),
((SELECT id FROM questions WHERE question_text = 'When is the finally block NOT executed?'), 'When an exception is thrown', false, 3),
((SELECT id FROM questions WHERE question_text = 'When is the finally block NOT executed?'), 'Finally block is always executed', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'exceptions'), 
'What is the difference between checked and unchecked exceptions?', 
'Checked exceptions must be handled at compile time (like IOException, FileNotFoundException). Unchecked exceptions are runtime exceptions that can be avoided through proper coding (like NullPointerException, IllegalArgumentException).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between checked and unchecked exceptions?'), 'Checked exceptions must be handled at compile time, unchecked at runtime', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between checked and unchecked exceptions?'), 'Checked exceptions are more serious than unchecked', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between checked and unchecked exceptions?'), 'Unchecked exceptions must be caught, checked are optional', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between checked and unchecked exceptions?'), 'Both must be handled identically', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'exceptions'), 
'How can you achieve OutOfMemoryError in Java?', 
'OutOfMemoryError occurs when the Heap has more objects allocated than it can store. This can happen with infinite loops creating objects, infinite recursive calls, or memory leaks where objects are not properly released.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'How can you achieve OutOfMemoryError in Java?'), 'Infinite object creation or recursive loops', true, 1),
((SELECT id FROM questions WHERE question_text = 'How can you achieve OutOfMemoryError in Java?'), 'Using too many import statements', false, 2),
((SELECT id FROM questions WHERE question_text = 'How can you achieve OutOfMemoryError in Java?'), 'Creating too many local variables', false, 3),
((SELECT id FROM questions WHERE question_text = 'How can you achieve OutOfMemoryError in Java?'), 'Using synchronized methods excessively', false, 4);

-- COLLECTIONS QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'collections'), 
'What is the main difference between ArrayList and LinkedList?', 
'ArrayList uses a resizable array with direct element access (O(1) get) but slower insertion/deletion in middle. LinkedList uses doubly-linked nodes requiring traversal (O(n) get) but faster insertion/deletion at ends.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the main difference between ArrayList and LinkedList?'), 'ArrayList uses array with O(1) access, LinkedList uses nodes with O(n) access', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between ArrayList and LinkedList?'), 'LinkedList is always faster than ArrayList', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between ArrayList and LinkedList?'), 'ArrayList can only store primitives', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the main difference between ArrayList and LinkedList?'), 'LinkedList cannot store duplicate elements', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'collections'), 
'How does HashMap work internally?', 
'HashMap uses a hash table where each key is hashed to determine the bucket location. It handles collisions through chaining (linked lists) or open addressing, providing O(1) average time for get/put operations.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'How does HashMap work internally?'), 'Uses hash table with bucket array and collision handling', true, 1),
((SELECT id FROM questions WHERE question_text = 'How does HashMap work internally?'), 'Uses binary search tree for key storage', false, 2),
((SELECT id FROM questions WHERE question_text = 'How does HashMap work internally?'), 'Stores keys and values in separate arrays', false, 3),
((SELECT id FROM questions WHERE question_text = 'How does HashMap work internally?'), 'Uses linear search to find elements', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'collections'), 
'How does ArrayList grow dynamically?', 
'ArrayList starts with default capacity of 10. When it needs to add new elements beyond capacity, it creates a bigger array (typically 1.5x larger) and copies all existing elements to the new array.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'How does ArrayList grow dynamically?'), 'Creates larger array and copies existing elements', true, 1),
((SELECT id FROM questions WHERE question_text = 'How does ArrayList grow dynamically?'), 'Adds new memory segments to existing array', false, 2),
((SELECT id FROM questions WHERE question_text = 'How does ArrayList grow dynamically?'), 'Uses linked list when capacity is exceeded', false, 3),
((SELECT id FROM questions WHERE question_text = 'How does ArrayList grow dynamically?'), 'Compresses existing elements to make space', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'collections'), 
'What should you consider when using objects as HashMap keys?', 
'When using objects as HashMap keys, you must properly implement hashCode() and equals() methods. The object should also be immutable to ensure the hash code remains consistent throughout the object lifecycle.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What should you consider when using objects as HashMap keys?'), 'Implement hashCode() and equals(), ensure immutability', true, 1),
((SELECT id FROM questions WHERE question_text = 'What should you consider when using objects as HashMap keys?'), 'Objects must implement Serializable interface', false, 2),
((SELECT id FROM questions WHERE question_text = 'What should you consider when using objects as HashMap keys?'), 'Objects must be declared as final classes', false, 3),
((SELECT id FROM questions WHERE question_text = 'What should you consider when using objects as HashMap keys?'), 'Objects must override toString() method', false, 4);

-- MULTITHREADING QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'multithreading'), 
'What is the difference between implementing Runnable and extending Thread?', 
'Implementing Runnable allows the class to extend other classes (avoiding single inheritance limitation) and reuses the same object. Extending Thread creates a new object for each thread and prevents extending other classes.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between implementing Runnable and extending Thread?'), 'Runnable allows extending other classes, Thread does not', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between implementing Runnable and extending Thread?'), 'Thread is faster than Runnable', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between implementing Runnable and extending Thread?'), 'Runnable can only be used once', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between implementing Runnable and extending Thread?'), 'No difference in functionality', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'multithreading'), 
'What does the synchronized keyword do?', 
'The synchronized keyword ensures that only one thread can execute a synchronized method or block at a time, preventing race conditions and ensuring thread safety by acquiring a lock on the object or class.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What does the synchronized keyword do?'), 'Ensures only one thread can access the code block at a time', true, 1),
((SELECT id FROM questions WHERE question_text = 'What does the synchronized keyword do?'), 'Makes methods run faster', false, 2),
((SELECT id FROM questions WHERE question_text = 'What does the synchronized keyword do?'), 'Prevents memory leaks', false, 3),
((SELECT id FROM questions WHERE question_text = 'What does the synchronized keyword do?'), 'Creates new threads automatically', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'multithreading'), 
'What does the volatile keyword do in Java?', 
'The volatile keyword indicates that a variables value can be changed by multiple threads. It ensures visibility of changes across threads and prevents compiler optimizations that might cache the variable value.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What does the volatile keyword do in Java?'), 'Ensures variable visibility across multiple threads', true, 1),
((SELECT id FROM questions WHERE question_text = 'What does the volatile keyword do in Java?'), 'Makes variables immutable', false, 2),
((SELECT id FROM questions WHERE question_text = 'What does the volatile keyword do in Java?'), 'Synchronizes method execution', false, 3),
((SELECT id FROM questions WHERE question_text = 'What does the volatile keyword do in Java?'), 'Optimizes memory usage', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'multithreading'), 
'What are the main multithreading issues?', 
'The main multithreading issues are deadlock (threads waiting for each other), livelock (threads actively responding but making no progress), starvation (thread never gets CPU time), and race conditions (unpredictable results from concurrent access).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main multithreading issues?'), 'Deadlock, livelock, starvation, race conditions', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main multithreading issues?'), 'Memory leaks, performance issues, security vulnerabilities', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main multithreading issues?'), 'Compilation errors, runtime exceptions, syntax errors', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main multithreading issues?'), 'Network latency, database connections, file I/O', false, 4);

-- JAVA VERSIONING QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-versioning'), 
'What are the key changes from Java 8 to Java 17?', 
'Key changes include var keyword for local type inference, Jigsaw modularization of JDK, enhanced switch expressions with arrow syntax, text blocks for multiline strings, and improved garbage collection algorithms.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the key changes from Java 8 to Java 17?'), 'var keyword, modules, switch expressions, text blocks', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the key changes from Java 8 to Java 17?'), 'Lambda expressions, streams, default methods', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the key changes from Java 8 to Java 17?'), 'Generics, annotations, enum types', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the key changes from Java 8 to Java 17?'), 'Collections framework, multithreading, reflection', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-versioning'), 
'What are the main Java 21 features?', 
'Java 21 introduced pattern matching with instanceof for straightforward type checking, enhanced switch syntax that can handle object types (not just values), and improved text blocks for better string handling.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main Java 21 features?'), 'Pattern matching with instanceof, enhanced switch for object types', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main Java 21 features?'), 'Lambda expressions and functional interfaces', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main Java 21 features?'), 'Streams API and Optional class', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main Java 21 features?'), 'Modules and var keyword introduction', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-versioning'), 
'What is the difference between Java SE and Java EE (Jakarta EE)?', 
'Java SE is the core programming language and platform. Java EE (now Jakarta EE) is built on Java SE and provides APIs for large-scale network applications, including JSP, JSTL, JAX-RS, CDI, and JPA.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between Java SE and Java EE (Jakarta EE)?'), 'Java SE is core platform, Jakarta EE provides enterprise APIs', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Java SE and Java EE (Jakarta EE)?'), 'Java EE is faster than Java SE', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Java SE and Java EE (Jakarta EE)?'), 'Java SE is for web applications only', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Java SE and Java EE (Jakarta EE)?'), 'Jakarta EE replaced Java SE completely', false, 4);

-- SECURITY QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'security'), 
'What is Cross-Site Scripting (XSS)?', 
'XSS is a security vulnerability where attackers inject malicious scripts into trusted websites. These scripts execute in users browsers, potentially stealing data, session tokens, or performing unauthorized actions on behalf of the user.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is Cross-Site Scripting (XSS)?'), 'Injection of malicious scripts into trusted websites', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is Cross-Site Scripting (XSS)?'), 'Database injection attack method', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is Cross-Site Scripting (XSS)?'), 'Network protocol vulnerability', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is Cross-Site Scripting (XSS)?'), 'Server configuration error', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'security'), 
'What is CSRF (Cross-Site Request Forgery)?', 
'CSRF tricks users browsers into performing unwanted actions on websites where theyre authenticated. Attackers create malicious links or forms that execute unauthorized requests using the users session cookies.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is CSRF (Cross-Site Request Forgery)?'), 'Tricks browsers into performing unauthorized actions using user sessions', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is CSRF (Cross-Site Request Forgery)?'), 'Encrypts data between client and server', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is CSRF (Cross-Site Request Forgery)?'), 'Validates user input forms automatically', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is CSRF (Cross-Site Request Forgery)?'), 'Manages user authentication tokens', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'security'), 
'What is CORS (Cross-Origin Resource Sharing)?', 
'CORS is a security mechanism that restricts web pages from accessing resources from different origins (domain, protocol, or port). It enforces security by controlling which external resources a web page can request.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is CORS (Cross-Origin Resource Sharing)?'), 'Security mechanism restricting cross-origin resource access', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is CORS (Cross-Origin Resource Sharing)?'), 'Database connection sharing protocol', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is CORS (Cross-Origin Resource Sharing)?'), 'File compression algorithm', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is CORS (Cross-Origin Resource Sharing)?'), 'Authentication method for APIs', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'security'), 
'What is OWASP?', 
'OWASP (Open Web Application Security Project) is a non-profit organization focused on improving software security by providing resources, tools, and documentation to help developers build more secure applications.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is OWASP?'), 'Non-profit organization improving software security', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is OWASP?'), 'Web application development framework', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is OWASP?'), 'Database security protocol', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is OWASP?'), 'Java security library', false, 4);

-- WEB PRINCIPLES QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'web-principles'), 
'What are the main REST principles?', 
'REST principles include: resource-based architecture (identified by URIs), stateless communication, uniform interface using HTTP methods (GET, POST, PUT, DELETE), and clear separation between client and server roles.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main REST principles?'), 'Resource-based, stateless, uniform interface, client-server separation', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main REST principles?'), 'Object-oriented, stateful, complex interface, tightly coupled', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main REST principles?'), 'Database-focused, session-based, proprietary methods', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main REST principles?'), 'File-based, connection-oriented, custom protocols', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'web-principles'), 
'What is the difference between REST and SOAP?', 
'SOAP is a protocol with highly coupled XML architecture that can use multiple transport protocols and is stateful. REST is an architectural style, typically uses JSON, works only with HTTP, and is stateless.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between REST and SOAP?'), 'SOAP is protocol with XML, REST is architectural style with JSON', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between REST and SOAP?'), 'REST is faster but less secure than SOAP', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between REST and SOAP?'), 'SOAP only works with databases, REST with files', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between REST and SOAP?'), 'Both are identical in functionality and performance', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'web-principles'), 
'What are the limitations of GET requests?', 
'GET requests can only retrieve resources without altering application state, do not have a request body, and all parameters must be included in the URL, which limits data size and exposes sensitive information.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the limitations of GET requests?'), 'No request body, parameters in URL, read-only operations', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the limitations of GET requests?'), 'Cannot handle JSON data or large files', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the limitations of GET requests?'), 'Only works with specific browsers', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the limitations of GET requests?'), 'Requires special authentication methods', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'web-principles'), 
'What is the difference between cookies and localStorage?', 
'Cookies are small text files (4KB limit) sent to server with each request, have expiration dates, and store server-side data. localStorage is HTML5 client-side storage (5MB limit) that never gets sent to server automatically.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between cookies and localStorage?'), 'Cookies sent to server (4KB), localStorage client-only (5MB)', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between cookies and localStorage?'), 'localStorage is faster but less secure than cookies', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between cookies and localStorage?'), 'Cookies are modern, localStorage is legacy technology', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between cookies and localStorage?'), 'Both store data identically with same limitations', false, 4);

-- OOP PRINCIPLES QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'oop'), 
'What is the difference between an interface and an abstract class?', 
'Interfaces contain only abstract methods and represent "can do" relationships, with no constructor and only public static final attributes. Abstract classes can have concrete methods, represent "is a" relationships, and can have constructors and member variables.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between an interface and an abstract class?'), 'Interface: only abstract methods, Abstract class: can have concrete methods', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between an interface and an abstract class?'), 'Abstract classes are faster than interfaces', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between an interface and an abstract class?'), 'Interfaces support multiple inheritance, abstract classes do not', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between an interface and an abstract class?'), 'Both are identical in functionality', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'oop'), 
'What is method overloading vs overriding?', 
'Method overloading allows multiple methods with the same name but different parameters in the same class (compile-time polymorphism). Method overriding enables a subclass to provide specific implementation of a parent class method (runtime polymorphism).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is method overloading vs overriding?'), 'Overloading: same name different parameters, Overriding: subclass reimplements parent method', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is method overloading vs overriding?'), 'Overriding is faster than overloading', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is method overloading vs overriding?'), 'Overloading works only with inheritance', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is method overloading vs overriding?'), 'Both mean the same thing with different syntax', false, 4);

-- DESIGN PATTERNS & SOLID QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What are the SOLID principles?', 
'SOLID stands for: Single Responsibility (one role per class), Open/Closed (open for extension, closed for modification), Liskov Substitution (subclasses should be substitutable), Interface Segregation (split interfaces), Dependency Inversion (depend on abstractions).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the SOLID principles?'), 'Single Responsibility, Open/Closed, Liskov, Interface Segregation, Dependency Inversion', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the SOLID principles?'), 'Security, Optimization, Logic, Integration, Data management', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the SOLID principles?'), 'Simple, Organized, Logical, Integrated, Documented', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the SOLID principles?'), 'Static, Object-oriented, Linear, Independent, Dynamic', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What is the MVC (Model-View-Controller) pattern?', 
'MVC separates application into three components: Model (data and business logic), View (user interface), and Controller (handles input and coordinates between Model and View), promoting separation of concerns and maintainability.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the MVC (Model-View-Controller) pattern?'), 'Separates data, UI, and control logic into distinct components', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the MVC (Model-View-Controller) pattern?'), 'Database optimization pattern for performance', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the MVC (Model-View-Controller) pattern?'), 'Security framework for web applications', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the MVC (Model-View-Controller) pattern?'), 'Memory management technique', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What is Dependency Injection?', 
'Dependency Injection is a programming technique where an object supplies dependencies of another object, creating an abstraction layer. In Spring, it uses @Autowired annotation and provides default dependency injection with constructor injection.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is Dependency Injection?'), 'Object supplies dependencies of another object creating abstraction', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is Dependency Injection?'), 'Database connection management technique', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is Dependency Injection?'), 'Memory optimization strategy', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is Dependency Injection?'), 'Thread synchronization method', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What is a marker interface?', 
'A marker interface is an empty interface with no methods, fields, or constants. It serves as a tag to inform the compiler or JVM about the implementing class. Examples include Cloneable, Serializable, and Remote interfaces.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a marker interface?'), 'Empty interface used as a tag for compiler/JVM information', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a marker interface?'), 'Interface with only private methods', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a marker interface?'), 'Interface that cannot be implemented', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a marker interface?'), 'Interface with final methods only', false, 4);

-- SPRING FRAMEWORK QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What is Inversion of Control (IoC) in Spring?', 
'IoC means the framework takes control of object creation and dependency injection instead of the application code. Spring manages object lifecycle through IoC container using Java reflection and proxies (JDK or CGLib).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is Inversion of Control (IoC) in Spring?'), 'Framework controls object creation and dependency injection', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is Inversion of Control (IoC) in Spring?'), 'Application controls all object creation manually', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is Inversion of Control (IoC) in Spring?'), 'Database controls application flow', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is Inversion of Control (IoC) in Spring?'), 'User interface controls business logic', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What are the main Spring bean scopes?', 
'Spring bean scopes include: Singleton (default, one instance shared), Prototype (new instance each time), Request (new instance per HTTP request), Session (new instance per HTTP session), and Application (one instance per ServletContext).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main Spring bean scopes?'), 'Singleton, Prototype, Request, Session, Application', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main Spring bean scopes?'), 'Global, Local, Static, Dynamic', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main Spring bean scopes?'), 'Public, Private, Protected, Package', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main Spring bean scopes?'), 'Fast, Medium, Slow, Cached', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What is AOP (Aspect-Oriented Programming) in Spring?', 
'AOP aims to modularize cross-cutting concerns by defining reusable aspects that can be applied to multiple parts of an application. However, it can cause performance drops due to reflection and increase complexity.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is AOP (Aspect-Oriented Programming) in Spring?'), 'Modularizes cross-cutting concerns using reusable aspects', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is AOP (Aspect-Oriented Programming) in Spring?'), 'Database connection pooling mechanism', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is AOP (Aspect-Oriented Programming) in Spring?'), 'User interface design pattern', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is AOP (Aspect-Oriented Programming) in Spring?'), 'Memory management optimization', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What are the benefits of Spring Framework?', 
'Spring benefits include: lightweight (2MB basic version), Inversion of Control for loosely coupled architecture, Aspect-Oriented Programming for separating business logic from system services, and extensive ecosystem support.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the benefits of Spring Framework?'), 'Lightweight, IoC for loose coupling, AOP, extensive ecosystem', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the benefits of Spring Framework?'), 'Faster than all other frameworks', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the benefits of Spring Framework?'), 'Requires no configuration files', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the benefits of Spring Framework?'), 'Only works with specific databases', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What is the difference between Spring and Spring Boot?', 
'Spring Boot applies "convention over configuration" to Spring Framework, providing pre-configured setups instead of writing configs from scratch. It includes starter libraries for easy dependency management and actuator for observability.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between Spring and Spring Boot?'), 'Spring Boot provides auto-configuration and starters for easier setup', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Spring and Spring Boot?'), 'Spring Boot is faster but has fewer features', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Spring and Spring Boot?'), 'Spring Boot only works with web applications', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Spring and Spring Boot?'), 'Both are identical with different names', false, 4);

-- TESTING QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'testing'), 
'What is the testing pyramid?', 
'The testing pyramid shows three layers: Unit tests (bottom, many, fast, test individual components), Integration tests (middle, moderate, test component interaction), and End-to-End tests (top, few, slow, test complete user workflows).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the testing pyramid?'), 'Unit tests at bottom (many), Integration in middle, E2E at top (few)', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the testing pyramid?'), 'E2E tests at bottom, unit tests at top', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the testing pyramid?'), 'Only integration tests are needed', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the testing pyramid?'), 'All test types should be equal in number', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'testing'), 
'What is test coverage?', 
'Test coverage is a metric measuring the extent to which source code is exercised by tests, expressed as percentage. Types include line coverage, statement coverage, branch coverage (decision points), and path coverage (unique paths).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is test coverage?'), 'Metric measuring how much source code is exercised by tests', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is test coverage?'), 'Number of test cases written for application', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is test coverage?'), 'Time taken to execute all tests', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is test coverage?'), 'Percentage of bugs found during testing', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'testing'), 
'What is the difference between unit, integration, and functional testing?', 
'Unit testing tests individual components in isolation and can be automated. Integration testing tests how different units work together. Functional testing verifies if software behaves according to requirements and specifications.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between unit, integration, and functional testing?'), 'Unit: individual components, Integration: component interaction, Functional: requirements compliance', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between unit, integration, and functional testing?'), 'All three test the same aspects with different tools', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between unit, integration, and functional testing?'), 'Functional testing is fastest, unit testing is slowest', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between unit, integration, and functional testing?'), 'Integration testing replaces the need for other types', false, 4);

-- DEPLOYMENT & CI/CD QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'deployment'), 
'What is CI/CD and what does it automate?', 
'CI/CD (Continuous Integration/Continuous Delivery) automates code integration, testing, and delivery. CI frequently merges code changes with automated builds/tests. CD extends with automated delivery pipeline to production, including packaging, deployment, and security scans.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is CI/CD and what does it automate?'), 'Automates code integration, building, testing, and deployment pipeline', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is CI/CD and what does it automate?'), 'Only automates database backup and recovery', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is CI/CD and what does it automate?'), 'Manages user authentication and authorization only', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is CI/CD and what does it automate?'), 'Handles network configuration and monitoring', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'deployment'), 
'What is Docker and what are its key components?', 
'Docker is a containerization tool that packages software into lightweight containers. Key components include Docker Engine (creates/manages containers), Docker Images (executable packages), Docker Containers (running instances), Dockerfile (build instructions), and Docker Compose (multi-container apps).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is Docker and what are its key components?'), 'Containerization tool with Engine, Images, Containers, Dockerfile, Compose', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is Docker and what are its key components?'), 'Database management system with tables and queries', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is Docker and what are its key components?'), 'Version control system like Git', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is Docker and what are its key components?'), 'Web server for hosting applications', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'deployment'), 
'What are the advantages of Docker?', 
'Docker advantages include portability (runs consistently across environments), isolation (containers dont interfere with each other), resource efficiency (uses OS kernel, lighter than VMs), consistent environments, and easy scaling/orchestration.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the advantages of Docker?'), 'Portability, isolation, resource efficiency, consistency', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the advantages of Docker?'), 'Only useful for database applications', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the advantages of Docker?'), 'Requires specific operating systems to work', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the advantages of Docker?'), 'Slower than traditional deployment methods', false, 4);

-- GIT QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'git'), 
'What is the difference between git merge and git rebase?', 
'Git merge combines changes and creates a merge commit preserving history complexity. Git rebase moves branches on top of another, creating clean linear history but should never be used on public branches (Golden Rule).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between git merge and git rebase?'), 'Merge preserves history with merge commit, rebase creates linear history', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between git merge and git rebase?'), 'Rebase is always safer than merge', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between git merge and git rebase?'), 'Merge creates linear history, rebase preserves branches', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between git merge and git rebase?'), 'Both do exactly the same thing', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'git'), 
'What are the main Git branching strategies?', 
'Main strategies include Git Flow (feature→develop→release→master for complex projects), GitHub Flow (feature→main for simpler projects), GitLab Flow (main branch focus), and Trunk-based (developers work on main with short-lived feature branches).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main Git branching strategies?'), 'Git Flow, GitHub Flow, GitLab Flow, Trunk-based', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main Git branching strategies?'), 'Only master branch should be used', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main Git branching strategies?'), 'Database-first, API-first, UI-first strategies', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main Git branching strategies?'), 'Sequential, parallel, distributed strategies', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'git'), 
'What is git cherry-pick?', 
'Git cherry-pick allows you to selectively apply changes from one specific commit to another branch, transplanting that commit. Its useful for applying bug fixes from other branches but can lead to complex branching strategies.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is git cherry-pick?'), 'Selectively applies specific commit changes to another branch', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is git cherry-pick?'), 'Automatically merges all branches together', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is git cherry-pick?'), 'Deletes unwanted commits from history', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is git cherry-pick?'), 'Creates backup copies of repositories', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'git'), 
'What is a git patch?', 
'Git patches are text files that contain code and Git commit metadata. They allow you to share changes without directly pushing to repositories, useful for code reviews and applying changes across different repositories.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a git patch?'), 'Text files containing code and commit metadata for sharing changes', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a git patch?'), 'Binary files for storing large media assets', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a git patch?'), 'Configuration files for Git settings', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a git patch?'), 'Database backup files', false, 4);

-- DATABASE & JPA QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'databases'), 
'What is the difference between JPA and Hibernate?', 
'JPA (Java Persistence API) is a specification for ORM in Java that defines standard object-relational mapping. Hibernate is a popular implementation of the JPA specification that provides the actual ORM functionality and additional features.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between JPA and Hibernate?'), 'JPA is a specification, Hibernate is an implementation of JPA', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between JPA and Hibernate?'), 'Hibernate is faster than JPA in all scenarios', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between JPA and Hibernate?'), 'JPA only works with MySQL databases', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between JPA and Hibernate?'), 'They are completely different and incompatible technologies', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'databases'), 
'What is database normalization and why is it important?', 
'Database normalization is organizing data to minimize redundancy and improve data integrity. It involves dividing large tables into smaller ones with defined relationships through normal forms (1NF to 5NF), reducing storage space and preventing data inconsistencies.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is database normalization and why is it important?'), 'Organizing data to minimize redundancy and improve data integrity', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is database normalization and why is it important?'), 'Encrypting all database contents for security', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is database normalization and why is it important?'), 'Creating automatic database backups', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is database normalization and why is it important?'), 'Optimizing database performance only', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'databases'), 
'What is marshaling and unmarshaling?', 
'Marshaling converts data between different representations, typically from object-oriented format to serialized format (XML or JSON). Unmarshaling is the reverse process, converting serialized data back to objects for application use.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is marshaling and unmarshaling?'), 'Converting between object format and serialized format (XML/JSON)', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is marshaling and unmarshaling?'), 'Database connection pooling techniques', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is marshaling and unmarshaling?'), 'Memory management for large datasets', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is marshaling and unmarshaling?'), 'Thread synchronization methods', false, 4);

-- SQL QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'sql'), 
'What is a join operation and what are the different types?', 
'Join operations combine data from multiple tables based on related columns. Types include INNER JOIN (matching records), LEFT JOIN (all from left table), RIGHT JOIN (all from right table), and FULL OUTER JOIN (all records from both tables).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a join operation and what are the different types?'), 'Combines tables: INNER, LEFT, RIGHT, FULL OUTER joins', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a join operation and what are the different types?'), 'Only INNER JOIN is supported in SQL', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a join operation and what are the different types?'), 'Joins only work with identical table structures', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a join operation and what are the different types?'), 'Joins are used only for database optimization', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'sql'), 
'What is a subquery and how is it used?', 
'A subquery is a nested query inside another query, used for complex data retrieval where the result of one query is used as input for another. Subqueries can often be replaced by joins for better performance.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a subquery and how is it used?'), 'Nested query inside another query for complex data retrieval', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a subquery and how is it used?'), 'A backup query that runs when main query fails', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a subquery and how is it used?'), 'A query that only works with specific database engines', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a subquery and how is it used?'), 'A query that automatically optimizes performance', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'sql'), 
'What is a stored procedure?', 
'A stored procedure is a precompiled collection of SQL statements that can be called by applications. It encapsulates a series of database operations for code reuse, better security, and reduced maintenance costs.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is a stored procedure?'), 'Precompiled collection of SQL statements for reuse and encapsulation', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is a stored procedure?'), 'A temporary table created during query execution', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is a stored procedure?'), 'An automatic backup mechanism for databases', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is a stored procedure?'), 'A user interface for database management', false, 4);

-- ADVANCED JAVA CONCEPTS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'What are Java Streams and how are they used?', 
'Java Streams provide a functional and declarative way to process data collections. They enable concise, expressive code for filtering, mapping, and reducing operations, building on top of the Collections framework with operations like filter(), map(), and forEach().');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are Java Streams and how are they used?'), 'Functional way to process collections with filter, map, reduce operations', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are Java Streams and how are they used?'), 'File input/output operations for reading data', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are Java Streams and how are they used?'), 'Network communication protocols', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are Java Streams and how are they used?'), 'Database connection management', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'collections'), 
'What is the difference between Comparator and Comparable interfaces?', 
'Comparable defines natural ordering within a class using compareTo() method for default sorting. Comparator defines custom ordering externally using compare() method, allowing multiple sorting criteria without modifying the original class.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is the difference between Comparator and Comparable interfaces?'), 'Comparable: natural ordering in class, Comparator: external custom ordering', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Comparator and Comparable interfaces?'), 'Comparator is faster than Comparable', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Comparator and Comparable interfaces?'), 'Comparable only works with numbers', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is the difference between Comparator and Comparable interfaces?'), 'Both interfaces do exactly the same thing', false, 4);

-- PROGRAMMING PARADIGMS QUESTIONS  
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What is cyclomatic complexity?', 
'Cyclomatic complexity is a software metric measuring the complexity of a programs control flow. It calculates the number of independent paths through source code based on branches and decision points, helping assess code maintainability.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is cyclomatic complexity?'), 'Metric measuring control flow complexity and independent code paths', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is cyclomatic complexity?'), 'Number of lines of code in a program', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is cyclomatic complexity?'), 'Memory usage of an application', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is cyclomatic complexity?'), 'Execution time of algorithms', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'testing'), 
'What is static code analysis?', 
'Static code analysis is a technique to analyze source code without executing it. It automatically scans the codebase to identify potential issues, vulnerabilities, code smells, and generates reports for code quality improvement.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What is static code analysis?'), 'Analyzing source code without execution to find issues and vulnerabilities', true, 1),
((SELECT id FROM questions WHERE question_text = 'What is static code analysis?'), 'Testing application performance under load', false, 2),
((SELECT id FROM questions WHERE question_text = 'What is static code analysis?'), 'Monitoring application behavior in production', false, 3),
((SELECT id FROM questions WHERE question_text = 'What is static code analysis?'), 'Database performance optimization', false, 4);

-- ADDITIONAL IMPLEMENTATION QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'What will be the output of: System.out.println(100 + 100 + "KeepOnCoding");?', 
'The output will be "200KeepOnCoding" because Java follows left-to-right evaluation. The first two operands (100 + 100) are integers, so they are added arithmetically to get 200, then concatenated with the string.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What will be the output of: System.out.println(100 + 100 + "KeepOnCoding");?'), '200KeepOnCoding', true, 1),
((SELECT id FROM questions WHERE question_text = 'What will be the output of: System.out.println(100 + 100 + "KeepOnCoding");?'), '100100KeepOnCoding', false, 2),
((SELECT id FROM questions WHERE question_text = 'What will be the output of: System.out.println(100 + 100 + "KeepOnCoding");?'), 'KeepOnCoding200', false, 3),
((SELECT id FROM questions WHERE question_text = 'What will be the output of: System.out.println(100 + 100 + "KeepOnCoding");?'), 'Compilation error', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'design-patterns'), 
'What are the drawbacks of the Singleton pattern?', 
'Singleton drawbacks include creating global state which makes testing difficult, possible issues in multithreaded environments due to synchronization, reduced flexibility for unit testing, and potential memory leaks if not properly implemented.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the drawbacks of the Singleton pattern?'), 'Global state, testing challenges, multithreading issues, reduced flexibility', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the drawbacks of the Singleton pattern?'), 'Uses too much memory and is slow', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the drawbacks of the Singleton pattern?'), 'Cannot be implemented in Java', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the drawbacks of the Singleton pattern?'), 'No drawbacks, its perfect for all scenarios', false, 4);

-- FRAMEWORKS AND LIBRARIES
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'spring-framework'), 
'What are the main Java frameworks mentioned in the document?', 
'Main Java frameworks include Spring (dependency injection and enterprise features), Hibernate (ORM for database operations), EJB (Enterprise JavaBeans), Android (mobile development), and Swing/JavaFX for GUI applications.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main Java frameworks mentioned in the document?'), 'Spring, Hibernate, EJB, Android, Swing/JavaFX', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main Java frameworks mentioned in the document?'), 'Only Spring and Hibernate are available', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main Java frameworks mentioned in the document?'), 'React, Angular, Vue.js, Node.js', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main Java frameworks mentioned in the document?'), 'Django, Flask, Ruby on Rails', false, 4);

INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'java-basics'), 
'What are the main Java standard libraries?', 
'Main Java Standard Libraries (JSTL) include java.lang (Object, String, Math, System), java.util (Collections), java.io (file and network I/O), and java.net (network communications, sockets, URLs, HTTP connections).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are the main Java standard libraries?'), 'java.lang, java.util, java.io, java.net', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are the main Java standard libraries?'), 'spring.core, hibernate.orm, junit.test', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are the main Java standard libraries?'), 'apache.commons, google.guava, jackson.json', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are the main Java standard libraries?'), 'Only java.lang is part of standard library', false, 4);

-- TROUBLESHOOTING QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'testing'), 
'How can you identify performance issues in a Java application?', 
'Performance issues can be identified through user/tester reports, profiling tools like JProfiler or VisualVM, monitoring JVM metrics (heap usage, GC frequency), measuring response times, and analyzing thread dumps and heap dumps for bottlenecks.');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'How can you identify performance issues in a Java application?'), 'User reports, profiling tools, JVM monitoring, response time measurement', true, 1),
((SELECT id FROM questions WHERE question_text = 'How can you identify performance issues in a Java application?'), 'Only through user complaints', false, 2),
((SELECT id FROM questions WHERE question_text = 'How can you identify performance issues in a Java application?'), 'Performance issues are not detectable', false, 3),
((SELECT id FROM questions WHERE question_text = 'How can you identify performance issues in a Java application?'), 'Just by looking at the code', false, 4);

-- FINAL COMPREHENSIVE QUESTIONS
INSERT INTO questions (category_id, question_text, explanation) VALUES 
((SELECT id FROM categories WHERE name = 'oop'), 
'What are examples of Object-Oriented, Declarative, and Functional programming languages?', 
'Object-Oriented: Java, Python, C++, C#. Declarative: SQL, HTML, CSS. Functional: Haskell, Scala, Erlang, Lisp. Some languages like Python support multiple paradigms (OOP, functional, and procedural).');

INSERT INTO answer_options (question_id, option_text, is_correct, option_order) VALUES 
((SELECT id FROM questions WHERE question_text = 'What are examples of Object-Oriented, Declarative, and Functional programming languages?'), 'OOP: Java/C++, Declarative: SQL/HTML, Functional: Haskell/Scala', true, 1),
((SELECT id FROM questions WHERE question_text = 'What are examples of Object-Oriented, Declarative, and Functional programming languages?'), 'All programming languages support all paradigms equally', false, 2),
((SELECT id FROM questions WHERE question_text = 'What are examples of Object-Oriented, Declarative, and Functional programming languages?'), 'Only Java supports object-oriented programming', false, 3),
((SELECT id FROM questions WHERE question_text = 'What are examples of Object-Oriented, Declarative, and Functional programming languages?'), 'Functional programming is not supported by any language', false, 4);