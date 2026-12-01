import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStrapHalfWidth,
  createBottomTongueStrapCurve,
  createTopBuckleStrapCurve,
  evaluateStrapFrame,
} from './watchGeometry';

test('12h and 6h straps anchor flush inside the lug spring-bar recess with outward front normals', () => {
  const topCurve = createTopBuckleStrapCurve();
  const botCurve = createBottomTongueStrapCurve();

  const topLug = evaluateStrapFrame(topCurve, 0, 1);
  const botLug = evaluateStrapFrame(botCurve, 0, -1);

  // Flush against circular case band at |z| = 1.07 (inside lug span 0.92..1.42)
  assert.ok(Math.abs(topLug.point.z + 1.07) < 0.02);
  assert.ok(Math.abs(botLug.point.z - 1.07) < 0.02);

  // Outward normal faces dial (+Y) at both lug ends so front view displays alligator cushion cleanly
  assert.ok(topLug.normal.y > 0.7);
  assert.ok(botLug.normal.y > 0.7);
});

test('overlapping 6h tongue strap clears the 12h buckle strap radially without intersecting', () => {
  const topCurve = createTopBuckleStrapCurve();
  const botCurve = createBottomTongueStrapCurve();

  // Compare rear overlap zone around keepers (z ~ -0.22 .. -0.28)
  const topEnd = evaluateStrapFrame(topCurve, 1, 1);
  const botMid = evaluateStrapFrame(botCurve, 0.74, -1);

  assert.ok(topEnd.normal.y < -0.8);
  assert.ok(botMid.normal.y < -0.8);
  // Bottom tongue passes further outward (-Y) than top buckle strap
  assert.ok(botMid.point.y < topEnd.point.y - 0.04);
});

test('pointed tongue tip narrows cleanly from lug shoulder width to ogive point', () => {
  const lugHalfWidth = computeStrapHalfWidth(0, 0.43, 0.365, true);
  const midHalfWidth = computeStrapHalfWidth(0.5, 0.43, 0.365, true);
  const tipHalfWidth = computeStrapHalfWidth(1.0, 0.43, 0.365, true);

  assert.equal(lugHalfWidth, 0.43);
  assert.ok(midHalfWidth < lugHalfWidth && midHalfWidth > 0.38);
  assert.ok(tipHalfWidth < 0.05);
});
