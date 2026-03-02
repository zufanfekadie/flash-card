// -----------------------------------------------
// Types
// -----------------------------------------------

export type Difficulty = "again" | "hard" | "good" | "easy"
export type MasteryStatus = "new" | "learning" | "reviewing" | "mastered"

export interface FlashcardItem {
  id: string
  question: string
  answer: string
  topic: string
  tags: string[]
  // SRS fields
  easeFactor: number
  interval: number // days
  repetitions: number
  nextReview: number // timestamp
  lastReview: number | null
  masteryStatus: MasteryStatus
  // Stats
  timesReviewed: number
  timesCorrect: number
  averageResponseTime: number // ms
}

export interface Deck {
  id: string
  name: string
  description: string
  color: string
  cards: FlashcardItem[]
  createdAt: number
}

export interface StudySession {
  date: string // YYYY-MM-DD
  cardsStudied: number
  correctAnswers: number
  totalTime: number // ms
  deckId: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt: number | null
  condition: (stats: UserStats) => boolean
}

export interface UserStats {
  totalCardsStudied: number
  totalCorrectAnswers: number
  totalStudyTime: number // ms
  currentStreak: number
  longestStreak: number
  lastStudyDate: string | null
  xp: number
  level: number
  sessions: StudySession[]
  unlockedAchievements: string[]
}

// -----------------------------------------------
// Utilities
// -----------------------------------------------

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

export function createCard(
  question: string,
  answer: string,
  topic: string,
  tags: string[] = []
): FlashcardItem {
  return {
    id: generateId(),
    question,
    answer,
    topic,
    tags,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: Date.now(),
    lastReview: null,
    masteryStatus: "new",
    timesReviewed: 0,
    timesCorrect: 0,
    averageResponseTime: 0,
  }
}

// -----------------------------------------------
// Spaced Repetition (SM-2 variant)
// -----------------------------------------------

export function calculateNextReview(
  card: FlashcardItem,
  difficulty: Difficulty,
  responseTime: number
): FlashcardItem {
  const updated = { ...card }
  updated.timesReviewed += 1
  updated.lastReview = Date.now()

  const isCorrect = difficulty !== "again"
  if (isCorrect) updated.timesCorrect += 1

  // Update average response time
  updated.averageResponseTime =
    updated.averageResponseTime === 0
      ? responseTime
      : (updated.averageResponseTime * (updated.timesReviewed - 1) + responseTime) /
        updated.timesReviewed

  switch (difficulty) {
    case "again":
      updated.repetitions = 0
      updated.interval = 0
      updated.easeFactor = Math.max(1.3, updated.easeFactor - 0.2)
      updated.nextReview = Date.now() + 60 * 1000 // 1 min
      updated.masteryStatus = "learning"
      break
    case "hard":
      updated.repetitions += 1
      updated.interval = Math.max(1, updated.interval * 1.2)
      updated.easeFactor = Math.max(1.3, updated.easeFactor - 0.15)
      updated.nextReview = Date.now() + updated.interval * 86400000
      updated.masteryStatus = updated.repetitions >= 5 ? "reviewing" : "learning"
      break
    case "good":
      updated.repetitions += 1
      if (updated.repetitions === 1) updated.interval = 1
      else if (updated.repetitions === 2) updated.interval = 6
      else updated.interval = Math.round(updated.interval * updated.easeFactor)
      updated.nextReview = Date.now() + updated.interval * 86400000
      updated.masteryStatus = updated.repetitions >= 8 ? "mastered" : updated.repetitions >= 4 ? "reviewing" : "learning"
      break
    case "easy":
      updated.repetitions += 1
      updated.interval = Math.max(1, Math.round(updated.interval * updated.easeFactor * 1.3))
      updated.easeFactor += 0.15
      updated.nextReview = Date.now() + updated.interval * 86400000
      updated.masteryStatus = updated.repetitions >= 5 ? "mastered" : "reviewing"
      break
  }

  return updated
}

// -----------------------------------------------
// XP System
// -----------------------------------------------

export function getXpForDifficulty(difficulty: Difficulty): number {
  switch (difficulty) {
    case "again": return 5
    case "hard": return 15
    case "good": return 25
    case "easy": return 35
  }
}

export function getLevelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function getXpForLevel(level: number): number {
  return (level - 1) * (level - 1) * 100
}

