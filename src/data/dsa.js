export const dsaTopics = [
  {
    id: 'dsa-01-kadane',
    title: '01. Arrays: Maximum Subarray Sum (Kadane’s Algorithm)',
    tag: 'Must-Know',
    concept:
      'At every index, ask one question: "Does adding the current number to the previous running sum help, or is starting fresh at the current number better?" If runningSum drops below 0, carrying negative baggage only hurts future elements—so reset runningSum to current element.',
    codeLanguage: 'java',
    code: `public int maxSubArray(int[] nums) {
    int currSum = nums[0];
    int maxSum = nums[0];
    for (int i = 1; i < nums.length; i++) {
        currSum = Math.max(nums[i], currSum + nums[i]);
        maxSum = Math.max(maxSum, currSum);
    }
    return maxSum; // Time: O(N), Space: O(1)
}`,
    spokenScript:
      'To find the contiguous subarray with the largest sum in O(N) time and O(1) space, I use Kadane’s Algorithm. Brute force checks every pair of start and end indices in O(N^2), which we can eliminate with a greedy invariant: at each element, the best subarray ending right here is either the element itself—meaning we discard any negative running prefix—or the previous subarray sum extended by the current element. I track currSum for the best ending at i, and update global maxSum at every step. Initializing both to nums[0] ensures negative-only arrays work cleanly too.',
    followUps: [
      {
        q: 'What if the array contains all negative numbers like [-5, -2, -9]?',
        a: 'Because we initialize currSum = nums[0] and maxSum = nums[0] (instead of 0!), the algorithm correctly returns -2.',
      },
      {
        q: 'How would you also return the start and end indices of the maximum subarray?',
        a: 'Track a tempStart when starting fresh (when nums[i] > currSum + nums[i]), and update bestStart = tempStart and bestEnd = i whenever currSum > maxSum.',
      },
    ],
  },
  {
    id: 'dsa-02-prefix-sum',
    title: '02. Arrays: Prefix Sum & Subarray Sum Equals K',
    tag: 'Frequently Asked',
    concept:
      'When an array has negative numbers, Sliding Window fails for target sum K—use Prefix Sum + HashMap instead! If prefix[j] - prefix[i] == k, then the subarray from i+1 to j sums to k. So at each step, check how many times (prefixSum - k) appeared earlier.',
    codeLanguage: 'java',
    code: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> prefixCount = new HashMap<>();
    prefixCount.put(0, 1); // Base case: empty prefix sum = 0
    int sum = 0, count = 0;

    for (int num : nums) {
        sum += num;
        count += prefixCount.getOrDefault(sum - k, 0);
        prefixCount.put(sum, prefixCount.getOrDefault(sum, 0) + 1);
    }
    return count; // Time: O(N), Space: O(N)
}`,
    spokenScript:
      'Because the array can contain negative numbers or zeros, a shrinking sliding window won’t work here. Instead, I combine a running Prefix Sum with a HashMap storing how many times each prefix sum has occurred. Notice that if the current prefix sum minus k already exists in the map, then every earlier index with that prefix sum forms a valid contiguous subarray ending here that sums to k. I seed the map with (0, 1) so subarrays starting from index 0 are counted. That brings runtime down from O(N^2) to O(N) time and O(N) space.',
    followUps: [
      {
        q: 'Why can’t we use Sliding Window for Subarray Sum Equals K when negatives exist?',
        a: 'Sliding Window relies on monotonicity: expanding increases the sum and shrinking decreases it. Negative numbers break that guarantee, so shrinking might actually increase the sum.',
      },
    ],
  },
  {
    id: 'dsa-03-dutch-flag',
    title: '03. Arrays: Sort 0s, 1s, 2s (Dutch National Flag)',
    tag: 'Frequently Asked',
    concept:
      'Partition an array of three distinct values in a single O(N) pass and O(1) space using three pointers: low (next slot for 0), mid (current scanner), high (next slot for 2). Note: when swapping nums[mid] with nums[high], do NOT advance mid because the swapped-in value from high hasn’t been inspected yet!',
    codeLanguage: 'java',
    code: `public void sortColors(int[] nums) {
    int low = 0, mid = 0, high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            swap(nums, low++, mid++);
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            swap(nums, mid, high--); // Inspect swapped value before advancing mid
        }
    }
}`,
    spokenScript:
      'Rather than sorting in O(N log N) or doing two counting passes, the Dutch National Flag algorithm sorts 0s, 1s, and 2s in a single O(N) pass with O(1) space. I maintain three pointers: everything left of low is 0, between low and mid is 1, and right of high is 2. While mid <= high, if nums[mid] is 0, I swap it with low and advance both; if it’s 1, I just advance mid; and if it’s 2, I swap it with high and decrement high without advancing mid yet, because the element coming from high still needs to be checked.',
    followUps: [
      {
        q: 'Why do we advance mid when swapping with low, but NOT when swapping with high?',
        a: 'Everything between low and mid has already been scanned and is guaranteed to be 1 (or low == mid), so swapping with low brings a known value. Elements at high are unscanned, so mid must re-evaluate the incoming value.',
      },
    ],
  },
  {
    id: 'dsa-04-anagram-palindrome',
    title: '04. Strings: Valid Anagram & Palindrome Patterns',
    tag: 'Must-Know',
    concept:
      'For anagrams over lowercase English letters, an int[26] frequency array beats sorting (O(N) vs O(N log N)) and beats HashMap overhead: increment for s, decrement for t, and verify all 26 counts equal 0. For Palindrome with non-alphanumerics, use Two Pointers skipping non-letters.',
    codeLanguage: 'java',
    code: `public boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] freq = new int[26];
    for (int i = 0; i < s.length(); i++) {
        freq[s.charAt(i) - 'a']++;
        freq[t.charAt(i) - 'a']--;
    }
    for (int count : freq) {
        if (count != 0) return false;
    }
    return true; // Time: O(N), Space: O(1) (fixed 26)
}`,
    spokenScript:
      'To check if two strings are anagrams, sorting both takes O(N log N) time. We can optimize to O(N) time and O(1) extra space—assuming lowercase ASCII letters—by using a fixed size-26 integer frequency array. First, if lengths differ, return false immediately. Then in one loop, I increment the bucket for each character in s and decrement for t. Finally, if every bucket is zero, the strings are true anagrams. If the input supports full Unicode characters, I simply swap the int[26] array for a HashMap<Character, Integer>.',
    followUps: [
      {
        q: 'How do you handle Unicode or emojis in Valid Anagram?',
        a: 'Replace int[26] with HashMap<Integer, Integer> iterating over code points (s.codePoints()), or HashMap<Character, Integer> for standard UTF-16 chars.',
      },
    ],
  },
  {
    id: 'dsa-05-string-lcp',
    title: '05. Strings: Longest Common Prefix & StringBuilder Parsing',
    tag: 'Frequently Asked',
    concept:
      'Vertical scanning compares character index i across every string simultaneously and stops at the very first mismatch or end-of-string—faster on average when strings differ early without allocating intermediate substrings.',
    codeLanguage: 'java',
    code: `public String longestCommonPrefix(String[] strs) {
    if (strs == null || strs.length == 0) return "";
    for (int i = 0; i < strs[0].length(); i++) {
        char c = strs[0].charAt(i);
        for (int j = 1; j < strs.length; j++) {
            if (i == strs[j].length() || strs[j].charAt(i) != c) {
                return strs[0].substring(0, i);
            }
        }
    }
    return strs[0]; // Time: O(S) total chars, Space: O(1)
}`,
    spokenScript:
      'For Longest Common Prefix, I use vertical scanning to avoid unnecessary substring allocations. I iterate character by character through the first string, and at index i, I verify that every other string has length greater than i and matches that same character. The moment any string ends or mismatches, I immediately return strs[0].substring(0, i). That runs in O(S) worst-case time where S is total characters, with O(1) auxiliary space, and exits early if strings diverge near the start.',
    followUps: [
      {
        q: 'Can you solve this by sorting the array of strings first?',
        a: 'Yes! Sort strs lexicographically, then compare only the first and last strings (O(N log N * L)). Vertical scanning is usually faster because it skips sorting.',
      },
    ],
  },
  {
    id: 'dsa-06-two-sum-topk',
    title: '06. HashMap Frequency: Two Sum & Top-K Frequent Elements',
    tag: 'Must-Know',
    concept:
      'HashMap turns O(N^2) nested lookups into O(N) one-pass complement lookup (check if target - nums[i] is already in the map!). For Top-K Frequent Elements, count frequencies in a HashMap, then either use a Min-Heap of size K (O(N log K)) or Bucket Sort by frequency (O(N)).',
    codeLanguage: 'java',
    code: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) {
            return new int[]{ seen.get(need), i };
        }
        seen.put(nums[i], i);
    }
    throw new IllegalArgumentException("No solution");
}`,
    spokenScript:
      'Two Sum is the classic example of trading O(N) space for O(N) time using a HashMap. Instead of checking every pair in O(N^2), as I iterate through the array I compute the complement, target minus nums[i]. I check if that complement already exists in my HashMap storing value-to-index. Checking before inserting ensures I never pair an element with itself. If found, I immediately return both indices; otherwise I store the current value and index and continue. Similarly, for Top-K Frequent Elements, I build a frequency map first and maintain a size-K Min-Heap in O(N log K) time.',
    followUps: [
      {
        q: 'What if the input array is already sorted—what is the optimal approach?',
        a: 'Use Two Pointers (left=0, right=n-1) instead of a HashMap! That keeps O(N) time while cutting space from O(N) down to O(1).',
      },
    ],
  },
  {
    id: 'dsa-07-group-anagrams',
    title: '07. HashMap Grouping: Group Anagrams',
    tag: 'Frequently Asked',
    concept:
      'Two strings are anagrams iff they share the exact same canonical signature. Instead of sorting every string (O(K log K)), build a canonical key from its int[26] character counts (e.g., "1#0#2#...") in O(K) time and group via map.computeIfAbsent(key, k -> new ArrayList<>()).',
    codeLanguage: 'java',
    code: `public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        char[] chars = s.toCharArray();
        Arrays.sort(chars); // Or build count key "1#0#..." for O(K)
        String key = new String(chars);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values()); // Time: O(N * K log K)
}`,
    spokenScript:
      'To group anagrams together, every anagram needs to map to the exact same canonical key inside a HashMap<String, List<String>>. The cleanest approach is sorting each string’s char array into a key and adding the original word using computeIfAbsent, which takes O(N * K log K) where K is max word length. If strings are very long, I optimize the key generation to O(K) by counting character frequencies in an int[26] array and encoding counts into a delimiter-separated key string.',
    followUps: [
      {
        q: 'Why must the frequency-count key use a delimiter like # between counts?',
        a: 'Without a delimiter, counts [1, 11] and [11, 1] would both produce "111" and collide falsely!',
      },
    ],
  },
  {
    id: 'dsa-08-two-pointers-water',
    title: '08. Two Pointers: Container With Most Water / 3Sum',
    tag: 'Must-Know',
    concept:
      'Two Pointers eliminate an inner loop on sorted data or symmetric boundaries. In Container With Most Water, width always shrinks as pointers move inward—so keeping the shorter wall can NEVER produce a larger area. Always move the shorter pointer inward!',
    codeLanguage: 'java',
    code: `public int maxArea(int[] height) {
    int left = 0, right = height.length - 1, best = 0;
    while (left < right) {
        int h = Math.min(height[left], height[right]);
        best = Math.max(best, h * (right - left));
        if (height[left] < height[right]) left++;
        else right--;
    }
    return best; // Time: O(N), Space: O(1)
}`,
    spokenScript:
      'In Container With Most Water, the area between two lines is limited by the shorter line times the width between them. Starting with pointers at both ends gives us maximum width. At each step, we compute the area and then greedily move whichever pointer points to the shorter line inward. Why? Because moving the taller line inward decreases width while the height is still capped by the shorter line—so it could never beat the current area. Moving the shorter line gives us a chance to find a taller boundary, solving the problem in O(N) time and O(1) space.',
    followUps: [
      {
        q: 'How does the 3Sum problem use Two Pointers?',
        a: 'Sort the array first (O(N log N)), fix nums[i], and run two pointers (left = i+1, right = n-1) to find pairs summing to -nums[i], skipping duplicates on i, left, and right.',
      },
    ],
  },
  {
    id: 'dsa-09-two-pointers-inplace',
    title: '09. Two Pointers (In-Place): Move Zeroes / Remove Duplicates',
    tag: 'Must-Know',
    concept:
      'Use a slow "write" pointer and a fast "read" pointer. Fast scans every element; whenever it finds a valid non-zero (or new unique) item, swap/write it at slow and advance slow. Zero extra memory, preserves relative order.',
    codeLanguage: 'java',
    code: `public void moveZeroes(int[] nums) {
    int write = 0;
    for (int read = 0; read < nums.length; read++) {
        if (nums[read] != 0) {
            int tmp = nums[write];
            nums[write] = nums[read];
            nums[read] = tmp;
            write++;
        }
    } // Time: O(N), Space: O(1)
}`,
    spokenScript:
      'For in-place array compaction like Move Zeroes or Remove Duplicates from a sorted array, I use a fast-and-slow two-pointer pattern. The write pointer tracks the boundary where the next valid non-zero element belongs, while the read pointer scans left to right. Whenever read encounters a non-zero number, I swap it with write and increment write. This preserves the relative order of all non-zero elements, pushes all zeroes to the end automatically, and executes in a single O(N) pass with O(1) extra space.',
    followUps: [
      {
        q: 'Can you minimize writes if the array is mostly zeroes?',
        a: 'Instead of swapping when write == read, only swap if write != read—or overwrite nums[write++] = nums[read] and fill the tail from write to n-1 with zeroes.',
      },
    ],
  },
  {
    id: 'dsa-10-sliding-window',
    title: '10. Sliding Window: Longest Substring Without Repeating Chars',
    tag: 'Must-Know',
    concept:
      'Variable Sliding Window keeps a valid window [left..right]. Expand right every step; if a duplicate violates validity, jump left forward to (lastSeenIndex + 1)—making sure left NEVER moves backward via Math.max(left, map.get(c) + 1)!',
    codeLanguage: 'java',
    code: `public int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> lastSeen = new HashMap<>();
    int left = 0, maxLen = 0;

    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (lastSeen.containsKey(c)) {
            left = Math.max(left, lastSeen.get(c) + 1); // Never move left backward!
        }
        lastSeen.put(c, right);
        maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen; // Time: O(N), Space: O(min(N, charset))
}`,
    spokenScript:
      'To find the longest substring without duplicate characters in O(N) time, I use a dynamic Sliding Window with two pointers, left and right, plus a HashMap tracking each character’s most recent index. As right advances through the string, if the current character already appeared inside the active window, I jump left directly past its previous occurrence using Math.max(left, lastSeen.get(c) + 1)—taking max ensures left never moves backward for stale duplicates outside the window. Then I update the character’s latest index and track the maximum window length right minus left plus one.',
    followUps: [
      {
        q: 'Why is Math.max(left, lastSeen.get(c) + 1) critical?',
        a: 'Consider "abba": when right hits the second "a" at index 3, left is already at 2 (from "bb"). Without Math.max, lastSeen.get(\'a\') + 1 = 1 would erroneously pull left backward into the duplicate "b"s!',
      },
    ],
  },
  {
    id: 'dsa-11-stack-parentheses',
    title: '11. Stack Pattern: Valid Parentheses & Monotonic Stack',
    tag: 'Must-Know',
    concept:
      'Any "nested matching" or "nearest greater/smaller element" problem screams Stack (use ArrayDeque in Java—legacy Stack is synchronized/slow!). Push expected closing brackets on open brackets so closing checks are a single c != stack.pop().',
    codeLanguage: 'java',
    code: `public boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') stack.push(')');
        else if (c == '{') stack.push('}');
        else if (c == '[') stack.push(']');
        else if (stack.isEmpty() || stack.pop() != c) return false;
    }
    return stack.isEmpty(); // Time: O(N), Space: O(N)
}`,
    spokenScript:
      'Valid Parentheses is a classic LIFO matching problem. Using Java’s ArrayDeque as a stack—which is faster than the legacy synchronized Stack class—whenever I see an opening bracket, I actually push its expected closing partner onto the stack. When I encounter a closing bracket, I simply verify the stack isn’t empty and the popped character matches it. At the end, returning stack.isEmpty() catches unclosed opening brackets. It runs in O(N) time and O(N) space.',
    followUps: [
      {
        q: 'What is a Monotonic Stack and when do you use it?',
        a: 'A stack kept strictly increasing or decreasing. Whenever a new element breaks the order, pop elements—solving Next Greater Element or Daily Temperatures in O(N) instead of O(N^2).',
      },
    ],
  },
  {
    id: 'dsa-12-reverse-linkedlist',
    title: '12. LinkedList: Reverse a Linked List (3-Pointer In-Place)',
    tag: 'Must-Know',
    concept:
      'Think of flipping arrows one node at a time without losing the rest of the train: save next = curr.next BEFORE redirecting curr.next = prev, then shift prev = curr and curr = next. When curr hits null, prev is the new head!',
    codeLanguage: 'java',
    code: `public ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode nextTemp = curr.next; // Save link before overwriting!
        curr.next = prev;              // Reverse pointer
        prev = curr;                   // Advance prev
        curr = nextTemp;               // Advance curr
    }
    return prev; // Time: O(N), Space: O(1)
}`,
    spokenScript:
      'To reverse a singly linked list iteratively in O(N) time and O(1) space, I maintain three pointers: prev initialized to null, curr starting at head, and a temporary next pointer inside the loop. Before changing curr.next, I save curr.next into nextTemp so we don’t lose the remainder of the list. Then I flip curr.next to point backward to prev, advance prev to curr, and move curr to nextTemp. Once curr becomes null, prev sits right at the new head.',
    followUps: [
      {
        q: 'What is the space complexity of the recursive reversal version?',
        a: 'O(N) space due to N call-stack frames, whereas the iterative 3-pointer version uses O(1) space and avoids StackOverflowError on long lists.',
      },
    ],
  },
  {
    id: 'dsa-13-fast-slow-pointers',
    title: '13. LinkedList: Fast & Slow Pointers (Cycle & Middle)',
    tag: 'Must-Know',
    concept:
      'Floyd’s Tortoise and Hare moves slow by 1 step and fast by 2 steps. When fast hits the end, slow is exactly at the middle node! If there’s a cycle, fast laps slow inside the loop and they collide—using O(1) space instead of a HashSet.',
    codeLanguage: 'java',
    code: `public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false; // Time: O(N), Space: O(1)
}`,
    spokenScript:
      'Instead of storing visited nodes in a HashSet using O(N) memory, Floyd’s Fast and Slow pointer technique detects cycles and finds middle nodes in O(N) time and O(1) space. Slow moves one node per step while fast moves two nodes per step. As long as fast and fast.next aren’t null, if the list has no cycle, fast reaches the end safely. If a cycle exists, fast enters the loop and closes the gap by one node every iteration until slow and fast collide.',
    followUps: [
      {
        q: 'Once fast and slow collide, how do you find the exact node where the cycle starts?',
        a: 'Reset one pointer back to head while keeping the other at the meeting point, then move BOTH one step at a time—the node where they meet again is the cycle entry!',
      },
    ],
  },
  {
    id: 'dsa-14-binary-search',
    title: '14. Binary Search: Standard & Rotated Sorted Array',
    tag: 'Must-Know',
    concept:
      'Always compute mid = low + (high - low) / 2 to avoid integer overflow! Even in a Rotated Sorted Array, at least ONE half ([low..mid] or [mid..high]) is guaranteed to be strictly sorted—check which half is sorted, see if target lies inside it, and discard the other half in O(log N).',
    codeLanguage: 'java',
    code: `public int searchRotated(int[] nums, int target) {
    int low = 0, high = nums.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;

        if (nums[low] <= nums[mid]) { // Left half is sorted
            if (target >= nums[low] && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {                      // Right half is sorted
            if (target > nums[mid] && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1; // Time: O(log N), Space: O(1)
}`,
    spokenScript:
      'Standard binary search halves the search space in O(log N) time, using low plus (high minus low) over 2 to prevent integer overflow. Even when a sorted array is rotated at a pivot, a key property holds at any midpoint: at least one side—either left-to-mid or mid-to-right—is still completely sorted. So I check which half is sorted by comparing nums[low] <= nums[mid], test whether the target falls cleanly within that sorted range, and eliminate the opposite half every step.',
    followUps: [
      {
        q: 'Why write low + (high - low) / 2 instead of (low + high) / 2?',
        a: 'If low and high are large positive integers (near Integer.MAX_VALUE), low + high overflows into a negative number, causing ArrayIndexOutOfBoundsException.',
      },
    ],
  },
  {
    id: 'dsa-15-trees-recursion',
    title: '15. Recursion & Trees: BFS Level-Order & DFS Traversals',
    tag: 'Frequently Asked',
    concept:
      'Every tree problem is either DFS (recursion: Inorder gives sorted output on a BST; Preorder/Postorder compute heights/paths) or BFS (Queue: capture levelSize = queue.size() before popping so you process one level at a time).',
    codeLanguage: 'java',
    code: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);

    while (!q.isEmpty()) {
        int size = q.size(); // Snapshot current level count!
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        res.add(level);
    }
    return res; // Time: O(N), Space: O(N)
}`,
    spokenScript:
      'For binary trees, I choose between DFS recursion and BFS queue traversal based on the question. DFS—preorder, inorder, or postorder—is concise and ideal for depth, path sums, or validating a BST using inorder traversal. When a problem asks for level-by-level results, shortest path in an unweighted graph, or right-side view, I use BFS with an ArrayDeque queue. The trick to grouping nodes by level is snapshotting int size = q.size() at the start of each while iteration so I only pop the current level’s nodes before adding their children for the next level.',
    followUps: [
      {
        q: 'How do you check if a Binary Tree is a valid BST?',
        a: 'Pass (min, max) bounds recursively down DFS: left child must be strictly in (min, node.val) and right child in (node.val, max) using Long bounds to avoid Integer.MIN/MAX edge cases.',
      },
    ],
  },
];
