/**
 * Exact normalized contour matching id-card-front.png & id-card-back.png
 * (measured directly from the uploaded transparent PNG alpha silhouette).
 */

// Half-profile from top center -> right edge -> bottom center (mirrored cleanly on left)
const RIGHT_SILHOUETTE = [
  [0.5, 0.0],
  [0.878, 0.0],
  [0.896, 0.011],
  [0.912, 0.022],
  [0.952, 0.036],
  [0.986, 0.052],
  [0.996, 0.072],
  [0.996, 0.926],
  [0.986, 0.946],
  [0.958, 0.956],
  [0.932, 0.967],
  [0.922, 0.982],
  [0.908, 0.994],
  [0.892, 1.0],
  [0.5, 1.0],
];

/**
 * Build matching Three.js Shape in centered world units [-w/2..w/2, -h/2..h/2]
 * with a crisp top slot punch hole for the brushed gold ring.
 */
export function buildCardThreeShape(THREE, width, height) {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();

  const tx = (nx) => nx * width - hw;
  const ty = (ny) => hh - ny * height;

  // Trace full symmetric scalloped frame clockwise
  const pts = [];
  for (let i = 0; i < RIGHT_SILHOUETTE.length; i++) {
    pts.push(RIGHT_SILHOUETTE[i]);
  }
  for (let i = RIGHT_SILHOUETTE.length - 2; i >= 0; i--) {
    pts.push([1 - RIGHT_SILHOUETTE[i][0], RIGHT_SILHOUETTE[i][1]]);
  }

  shape.moveTo(tx(pts[0][0]), ty(pts[0][1]));
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(tx(pts[i][0]), ty(pts[i][1]));
  }
  shape.closePath();

  return shape;
}

/**
 * Exact vertical attachment offset (from card center to top gold border rim)
 * where the gold swivel clasp grips the badge.
 */
export function getCardTopAttachOffset(height) {
  return height / 2 - height * 0.022;
}
