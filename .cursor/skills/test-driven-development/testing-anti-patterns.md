# Testing Anti-Patterns

**Load this reference when:** writing or changing tests, adding mocks, or tempted to add test-only methods to production code.

## Overview

Tests must verify real behavior, not mock behavior. Mocks are a means to isolate, not the thing being tested.

**Core principle:** Test what the code does, not what the mocks do.

**Following strict TDD prevents these anti-patterns.**

## The Iron Laws

```
1. NEVER test mock behavior
2. NEVER add test-only methods to production classes
3. NEVER mock without understanding dependencies
```

## Anti-Pattern 1: Testing Mock Behavior

**The violation:**
```typescript
// ❌ BAD: Testing that the mock exists
test('renders sidebar', () => {
  render(<Page />);
  expect(screen.getByTestId('sidebar-mock')).toBeInTheDocument();
});
```

**Why this is wrong:**
- You're verifying the mock works, not that the component works
- Test passes when mock is present, fails when it's not
- Tells you nothing about real behavior

**The fix:**
```typescript
// ✅ GOOD: Test real component or don't mock it
test('renders sidebar', () => {
  render(<Page />);  // Don't mock sidebar
  expect(screen.getByRole('navigation')).toBeInTheDocument();
});
```

## Anti-Pattern 2: Test-Only Methods in Production

**The violation:** Adding methods to production classes only used in tests (e.g. `destroy()` only called in `afterEach`).

**Why this is wrong:** Production class polluted with test-only code; violates YAGNI.

**The fix:** Put cleanup or test-only behavior in test utilities, not on the production class.

## Anti-Pattern 3: Mocking Without Understanding

**The violation:** Mocking to "be safe" or because "it might be slow" without understanding what side effects the real method has and whether the test depends on them.

**The fix:** Run test with real implementation first; then add minimal mocking at the right level. Understand the dependency chain before mocking.

## Anti-Pattern 4: Incomplete Mocks

**The violation:** Partial mock with only fields you think you need; downstream code may depend on omitted fields.

**The fix:** Mirror real API completeness; include all fields the system might consume.

## Anti-Pattern 5: Integration Tests as Afterthought

**The violation:** Implementation complete with no tests; "ready for testing."

**The fix:** TDD cycle — write failing test, implement to pass, refactor, then claim complete.

## Quick Reference

| Anti-Pattern | Fix |
|--------------|-----|
| Assert on mock elements | Test real component or unmock it |
| Test-only methods in production | Move to test utilities |
| Mock without understanding | Understand dependencies first, mock minimally |
| Incomplete mocks | Mirror real API completely |
| Tests as afterthought | TDD - tests first |

## Red Flags

- Assertion checks for `*-mock` test IDs
- Methods only called in test files
- Mock setup is >50% of test
- Test fails when you remove mock
- Can't explain why mock is needed
- Mocking "just to be safe"

## The Bottom Line

**Mocks are tools to isolate, not things to test.**

If TDD reveals you're testing mock behavior, you've gone wrong.

Fix: Test real behavior or question why you're mocking at all.