export function getXpProgress(xp: number): { current: number; needed: number; percentage: number } {
  const level = getLevelFromXp(xp)
  const currentLevelXp = getXpForLevel(level)
  const nextLevelXp = getXpForLevel(level + 1)
  const current = xp - currentLevelXp
  const needed = nextLevelXp - currentLevelXp
  return { current, needed, percentage: (current / needed) * 100 }
}

// -----------------------------------------------
// Achievements
// -----------------------------------------------

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_card",
    name: "First Steps",
    description: "Study your first card",
    icon: "Sparkles",
    unlockedAt: null,
    condition: (s) => s.totalCardsStudied >= 1,
  },
  {
    id: "ten_cards",
    name: "Getting Started",
    description: "Study 10 cards",
    icon: "BookOpen",
    unlockedAt: null,
    condition: (s) => s.totalCardsStudied >= 10,
  },
  {
    id: "fifty_cards",
    name: "Dedicated Learner",
    description: "Study 50 cards",
    icon: "GraduationCap",
    unlockedAt: null,
    condition: (s) => s.totalCardsStudied >= 50,
  },
  {
    id: "hundred_cards",
    name: "Centurion",
    description: "Study 100 cards",
    icon: "Trophy",
    unlockedAt: null,
    condition: (s) => s.totalCardsStudied >= 100,
  },
  {
    id: "streak_3",
    name: "On a Roll",
    description: "Maintain a 3-day streak",
    icon: "Flame",
    unlockedAt: null,
    condition: (s) => s.currentStreak >= 3,
  },
  {
    id: "streak_7",
    name: "Weekly Warrior",
    description: "Maintain a 7-day streak",
    icon: "Zap",
    unlockedAt: null,
    condition: (s) => s.currentStreak >= 7,
  },
  {
    id: "accuracy_90",
    name: "Sharpshooter",
    description: "Achieve 90% accuracy",
    icon: "Target",
    unlockedAt: null,
    condition: (s) => s.totalCardsStudied >= 10 && (s.totalCorrectAnswers / s.totalCardsStudied) >= 0.9,
  },
  {
    id: "level_5",
    name: "Rising Star",
    description: "Reach level 5",
    icon: "Star",
    unlockedAt: null,
    condition: (s) => s.level >= 5,
  },
  {
    id: "level_10",
    name: "Knowledge Master",
    description: "Reach level 10",
    icon: "Crown",
    unlockedAt: null,
    condition: (s) => s.level >= 10,
  },
]

// -----------------------------------------------
// Default decks
// -----------------------------------------------

