# Code Review: Habit Tracker App vs SPEC.md

> Review date: 2026-04-05

---

## Acceptance Criteria

### Page Structure & Navigation

1. **[PASS]** Two pages exist: habit list (`app/index.tsx`) and habit creation/edit form (`app/habit-form.tsx`), with navigation between them using `expo-router` Stack navigator (`app/_layout.tsx`).

2. **[PASS]** Empty-state notice — When no habits exist, the list page shows "Create your first habit to get started" (`app/index.tsx:159-161`).

3. **[PASS]** A FAB button at the bottom of the list page navigates to the habit form (`app/index.tsx:175-181`).

### Habit Creation Form

4. **[PASS]** Text input for habit name is present with validation requiring a non-empty trimmed value (`app/habit-form.tsx:150-159`).

5. **[PASS]** Optional text input for description (`app/habit-form.tsx:162-172`).

6. **[PASS]** Completion type selector with three options (Yes/No, Number, Time) is implemented (`app/habit-form.tsx:175-199`).

7. **[PASS]** Day-of-week frequency selector with checkboxes for each day (`app/habit-form.tsx:222-246`).

8. **[PASS]** Save/create button is present and functional (`app/habit-form.tsx:249-257`).

### Post-Creation Behavior

9. **[PASS]** After creation, the form resets state and navigates back to the list (`app/habit-form.tsx:124-131`).

10. **[PASS]** The list refreshes on focus via `useFocusEffect` to display new habits (`app/index.tsx:36-40`).

11. **[PASS]** List is sorted oldest-first by `createdAt` timestamp (`hooks/useHabits.ts:23`).

### Habit Interaction (Tap Actions)

12. **[PASS]** Tapping a habit shows an `Alert` dialog with three options: toggle completion, edit, and delete (`app/index.tsx:42-64`).

13. **[PASS]** "Mark Complete/Incomplete" toggles today's completion status (`hooks/useHabits.ts:51-69`).

14. **[PASS]** "Edit" navigates to the form pre-filled with the habit's data (`app/index.tsx:54`, `app/habit-form.tsx:48-58`).

15. **[PASS]** "Delete" shows a confirmation dialog before deleting (`app/index.tsx:66-79`).

### Data Persistence

16. **[PASS]** Habits are persisted using `@react-native-async-storage/async-storage` (`services/storage.ts`).

### User Input

17. **[PASS]** Multiple meaningful input types are used: text fields, toggleable buttons (completion type, days), and a numeric keyboard input for target values.

### Styling

18. **[PASS]** The app has intentional design choices: consistent colors via a theme system, dark/light mode support, rounded cards, FAB button, status dots, and type badges.

---

## Bugs & Logic Errors

19. **[FAIL]** **Completions wiped on create (new habit).** In `app/habit-form.tsx:108`, the `habitData` object always sets `completions: {}`. This is fine for new habits, but the object is constructed _before_ the `isEditing` branch. While lines 114-118 do restore completions during edit, this pattern is fragile — any early return or future refactor could easily lose completions. Consider building `habitData` differently for create vs. edit.

20. **[WARN]** **`toggleCompletion` falsy-value bug for number/time types.** In `hooks/useHabits.ts:60`, the check `if (current)` will treat a recorded value of `0` as falsy and toggle _to_ the target value, which is correct. However, it also treats `false`, `undefined`, and `null` as falsy, meaning a user who has never recorded a value (`undefined`) toggles to the target — this is the intended behavior, but the mixed `boolean | number` type in `completions` makes the logic confusing and easy to get wrong. Consider narrowing the stored value by completion type.

21. **[FAIL]** **`useHabits` hook is instantiated independently on each screen.** Both `app/index.tsx` and `app/habit-form.tsx` call `useHabits()`, which creates two separate sets of state and two separate `loadHabits` calls. When `addHabit` is called from the form, it updates storage and refreshes the _form's_ local state — but the _list screen's_ state only updates when it regains focus (via `useFocusEffect`). While this works because of the focus refresh, it doubles the amount of storage reads and is architecturally wasteful. A shared context provider would be more idiomatic.

22. **[WARN]** **`isDueToday` and `isCompletedToday` are not memoized properly.** In `hooks/useHabits.ts:71-83`, both `useCallback` wrappers have `[]` (empty) dependency arrays. They capture `getTodayKey()` on each invocation which is correct, but if the app is left open past midnight the date won't refresh until the component re-mounts.

