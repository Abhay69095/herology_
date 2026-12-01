import * as THREE from 'three';

export interface StrapFrame {
  point: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  pitchX: number;
}

/**
 * Evaluates a point, forward unit tangent, outward YZ normal, and local X-rotation pitch
 * along a planar YZ CatmullRomCurve3 (zero-twist Frenet-free frame).
 */
export function evaluateStrapFrame(
  curve: THREE.CatmullRomCurve3,
  t: number,
  outwardSign: 1 | -1
): StrapFrame {
  const clamped = Math.min(Math.max(t, 0), 1);
  const point = curve.getPointAt(clamped);
  const tangent = curve.getTangentAt(clamped).normalize();
  const ny = -tangent.z * outwardSign;
  const nz = tangent.y * outwardSign;
  const normal = new THREE.Vector3(0, ny, nz).normalize();
  const pitchX = Math.atan2(normal.z, normal.y);
  return { point, tangent, normal, pitchX };
}

/**
 * Returns tapered half-width along parameter t in [0, 1], with optional ogive pointed tongue tip.
 */
export function computeStrapHalfWidth(
  t: number,
  startHalfWidth: number,
  endHalfWidth: number,
  pointedTip: boolean
): number {
  let hw = THREE.MathUtils.lerp(startHalfWidth, endHalfWidth, t);
  if (pointedTip && t > 0.87) {
    const tipT = (t - 0.87) / 0.13;
    hw *= Math.max(0.055, Math.pow(1 - tipT, 0.56));
  }
  return hw;
}

/**
 * 12 o'clock short buckle strap spline anchored flush inside the top lug recess,
 * curving seamlessly around the upper wrist and terminating cleanly at the buckle spring bar (t = 1).
 */
export function createTopBuckleStrapCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, -1.07),  // Flush against round case band between 12h lugs
    new THREE.Vector3(0, -0.068, -1.23), // Centered over 12h spring bar
    new THREE.Vector3(0, -0.25, -1.41),  // Clears downward-curved lug tips smoothly
    new THREE.Vector3(0, -0.76, -1.48),  // Upper wrist crown
    new THREE.Vector3(0, -1.48, -1.30),  // Upper-rear transition
    new THREE.Vector3(0, -2.06, -0.84),  // Descending behind watch
    new THREE.Vector3(0, -2.31, -0.34),  // Inside Keeper 2 & Keeper 1
    new THREE.Vector3(0, -2.335, 0.02),  // Exact buckle spring-bar hinge point (t = 1)
  ]);
}

/**
 * 6 o'clock long perforated tongue strap spline anchored flush inside the bottom lug recess,
 * passing cleanly beneath the front buckle bridge, pierced by tang pin, through both keepers into pointed tip.
 */
export function createBottomTongueStrapCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 1.07),   // Flush against round case band between 6h lugs
    new THREE.Vector3(0, -0.068, 1.23),  // Centered over 6h spring bar
    new THREE.Vector3(0, -0.25, 1.41),   // Clears downward-curved bottom lug tips
    new THREE.Vector3(0, -0.76, 1.48),   // Lower wrist crown
    new THREE.Vector3(0, -1.48, 1.30),   // Lower-rear transition
    new THREE.Vector3(0, -2.08, 0.88),   // Rising cleanly toward buckle opening
    new THREE.Vector3(0, -2.355, 0.42),  // Entering beneath front buckle bridge
    new THREE.Vector3(0, -2.415, 0.14),  // Inside buckle opening (pierced by tang pin)
    new THREE.Vector3(0, -2.41, -0.28),  // Passing through both leather keepers (outside 12h strap)
    new THREE.Vector3(0, -2.23, -0.78),  // Exiting upper keeper cleanly
    new THREE.Vector3(0, -1.87, -1.32),  // Flaring into pointed alligator tip
  ]);
}

/**
 * Generates an ergonomic bolstered watch-strap outer alligator surface or inner tan calfskin bed
 * with outward-verified winding along a planar YZ spline.
 */
