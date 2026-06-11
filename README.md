# Command Palette Refactoring

Implementation of a Command Palette in React + TypeScript, styled with Tailwind CSS.

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

## Decisions & Trade-offs

1. **Race Condition Handling (Ref incrementing):**
   Instead of using `AbortController`s which can be overly verbose for simple simulated delays, I used a lightweight `useRef(0)` counter. Every keystroke increments the counter. When the async search promise resolves, it checks if its captured `thisId` matches the current `reqId.current`. If not, it returns early. This guarantees that stale network responses *never* overwrite newer ones under fast typing.

2. **State Machine (`useCommandPalette` hook):**
   I extracted the core logic into a custom hook. Instead of deriving state loosely, I enforced 4 strict visual states (`idle`, `loading`, `results`, `empty`). When `status === "loading"`, we intentionally do *not* clear the previous `results` array immediately. This prevents the UI from jarringly flashing empty every time a new letter is typed.

3. **Word Boundary Prefix Search:**
   The search implements a multi-token prefix match. "go da" splits into tokens `["go", "da"]` and matches "Go to Dashboard" because both tokens are prefixes of words in the haystack. It balances predictability with fuzziness without requiring an external heavy library like `Fuse.js`.

4. **Focus Trap & Accessibility:**
   By strictly adhering to the `aria-activedescendant` combobox pattern, actual DOM focus never leaves the main `<input>` field during keyboard navigation (`ArrowUp`/`ArrowDown`). This meant I could completely avoid over-engineering the focus trap with heavy DOM queries (like `querySelectorAll`). Instead, the trap is a minimalist 2-line `e.preventDefault()` that simply stops `Tab` from escaping the input. Proper ARIA attributes (`combobox`, `listbox`, `option`) ensure full screen-reader compatibility while keeping component library dependencies at zero.

## Corners Cut / Revisit

- **Dynamic Data Grouping:** Rather than hardcoding the layout order of groups, the `useCommandPalette` hook groups results dynamically based on whatever is present in the current search matches. If this were a larger app, we might want to enforce a strict visual order (e.g., "Navigation" *always* comes before "Recent") using a predefined sort index.
- **Debouncing:** I did not implement a debouncer on the input. Since the race condition logic perfectly guarantees correctness, the only downside is slightly more API calls. In a real production app hitting an expensive backend, a 300ms debounce would definitely be added to save network bandwidth.
