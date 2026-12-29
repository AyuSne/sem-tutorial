import { imageAt, magnification, screenSize } from '@/physics/scan-magnification';
import * as THREE from 'three';
import { cols, rows, grayAt, scanFrame, scanGeometry, traceScan, type ScanState } from '@/physics/scan-optics';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { getStageHub } from '@/visualization/renderer/stage-hub';
import type { LensCameraMotion, SceneLabel } from './lens-scene';

export function createScanScene() {
  const { renderer, ensureSize } = getStageHub();
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const camera = new THREE.OrthographicCamera(-20, 20, 15, -15, .1, 200);
  const shell: THREE.Object3D[] = [], faces: THREE.Object3D[] = [];
  const mats = createAlloyLibrary();
  const { group, barrel, part, mesh, basic, line, vec, makeArrow, setArrow, syncNight } =
    createGeometryHelpers(root, mats, shell, faces, true);
  const { upper, lower, hole, sample, radius } = scanGeometry;
  const axial = (z: number) => 8 - (z - upper) * .08;
  const lateral = .04;
  const U = axial(upper), L = axial(lower), P = axial(hole), S = axial(sample);
  const pi = Math.PI;
  const housing = group();
  barrel(housing, 6.57, 6.96, P-.62, U+2.04, 'shield', 'section');
  for (const y of [P-.54, U+1.94]) {
    barrel(housing, 6.2, 7.14, y-.19, y+.19, 'steel', 'section');
    barrel(housing, 6.35, 7.16, y-.05, y+.05, 'lip');
  }

  // A pair of opposing windings generates a transverse field. The X
  // deflection pair sits along scene Z; the Y pair sits along scene X.
  function assembly(y: number) {
    const frame = group();
    frame.position.y = y;
    barrel(frame, 6.05, 6.56, -1.38, 1.38, 'iron', 'section');
    barrel(frame, 5.84, 6.05, -1.25, 1.25, 'ceramic');
    for (const sign of [-1, 1]) barrel(frame, 5.96, 6.57, sign*1.32-.05, sign*1.32+.05, 'lip');
    const poles = Array.from({length:4}, (_,i) => {
      const g = group(frame);
      g.rotation.y = pi * i / 2;
      const ferrite = group(g);
      ferrite.rotation.z = -pi/2;
      mesh(ferrite, new THREE.CylinderGeometry(.62,.62,2.12,40), 'iron').position.y = 4.84;
      for (const x of [3.99, 5.73]) {
        mesh(ferrite,new THREE.CylinderGeometry(1.1,1.1,.14,48), 'liner').position.y = x;
      }
      const turns = group(g);
      for (let j=0;j<12;j++) {
        const turn = mesh(turns,new THREE.TorusGeometry(.94,.066,10,60), 'wire');
        turn.rotation.y = pi/2;
        turn.position.x = 4.14 + j*.137;
      }
      mesh(ferrite,new THREE.CylinderGeometry(1.14,.99,.22,48),'shoe').position.y = 3.78;
      mesh(ferrite,new THREE.CylinderGeometry(1.09,1.09,.06,48),'lip').position.y = 3.64;
      return { g, turns };
    });
    return { frame, poles };
  }
  const top = assembly(U), bottom = assembly(L);

  const stop = group();
  stop.position.y = P;
  barrel(stop,radius*lateral,4.35,-.16,0,'moly','molyFace');
  barrel(stop,4.35,6.54,-.44,.24,'steel','section');
  part(stop,[[1.33,-1.62],[1.5,-1.76],[2.23,-1.76],[5.96,-.65],[5.96,-.44],[4.35,-.44],[4.35,-.17],[1.33,-.17]],'shoe','section');
  const pivot = mesh(stop,new THREE.TorusGeometry(radius*lateral,.048,10,60),basic(0x00a497));
  pivot.rotation.x = pi/2;
  pivot.position.y = .04;

  const target = group();
  target.position.y = S;
  mesh(target,new THREE.CylinderGeometry(5.57,5.6,.49,100),'steel').position.y = -.5;
  mesh(target,new THREE.CylinderGeometry(5.4,5.53,.18,100),'edge').position.y = -.18;
  const wafer = mesh(target,new THREE.BoxGeometry(8.18,.15,5.51),'iron');
  wafer.position.y = -.085;
  const pitch = 200*lateral/cols;
  const pixels = new Uint8Array(cols * rows * 4);
  for (let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const c = grayAt(i,j);
    pixels.set([c,c,c,255],4*((rows-1-j)*cols+i));
  }
  const texture = new THREE.DataTexture(pixels,cols,rows);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const plate = mesh(target,new THREE.PlaneGeometry(cols*pitch,rows*pitch),new THREE.MeshBasicMaterial({map:texture}));
  plate.rotation.x = -pi/2;
  // Keep the specimen at the same physical scale for every drive amplitude.
  const calibration = group(target);
  const full = imageAt(100,2).gray;
  const data = new Uint8Array(full.length*4);
  for (let i=0;i<full.length;i++) {
    data.fill(full[i],4*i,4*i+3);
    data[4*i+3] = 255;
  }
  const overview = new THREE.DataTexture(data,screenSize,screenSize);
  overview.flipY = true;
  overview.colorSpace = THREE.SRGBColorSpace;
  overview.needsUpdate = true;
  const side = 7.5;
  mesh(calibration,new THREE.BoxGeometry(side+.1,.15,side+.1),'iron').position.y = -.085;
  const tile = mesh(calibration,new THREE.PlaneGeometry(side,side),new THREE.MeshBasicMaterial({map:overview}));
  tile.rotation.x = -pi/2;
  const corners = [vec(-1,0,-1),vec(1,0,-1),vec(1,0,1),vec(-1,0,1)];
  const box = line(calibration,[...corners,corners[0]],0x51ebd6,1);
  box.position.y = .03;
  const limits = corners.map(corner => {
    const path = traceScan(corner.x,corner.z,true);
    return line(root, [vec(0,U,0),vec(corner.x*path.atLower,L,corner.z*path.atLower),
      vec(0,P,0),vec(corner.x,S,corner.z)],0x39c8b4,.87);
  });
  const sweep = group(target);
  // This marker represents the drive position while the beam is blanked.
  const blank = mesh(target, new THREE.RingGeometry(.11,.155,32),basic(0x3edde1));
  blank.rotation.x = -pi/2;
  const trace = mesh(sweep,new THREE.PlaneGeometry(1,.058),basic(0xffbc65));
  trace.rotation.x = -pi/2;
  const spot = mesh(target,new THREE.TorusGeometry(.21,.045,8,32),basic(0xffb14b));
  spot.rotation.x = pi/2;
  const straight = new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec(0,U,0),vec(0,L,0)]),
    new THREE.LineDashedMaterial({color:0x8a9498,dashSize:.17,gapSize:.13}));
  straight.computeLineDistances();
  root.add(straight);
  const deviation = line(root,[vec(),vec()],0x4b82cf,.85);
  deviation.frustumCulled = false;
  const axis = line(root,[vec(0,U+3,0),vec(0,S,0)],0x98adb6,.74);
  const hit = mesh(root,new THREE.SphereGeometry(.135,16,12),basic(0xff681b));
  const upperArrow = makeArrow(root,0x5087e2,.074,.22,.47);
  const lowerArrow = makeArrow(root,0x5087e2,.074,.22,.47);
  const field = makeArrow(root,0x00a195,.082,.23,.45);

  // Keep all beam geometry allocated while the drive changes.
  function rayPoint(p: ReturnType<typeof traceScan>, z:number, fraction:number) {
    return vec(p.x*lateral*fraction, axial(z), p.y*lateral*fraction);
  }
  const up = vec(0,1,0);
  const beam = Array.from({length:4},()=>mesh(root,new THREE.CylinderGeometry(.052,.052,1,12),basic(0xff8a20)));
  const references = [-100,-50,0,50,100].map(x => {
    const path = traceScan(x,0,true);
    return line(root,[vec(0,U,0),rayPoint(path,lower,path.atLower),vec(0,P,0),rayPoint(path,sample,1)],0x009d93,.63);
  });
  const guide = new THREE.Line(new THREE.BufferGeometry().setFromPoints([vec(),vec()]),
    new THREE.LineDashedMaterial({color:0x9e8067,dashSize:.26,gapSize:.22}));
  guide.frustumCulled = false;
  root.add(guide);

  function render(s: ScanState, motion: LensCameraMotion) {
    const [w,h] = ensureSize();
    const labels: SceneLabel[] = [];
    if (!renderer || !w || !h) return {labels,w,h};
    syncNight();
    const {cursor, path} = scanFrame(s);
    const winding = s.mode === 0, raster = s.mode === 2, detail = s.detail === 'sample';
    const mag = s.mode===3;
    const radius = side/2 * magnification(s.drive).fraction;
    const dual = mag || raster || (!winding && s.dual);
    const returning = (raster || mag) && cursor.returning;
    plate.visible = wafer.visible = !mag;
    calibration.visible = mag;
    box.scale.set(radius,1,radius);
    for (const outline of limits) {
      outline.visible = mag;
      outline.scale.set(radius,1,radius);
    }
    const {yaw,cy,zoom,fov} = motion;
    const tilt = motion.pitch;
    const range = Math.max(fov,(detail ? 13 : mag ? 16 : 22)*h/w)/zoom;
    camera.top = range/2;
    camera.bottom = -camera.top;
    camera.right = camera.top*w/h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    camera.position.set(80*Math.sin(yaw)*Math.cos(tilt),cy+80*Math.sin(tilt),80*Math.cos(yaw)*Math.cos(tilt));
    camera.lookAt(0,cy,0);
    camera.updateMatrixWorld();

    const open = !winding && s.cut;
    shell.forEach(o=>o.visible=!open);
    faces.forEach(o=>o.visible=open);
    housing.visible = !winding && !detail;
    top.frame.visible = !detail;
    bottom.frame.visible = dual && !detail;
    target.visible = !winding;
    stop.visible = !winding && !detail;
    for (const a of [top,bottom]) a.poles[3].g.visible = !open;
    top.poles.forEach(({turns}, i) => {
      const driven = winding && s.offset !== 0 && (i % 2 === 1) === (s.axis === 'X');
      for (const turn of turns.children) (turn as THREE.Mesh).material = driven ? mats.copper : mats.wire;
    });
    axis.visible = !detail && !winding;
    references.forEach(o=>o.visible = s.mode===1 && dual && s.fan);
    const mid = rayPoint(path,lower,path.atLower);
    // In the isolated upper coil, magnify lateral displacement against
    // the zero-current path so the outgoing velocity and kick stay distinct.
    straight.visible = deviation.visible = winding && s.offset !== 0;
    if (winding) {
      mid.x *= 2;
      mid.z *= 2;
      deviation.geometry.setFromPoints([vec(0,L,0),mid]);
    }
    const through = rayPoint(path,hole,path.atHole);
    const point = rayPoint(path,sample,1);
    if (mag) {
      const correction = side / (200*lateral);
      for (const vertex of [mid,point]) {
        vertex.x *= correction;
        vertex.z *= correction;
      }
    }
    const points = [vec(0,U+3,0),vec(0,U,0),mid,through,point];
    beam.forEach((tube,i)=>{
      tube.visible = !detail && !returning && !(i===3 && path.blocked) && (!winding || i<2);
      const d = points[i+1].clone().sub(points[i]);
      tube.position.copy(points[i]).lerp(points[i+1],.5);
      tube.scale.y = d.length();
      tube.quaternion.setFromUnitVectors(up,d.normalize());
    });
    guide.visible = path.blocked && !winding;
    if (guide.visible) {
      guide.geometry.setFromPoints([through,point]);
      guide.computeLineDistances();
    }
    hit.visible = !returning;
    hit.position.copy(winding ? mid : path.blocked ? through : point);
    spot.visible = !path.blocked && !returning && !mag;
    hit.scale.setScalar(mag ? Math.min(1, radius*2) : 1);
    spot.position.set(point.x,.035,point.z);
    blank.visible = returning && detail;
    blank.position.set(point.x,.022,point.z);
    sweep.visible = raster && !returning;
    trace.scale.x = (cursor.col+.5)*pitch;
    trace.position.set(-4+trace.scale.x/2,.018,point.z);

    const r = Math.hypot(path.x,path.y);
    const direction = vec(path.x,0,path.y).normalize();
    upperArrow.group.visible = !detail && !returning && r>0;
    lowerArrow.group.visible = upperArrow.group.visible && dual;
    field.group.visible = winding && r>0;
    if (r>0) {
      // Match the relative kicks without letting a fixed-size arrowhead
      // reverse a small vector near the centre.
      const size = winding ? 3.15 : 2.45;
      const scale = Math.sqrt(r / 100);
      function arrow(a: typeof upperArrow, at: THREE.Vector3, dir: THREE.Vector3, length:number) {
        setArrow(a,at,dir,length);
        a.group.scale.setScalar(scale);
      }
      arrow(upperArrow, points[1], direction.clone().multiplyScalar(Math.sign(path.a)), size*(dual ? -path.a/path.b : 1));
      arrow(lowerArrow, mid, direction, size);
      if (winding) arrow(field, points[1], vec(-direction.z,0,direction.x), size);
    }

    function label(text:string, p:THREE.Vector3, side:1|-1) {
      const v = p.project(camera);
      labels.push({text,xy:[(1+v.x)*w/2,(1-v.y)*h/2],side,id:''});
    }
    if (s.labels && !mag && !detail && (open || winding)) {
      if (winding) {
        label('X 偏转线圈',vec(0,U,-4.85),-1);
        label('Y 偏转线圈',vec(4.85,U,0),1);
      } else {
        label('上线圈',vec(-4.9,U,.8),-1);
        if (dual) label('下线圈',vec(-4.9,L,.8),-1);
        label(path.blocked?'孔板截停':dual?'扫描支点':'限束孔',path.blocked ? through.clone() : vec(0,P,0),1);
        label('样品面',vec(4.55,S-.13,0),1);
      }
    }
    renderer.render(scene,camera);
    return {labels,w,h};
  }
  return {render};
}
