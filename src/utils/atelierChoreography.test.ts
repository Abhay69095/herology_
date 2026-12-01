import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ATELIER_CHAPTERS,
  ATELIER_FINISH_OPTIONS,
  getActiveChapterIndex,
  getInitialAtelierState,
} from './atelierChoreography';

test('ATELIER_CHAPTERS includes all five angles including cobalt front, macro, side loop, exploded, and 6-notch caseback', () => {
  assert.equal(ATELIER_CHAPTERS.length, 5);
  assert.equal(ATELIER_CHAPTERS[0].id, 'dial-front');
  assert.equal(ATELIER_CHAPTERS[2].id, 'lateral-profile');
  assert.ok(ATELIER_CHAPTERS[3].cameraState.explode > 0.7);
  assert.equal(ATELIER_CHAPTERS[4].id, 'caseback-engraving');
  assert.ok(ATELIER_CHAPTERS[4].cameraState.cameraZ < -2);
});

test('ATELIER_FINISH_OPTIONS starts with the cobalt-rose reference finish', () => {
  assert.equal(ATELIER_FINISH_OPTIONS[0].id, 'cobalt-rose');
  assert.equal(ATELIER_FINISH_OPTIONS.length, 4);
});

test('getInitialAtelierState returns an isolated copy of Chapter 01 camera coordinates', () => {
  const initial = getInitialAtelierState();
  assert.equal(initial.cameraZ, ATELIER_CHAPTERS[0].cameraState.cameraZ);
  initial.cameraZ = 999;
  assert.notEqual(ATELIER_CHAPTERS[0].cameraState.cameraZ, 999);
});

test('getActiveChapterIndex clamps scroll progress accurately across chapter boundaries', () => {
  assert.equal(getActiveChapterIndex(-0.2), 0);
  assert.equal(getActiveChapterIndex(0), 0);
  assert.equal(getActiveChapterIndex(0.25), 1);
  assert.equal(getActiveChapterIndex(0.5), 2);
  assert.equal(getActiveChapterIndex(0.75), 3);
  assert.equal(getActiveChapterIndex(1), 4);
  assert.equal(getActiveChapterIndex(1.5), 4);
});