23. **[FAIL]** **Header title is always "New Habit" on first render when editing.** In `app/_layout.tsx:23`, the Stack.Screen for `habit-form` has a static `title: 'New Habit'`. The form uses `useLayoutEffect` (`habit-form.tsx:62-66`) to override it to "Edit Habit", but there's a visible flash of "New Habit" before it switches. The proper fix is to use `screenOptions` or pass the title via route params.

24. **[WARN]** **`Math.random()`-based UUID generator is not cryptographically secure.** In `app/habit-form.tsx:20-27`, the `generateId()` function uses `Math.random()`. While acceptable for a local-only app, `expo-crypto` provides `randomUUID()` if the project upgrades. Collision risk is low but non-zero.

---

## Missing Error Handling

25. **[WARN]** **No user-visible error on load failure.** In `hooks/useHabits.ts:26`, a failed `getHabits` call is silently swallowed with `console.error`. The user sees an empty list with no indication that data failed to load, which is indistinguishable from "no habits created."

26. **[WARN]** **`toggleCompletion` has no try/catch.** In `hooks/useHabits.ts:51-69`, if `storage.updateHabit` throws (e.g., storage full), the error propagates unhandled. No user feedback is given. Compare with `handleSave` in `habit-form.tsx:99-135`, which does wrap in try/catch.

27. **[WARN]** **`deleteHabit` has no error handling at the call site.** In `app/index.tsx:75`, `deleteHabit(habit.id)` is called with no `.catch()` or try/catch. A storage failure would result in an unhandled rejection.

28. **[WARN]** **`storage.deleteHabit` silently succeeds even if the ID doesn't exist.** In `services/storage.ts:60-64`, filtering out a non-existent ID results in the same array — no error or warning is raised. Compare with `updateHabit` (line 50-51) which throws on missing ID — the behavior is inconsistent.

---

## Code Quality Issues

29. **[WARN]** **`getDynamicStyles` recreated every render.** Both `app/index.tsx:90` and `app/habit-form.tsx:138` call `getDynamicStyles(colorScheme)` on every render, which calls `StyleSheet.create()` each time. While React Native caches `StyleSheet.create` results, calling it repeatedly is wasteful. Wrap in `useMemo` keyed on `colorScheme`.

30. **[WARN]** **Hardcoded color literals scattered throughout.** Colors like `'#1E2022'`, `'#2A2D30'`, `'#F8F9FA'`, `'#4CAF50'`, `'#FF9800'`, `'#9E9E9E'` appear directly in styles (`app/index.tsx:195-204`, `app/habit-form.tsx:279-304`) rather than being defined in `constants/theme.ts`. This undermines the theme system.

31. **[WARN]** **Unused imports/components.** The project includes several boilerplate components from the Expo template that are not used by the habit tracker: `components/haptic-tab.tsx`, `components/themed-text.tsx`, `components/themed-view.tsx`, `components/ui/collapsible.tsx`, `components/ui/icon-symbol.tsx`, `components/ui/icon-symbol.ios.tsx`. These add dead code to the project.

32. **[WARN]** **The `useHabits` hook does too much.** It combines data fetching, CRUD operations, completion toggling, and date-based queries in a single 97-line hook. Consider splitting into smaller hooks (e.g., `useHabitCrud`, `useHabitCompletion`).

33. **[WARN]** **Dark mode tint color is `#fff` (white).** In `constants/theme.ts:9`, the dark-mode tint is pure white. This means the FAB button (`app/index.tsx:176`) and save button (`app/habit-form.tsx:250`) become solid white in dark mode, which clashes with day-of-week and completion-type active states (also white), and looks inconsistent.

34. **[WARN]** **No loading / disabled state on the save button.** In `app/habit-form.tsx:249-257`, the save button has no `disabled` prop or visual feedback while `handleSave` is executing. A double-tap could create duplicate habits.

---

## Summary

| Verdict | Count |
|---------|-------|
| PASS    | 18    |
| FAIL    | 3     |
| WARN    | 13    |

**Overall:** The app satisfies the core spec requirements — two screens, navigation, form with all fields, CRUD operations with confirmation, persistence via AsyncStorage, and intentional styling with dark/light mode support. The three FAILs are: (1) fragile completion data handling during edit, (2) duplicated hook instances across screens, and (3) a flash of wrong header title when editing. The WARNs cover missing error feedback, hardcoded colors, performance nits, and potential double-tap issues.
