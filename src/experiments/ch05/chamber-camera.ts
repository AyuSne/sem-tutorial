import { clearance, annulus, defaultWD, mount, radians } from '../../physics/chamber';
import type { View } from './chamber-scene';
import * as THREE from 'three';

export function frame(view: View, width: number, height: number) {
  const { mode, wd, pitch, bias, zoom } = view;
  const aspect = width / height;
  const compact = width < 510;
  const level = wd - defaultWD + mount.gridHeight;
  const near = zoom > 1;
  const full = zoom < 1;
  const broad = bias < 0 || Math.abs(view.yaw) > 38;
  const heave = Math.abs(Math.sin(pitch * radians));
  if (full) return { center: -1.5, middle: wd / 2 + 0.45,
    half: Math.max(wd / 2 + 7.8 + heave * 4, 22.6 / aspect) };
  if (mode === 0) {
    if (near) return {center: -14.7, middle: level, half: Math.max(4.55, 6.95 / aspect)};
    const right = broad ? 8 : 5;
    return { center: (right - 22) / 2, middle: level * 0.58 + 0.9,
      half: Math.max((right + 22) / (2 * aspect), 7.25 + Math.abs(level) * 0.55 + heave * 3) };
  }
  if (mode === 1) return near
    ? { center: 0, middle: wd + 2, half: Math.max(5.1, 5.8 / aspect) }
    : { center: 0, middle: (wd + 5) / 2, half: Math.max((wd + 5) / 2 + 2.55, 7.5 / aspect) };
  if (mode === 2) return { center: 0, middle: (wd - annulus.offset) * (near ? .78 : .55),
    half: Math.max((near ? 6.6 : 8.3) / aspect, (near ? 3.5 : 5.2) + wd * .38 + heave * 1.6) };
  return {center: near ? 8 : 5, middle: (wd - 3.3) * (near ? 1 : .64),
    half: Math.max((near ? 6 : 12) / aspect, near ? 4.2 : 6 + wd * .35 + (compact ? 1 : 0))};
}

export function annotations(host: HTMLElement) {
  const ns = 'http://www.w3.org/2000/svg';
  const sheet = document.createElementNS(ns, 'svg');
  sheet.classList.add('chamber-notes');
  sheet.setAttribute('aria-hidden','true');
  host.append(sheet);
  function draw(view: View, camera: THREE.Camera, width: number, height: number) {
    sheet.replaceChildren();
    sheet.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    const { wd, mode, yaw, pitch, inserted, eds, zoom } = view;
    if (Math.abs(yaw) > 38 || Math.abs(pitch) > 48) return;
    const level = wd - defaultWD + mount.gridHeight;
    const small = width < 510;
    const font = small ? 11.5 : 13;
    const full = zoom < 1;
    const near = zoom > 1;
    const angle = mount.edsAngle * radians;
    function note(title: string, point: number[], left: number, top: number, emphasis = false) {
      const position = new THREE.Vector3(...point).project(camera);
      if (Math.abs(position.x) > .98 || Math.abs(position.y) > .98) return;
      const anchorX = (1 + position.x) * width / 2;
      const anchorY = (1 - position.y) * height / 2;
      const targetX = Math.max(36, Math.min(width-36, width * left));
      const targetY = height * top;
      const night = document.body.classList.contains('night');
      const color = night ? (emphasis ? '#ffb780' : '#ecebe0') : emphasis ? '#9f401d' : '#333c39';
      const stem = document.createElementNS(ns,'path');
      const dot = document.createElementNS(ns,'circle');
      const label = document.createElementNS(ns,'text');
      const offset = targetY < anchorY ? 11 : -11;
      stem.setAttribute('d', 'M' + anchorX + ',' + anchorY + ' L' + targetX + ',' + (targetY + offset));
      stem.setAttribute('stroke', color);
      stem.setAttribute('opacity', '.74');
      dot.setAttribute('cx', String(anchorX));
      dot.setAttribute('cy', String(anchorY));
      dot.setAttribute('r', '2.8');
      dot.setAttribute('fill', color);
      dot.setAttribute('stroke','#faf9f4');
      label.textContent = title;
      label.setAttribute('x', String(targetX));
      label.setAttribute('y', String(targetY));
      label.setAttribute('fill',color);
      label.setAttribute('text-anchor','middle');
      label.setAttribute('dominant-baseline','central');
      label.setAttribute('font-size',String(font));
      label.setAttribute('stroke',night ? '#22292c' : '#f7f6ef');
      label.setAttribute('stroke-width','4');
      label.setAttribute('paint-order','stroke');
      sheet.append(stem,dot,label);
    }
    if (clearance(wd,view.tilt,inserted)<=0) {
      const tilt = view.tilt*radians;
      note('台缘上限',[-mount.holder*Math.cos(tilt),mount.holder*Math.sin(tilt),0],.18,.55,true);
      note(inserted?'探头下缘':'护圈下缘',[inserted ? 3.7 : 2,wd-(inserted ? annulus.offset : .24),0],.83,.32,true);
      return;
    }
    if (full) {
      note('ET', [-10,level,0], .16, .18);
      if (eds) note('EDS', [mount.edsDistance*Math.cos(angle),wd-defaultWD+mount.edsDistance*Math.sin(angle),0], .86,.17);
      if (inserted) note('四瓣环', [-4,wd-annulus.offset,0], .31,.09);
      note('倾转轴', [0,0,5.3], .78,.86);
    } else if (mode === 0) {
      note('倍增极', [-17.4,level+.6,0], .13, .13);
      note('光导', [-13.5,level+.5,0], near ? .55 : .315, .14);
      note('收集栅', [-10,level+1,0], near ? .845 : .485, .14, true);
      note('闪烁体', [-11.65,level-.8,0], near ? .73 : .40, .82, true);
      note('光阴极', [-15.64,level-.82,0], near ? .37 : .18, .82);
      if (near) note('阳极', [-18.68,level-.52,0], .12,.82);
      else note('束斑', [0,0,0], .58, .75);
    } else if (mode === 1) {
      note('镜筒内环', [-2.2,wd+5,0], .19, .12, true);
      note('物镜通孔', [1.4,wd+.24,0], .82,.36);
      if (!near) note('返回电子', [-.3,wd*.53,0], .21,.65,true);
    } else if (mode === 2) {
      if (inserted && pitch > -15) note('四瓣环',[-3.7,wd-annulus.offset,0],.23,.16,true);
      if (!near) note('落点',[0,0,0],.79,.72);
    } else if (eds) {
      note('入射窗',[mount.edsDistance*Math.cos(angle),wd-defaultWD+mount.edsDistance*Math.sin(angle),0],.76,.62,true);
      if (!near) note('X 射线',[3.68,(wd-3.34)*.5,0],.60,.8);
    }
  }
  return {draw, remove: () => sheet.remove()};
}
