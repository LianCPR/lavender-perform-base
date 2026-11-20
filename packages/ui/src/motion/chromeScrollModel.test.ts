import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  CHROME_SETTLE_STEPS,
  initialChromeScrollState,
  reduceChromeScroll,
  settleValueFor,
  type ChromeScrollState,
} from './chromeScrollModel.ts';

function scrollThrough(offsets: number[]): ChromeScrollState {
  return offsets.reduce(reduceChromeScroll, initialChromeScrollState());
}

test('the first sample only establishes a baseline', () => {
  const state = scrollThrough([400]);
  assert.equal(state.primed, true);
  assert.equal(state.lastOffset, 400);
  assert.equal(state.collapsed, false);
  assert.equal(state.travel, 0);
});

test('the chrome collapses only after enough downward travel', () => {
  assert.equal(scrollThrough([0, 20]).collapsed, false);
  assert.equal(scrollThrough([0, 32]).collapsed, true);
});

test('returning needs less travel than hiding', () => {
  const collapsed = scrollThrough([0, 40]);
  assert.equal(collapsed.collapsed, true);
  // 24px back up is enough.
  assert.equal(reduceChromeScroll(collapsed, 16).collapsed, false);
});

test('trackpad jitter does not flap the chrome', () => {
  // Down, a 2px reversal, down again: the reversal must not reset the downward
  // travel, so the bar still hides on the same gesture.
  const state = scrollThrough([0, 20, 18, 40]);
  assert.equal(state.collapsed, true);
  // Once hidden, a 10px upward wobble is not enough to bring it back.
  assert.equal(reduceChromeScroll(state, 30).collapsed, true);
});

test('the chrome is always expanded at the top of the page', () => {
  const collapsed = scrollThrough([0, 40]);
  assert.equal(reduceChromeScroll(collapsed, 4).collapsed, false);
  // Rubber-band overshoot above the top counts as the top too.
  assert.equal(reduceChromeScroll(collapsed, -60).collapsed, false);
});

test('settle is 0 at rest and 1 once content is under the chrome', () => {
  assert.equal(settleValueFor(0), 0);
  assert.equal(settleValueFor(48), 0.5);
  assert.equal(settleValueFor(96), 1);
  assert.equal(settleValueFor(900), 1);
});

test('settle never goes negative and is quantised', () => {
  assert.equal(settleValueFor(-20), 0);
  const values = new Set<number>();
  for (let offset = 0; offset <= 140; offset += 1) values.add(settleValueFor(offset));
  assert.ok(values.size <= CHROME_SETTLE_STEPS + 1);
  for (const value of values) assert.ok(value >= 0 && value <= 1);
});