export function createPaddedStrapGeometry(
  curve: THREE.CatmullRomCurve3,
  outwardSign: 1 | -1,
  startHalfWidth: number,
  endHalfWidth: number,
  layer: 'outer' | 'lining',
  segments: number,
  pointedTip = false
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const uSamples = [-1.0, -0.82, -0.48, 0.0, 0.48, 0.82, 1.0];
  const cols = uSamples.length;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const { point, normal } = evaluateStrapFrame(curve, t, outwardSign);
    const hw = computeStrapHalfWidth(t, startHalfWidth, endHalfWidth, pointedTip);
    const tipFade =
      pointedTip && t > 0.87 ? Math.max(0.42, 1 - ((t - 0.87) / 0.13) * 0.58) : 1;

    for (let j = 0; j < cols; j++) {
      const u = uSamples[j];
      const absU = Math.abs(u);
      const x = u * hw;

      let offset: number;
      if (layer === 'outer') {
        const edgeWall = absU >= 0.99 ? -0.014 : 0.022;
        const crown = Math.cos(u * Math.PI * 0.5) * 0.032 * tipFade;
        offset = edgeWall + crown;
      } else {
        offset = absU >= 0.96 ? -0.014 : -0.025 * tipFade;
      }

      positions.push(x, point.y + normal.y * offset, point.z + normal.z * offset);
      uvs.push((u + 1) * 0.5, t * 2.1);
    }
  }

  // Flip winding cleanly between outwardSign = +1 (topCurve) and outwardSign = -1 (botCurve)
  const flipFace = (outwardSign === 1) !== (layer === 'lining');
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;

      if (flipFace) {
        indices.push(a, b, c, b, d, c);
      } else {
        indices.push(a, c, b, b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an integrated downward-arching luxury watch lug tapering toward its rounded tip.
 */
export function createCurvedLugGeometry(): THREE.BufferGeometry {
  const profile = new THREE.Shape();
  profile.moveTo(0.0, -0.14);
  profile.lineTo(0.14, -0.145);
  profile.quadraticCurveTo(0.32, -0.17, 0.45, -0.22);
  profile.quadraticCurveTo(0.49, -0.23, 0.495, -0.16);
  profile.quadraticCurveTo(0.45, -0.05, 0.25, 0.05);
  profile.quadraticCurveTo(0.11, 0.11, 0.0, 0.105);
  profile.closePath();

  const geo = new THREE.ExtrudeGeometry(profile, {
    depth: 0.21,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 24,
  });

  geo.translate(0, 0, -0.105);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(z / 0.49, 0, 1);
    const widthScale = 1 - 0.36 * Math.pow(t, 1.15);
    pos.setX(i, pos.getX(i) * widthScale);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a rounded hollow leather keeper ring hugging both overlapped strap layers.
 */
export function createLeatherKeeperGeometry(
  innerHalfW = 0.405,
  innerHalfH = 0.088,
  wall = 0.026,
  bandWidth = 0.132
): THREE.BufferGeometry {
  const outer = new THREE.Shape();
  const ow = innerHalfW + wall;
  const oh = innerHalfH + wall;
  const r = 0.036;

  outer.moveTo(-ow + r, -oh);
  outer.lineTo(ow - r, -oh);
  outer.quadraticCurveTo(ow, -oh, ow, -oh + r);
  outer.lineTo(ow, oh - r);
  outer.quadraticCurveTo(ow, oh, ow - r, oh);
  outer.lineTo(-ow + r, oh);
  outer.quadraticCurveTo(-ow, oh, -ow, oh - r);
  outer.lineTo(-ow, -oh + r);
  outer.quadraticCurveTo(-ow, -oh, -ow + r, -oh);

  const hole = new THREE.Path();
  const ir = 0.022;
  hole.moveTo(-innerHalfW + ir, -innerHalfH);
  hole.lineTo(innerHalfW - ir, -innerHalfH);
  hole.quadraticCurveTo(innerHalfW, -innerHalfH, innerHalfW, -innerHalfH + ir);
  hole.lineTo(innerHalfW, innerHalfH - ir);
  hole.quadraticCurveTo(innerHalfW, innerHalfH, innerHalfW - ir, innerHalfH);
  hole.lineTo(-innerHalfW + ir, innerHalfH);
  hole.quadraticCurveTo(-innerHalfW, innerHalfH, -innerHalfW, innerHalfH - ir);
  hole.lineTo(-innerHalfW, -innerHalfH + ir);
  hole.quadraticCurveTo(-innerHalfW, -innerHalfH, -innerHalfW + ir, -innerHalfH);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: bandWidth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -bandWidth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted arched rose-gold side arm for the tang pin buckle.
 */
export function createBuckleSideArmGeometry(): THREE.BufferGeometry {
  const arm = new THREE.Shape();
  arm.moveTo(-0.2, -0.028);
  arm.quadraticCurveTo(-0.23, 0.032, -0.15, 0.072);
  arm.quadraticCurveTo(0.0, 0.095, 0.16, 0.052);
  arm.quadraticCurveTo(0.21, 0.032, 0.21, -0.01);
  arm.quadraticCurveTo(0.18, -0.032, 0.125, -0.012);
  arm.quadraticCurveTo(0.0, 0.025, -0.14, 0.004);
  arm.quadraticCurveTo(-0.185, -0.008, -0.2, -0.028);

  const geo = new THREE.ExtrudeGeometry(arm, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.022);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createSwordHandGeometry(
  length: number,
  width: number,
  tailLength = 0.1
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -tailLength);
  shape.lineTo(width * 0.56, 0.04);
  shape.lineTo(width * 0.42, length * 0.76);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.42, length * 0.76);
  shape.lineTo(-width * 0.56, 0.04);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}
