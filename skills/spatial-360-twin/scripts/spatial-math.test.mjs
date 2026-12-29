import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeAngle,
  yawToMapBearing,
  mapBearingToYaw,
  computeMapBearing,
  computeNorthOffset,
  computeConnectionYaw,
  autoCalibrateConnections,
  computePolygonMetrics,
  syncNode3DFromPlan,
  LruCache,
  findShortestPath,
} from './spatial-math.mjs';

test('angle normalization and compass round-trip preserve heading', () => {
  assert.equal(normalizeAngle(-90), 270);
  assert.equal(normalizeAngle(725), 5);
  assert.equal(normalizeAngle(NaN), 0);

  const northOffset = computeNorthOffset(125, 35);
  assert.equal(northOffset, 90);
  assert.equal(yawToMapBearing(125, northOffset), 35);
  assert.equal(mapBearingToYaw(35, northOffset), 125);
});

test('computeMapBearing follows clockwise-from-North (-Y) convention', () => {
  assert.equal(computeMapBearing({ x: 100, y: 100 }, { x: 100, y: 50 }), 0);
  assert.equal(computeMapBearing({ x: 100, y: 100 }, { x: 150, y: 100 }), 90);
  assert.equal(computeMapBearing({ x: 100, y: 100 }, { x: 100, y: 150 }), 180);
  assert.equal(computeMapBearing({ x: 100, y: 100 }, { x: 50, y: 100 }), 270);
});

test('computeConnectionYaw and autoCalibrateConnections respect floor and building', () => {
  const nodes = {
    A: {
      id: 'A',
      floor: 1,
      building: 'B1',
      position_2d: { x: 0, y: 0 },
      panorama: { north_offset: 90 },
      connections: [{ target_node: 'B', yaw: 0 }, { target_node: 'C', yaw: 45 }],
    },
    B: {
      id: 'B',
      floor: 1,
      building: 'B1',
      position_2d: { x: 50, y: 0 },
      panorama: { north_offset: 0 },
      connections: [],
    },
    C: {
      id: 'C',
      floor: 2,
      building: 'B1',
      position_2d: { x: 50, y: 50 },
      panorama: { north_offset: 0 },
      connections: [],
    },
  };

  assert.equal(computeConnectionYaw(nodes.A, nodes.B), 180);
  assert.equal(computeConnectionYaw(nodes.A, nodes.C), null);
  const updated = autoCalibrateConnections(nodes, { floor: 1 });
  assert.equal(updated, 1);
  assert.equal(nodes.A.connections[0].yaw, 180);
  assert.equal(nodes.A.connections[1].yaw, 45);
});

test('computePolygonMetrics and syncNode3DFromPlan compute scaled metrics', () => {
  const floorCfg = { scale: { width_m: 100, viewbox_width: 1000, viewbox_height: 500 } };
  const metrics = computePolygonMetrics(
    [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }, { x: 0, y: 50 }],
    floorCfg
  );
  assert.deepEqual(metrics, {
    length_m: 10,
    width_m: 5,
    area_m2: 50,
    center: { x: 50, y: 25 },
  });

  const node = { floor: 2, position_2d: { x: 600, y: 300 } };
  assert.deepEqual(syncNode3DFromPlan(node, floorCfg, 4.0), { x: 10, y: 4, z: 5 });
});

test('LruCache refreshes recency on get() and invokes onEvict', () => {
  const evicted = [];
  const cache = new LruCache(2, (_val, key) => evicted.push(key));
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1); // 'a' becomes most-recently used
  cache.set('c', 3); // should evict 'b', not 'a'
  assert.deepEqual(evicted, ['b']);
  assert.equal(cache.has('a'), true);
  assert.equal(cache.has('c'), true);
});

test('findShortestPath handles same-floor turns, floor changes, and cross-building transfers', () => {
  const nodes = {
    L1_A: {
      id: 'L1_A',
      name: 'Lobby',
      floor: 1,
      building: 'North',
      position_2d: { x: 0, y: 0 },
      connections: [{ target_node: 'L1_B', label: 'Hall' }],
    },
    L1_B: {
      id: 'L1_B',
      name: 'Junction',
      floor: 1,
      building: 'North',
      position_2d: { x: 100, y: 0 },
      connections: [
        { target_node: 'L1_C', label: 'South Wing' },
        { target_node: 'L2_S', label: 'Stairs' },
      ],
    },
    L1_C: {
      id: 'L1_C',
      name: 'Bridge Gate',
      floor: 1,
      building: 'North',
      position_2d: { x: 100, y: 100 },
      connections: [{ target_node: 'EXT_1', label: 'Walkway' }],
    },
    L2_S: {
      id: 'L2_S',
      name: 'Floor 2 Gallery',
      floor: 2,
      building: 'North',
      position_2d: { x: 100, y: 0 },
      connections: [],
    },
    EXT_1: {
      id: 'EXT_1',
      name: 'Annex Entry',
      floor: 1,
      building: 'Annex',
      position_2d: { x: 0, y: 0 },
      connections: [],
    },
  };

  const toAnnex = findShortestPath(nodes, 'L1_A', 'EXT_1', { getScale: () => 0.1 });
  assert.deepEqual(toAnnex.path, ['L1_A', 'L1_B', 'L1_C', 'EXT_1']);
  assert.deepEqual(
    toAnnex.instructions.map((s) => s.action),
    ['straight', 'turn_right', 'cross_building', 'arrive']
  );

  const toFloor2 = findShortestPath(nodes, 'L1_A', 'L2_S', { getScale: () => 0.1 });
  assert.deepEqual(toFloor2.instructions.map((s) => s.action), ['straight', 'go_up', 'arrive']);

  assert.equal(findShortestPath(nodes, 'EXT_1', 'L1_A'), null);
});