export const DEFAULT_DECKS: Deck[] = [
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    description: "Core DSA concepts for technical interviews",
    color: "#3b82f6",
    createdAt: Date.now(),
    cards: [
      createCard("What is the time complexity of accessing an element in an array by index?", "O(1) - Constant time. Arrays provide direct access to any element using its index through memory address calculation.", "Arrays", ["complexity", "arrays"]),
      createCard("What is a Linked List and how does it differ from an array?", "A Linked List is a linear data structure where elements (nodes) are connected via pointers. Unlike arrays, linked lists don't require contiguous memory and allow O(1) insertions/deletions at known positions, but have O(n) access time.", "Linked Lists", ["data-structures"]),
      createCard("Explain Big O Notation and why it matters.", "Big O Notation describes the upper bound of an algorithm's time or space complexity as input grows. It helps compare algorithm efficiency, focusing on the worst-case scenario while ignoring constants and lower-order terms.", "Big O", ["complexity", "fundamentals"]),
      createCard("What is a Stack and what principle does it follow?", "A Stack is a linear data structure that follows LIFO (Last In, First Out). The last element added is the first to be removed. Key operations: push (add), pop (remove), and peek (view top) - all O(1).", "Stack", ["data-structures"]),
      createCard("What is a Queue and how does it differ from a Stack?", "A Queue follows FIFO (First In, First Out) - the first element added is the first removed. Unlike a Stack (LIFO), queues process elements in order. Key operations: enqueue (add to back), dequeue (remove from front) - both O(1).", "Queue", ["data-structures"]),
      createCard("What is Recursion and what are its essential components?", "Recursion is when a function calls itself to solve smaller subproblems. It requires: (1) a base case to stop recursion, and (2) a recursive case that moves toward the base case. Each call adds a frame to the call stack.", "Recursion", ["algorithms", "fundamentals"]),
      createCard("What is a Binary Search Tree (BST)?", "A BST is a tree where each node has at most two children. The left subtree contains only values less than the node, and the right subtree only greater values. Average operations: O(log n), worst case (unbalanced): O(n).", "Trees", ["data-structures", "trees"]),
      createCard("Explain the difference between BFS and DFS.", "BFS (Breadth-First Search) explores all neighbors at the current depth before going deeper - uses a queue. DFS (Depth-First Search) explores as far as possible along each branch before backtracking - uses a stack or recursion.", "Graph Traversal", ["algorithms", "graphs"]),
      createCard("What is a Hash Table and how does it handle collisions?", "A Hash Table maps keys to values using a hash function for O(1) average-case lookups. Collisions (two keys mapping to the same index) are resolved via chaining (linked lists at each bucket) or open addressing (probing).", "Hash Tables", ["data-structures"]),
      createCard("What is Dynamic Programming and when should you use it?", "Dynamic Programming (DP) solves complex problems by breaking them into overlapping subproblems, storing results to avoid redundant computation. Use it when a problem has optimal substructure and overlapping subproblems (e.g., Fibonacci, knapsack).", "Dynamic Programming", ["algorithms"]),
    ],
  },
  {
    id: "python",
    name: "Python Essentials",
    description: "Key Python concepts and syntax",
    color: "#10b981",
    createdAt: Date.now(),
    cards: [
      createCard("What are Python's mutable vs immutable types?", "Mutable: list, dict, set (can be modified in place). Immutable: int, float, str, tuple, frozenset (cannot be modified; operations create new objects).", "Types", ["fundamentals"]),
      createCard("Explain list comprehension in Python.", "List comprehension is a concise way to create lists: `[expr for item in iterable if condition]`. Example: `[x**2 for x in range(10) if x % 2 == 0]` creates `[0, 4, 16, 36, 64]`.", "Syntax", ["fundamentals"]),
      createCard("What is the difference between `==` and `is` in Python?", "`==` checks value equality (calls `__eq__`). `is` checks identity - whether two references point to the same object in memory. Example: `[1,2] == [1,2]` is True, but `[1,2] is [1,2]` is False.", "Operators", ["fundamentals"]),
      createCard("What are decorators in Python?", "Decorators are functions that modify other functions/classes. They use `@decorator` syntax and wrap the target, adding behavior before/after execution. Common uses: `@property`, `@staticmethod`, `@functools.lru_cache`.", "Advanced", ["functions"]),
      createCard("Explain Python's GIL (Global Interpreter Lock).", "The GIL is a mutex in CPython that allows only one thread to execute Python bytecode at a time. This simplifies memory management but limits true parallelism for CPU-bound tasks. Use multiprocessing for CPU parallelism.", "Concurrency", ["advanced"]),
    ],
  },
  {
    id: "math",
    name: "Discrete Math",
    description: "Mathematical foundations for CS",
    color: "#f59e0b",
    createdAt: Date.now(),
    cards: [
      createCard("What is the difference between permutation and combination?", "Permutation: arrangement where order matters. P(n,r) = n!/(n-r)!. Combination: selection where order doesn't matter. C(n,r) = n!/(r!(n-r)!). Example: arranging 3 books vs choosing 3 books.", "Combinatorics", ["counting"]),
      createCard("What is mathematical induction?", "A proof technique with two steps: (1) Base case - prove the statement for the smallest value (usually n=0 or n=1). (2) Inductive step - assume true for n=k, prove for n=k+1. This proves the statement for all natural numbers.", "Proofs", ["fundamentals"]),
      createCard("Explain the Pigeonhole Principle.", "If n items are placed into m containers and n > m, then at least one container must hold more than one item. Example: among 13 people, at least 2 share a birth month (13 people, 12 months).", "Counting", ["fundamentals"]),
      createCard("What is a graph in discrete math?", "A graph G = (V, E) consists of vertices (V) and edges (E) connecting pairs of vertices. Types: directed/undirected, weighted/unweighted, cyclic/acyclic. Used to model relationships and networks.", "Graph Theory", ["graphs"]),
      createCard("What is modular arithmetic?", "Arithmetic where numbers wrap around after reaching a modulus. a mod n gives the remainder of a/n. Key property: (a+b) mod n = ((a mod n) + (b mod n)) mod n. Used in cryptography, hashing, and clock math.", "Number Theory", ["fundamentals"]),
    ],
  },
]

// -----------------------------------------------
// Default user stats
// -----------------------------------------------

export function getDefaultStats(): UserStats {
  return {
    totalCardsStudied: 0,
    totalCorrectAnswers: 0,
    totalStudyTime: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    xp: 0,
    level: 1,
    sessions: [],
    unlockedAchievements: [],
  }
}
