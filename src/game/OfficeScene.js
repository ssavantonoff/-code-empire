import * as Phaser from 'phaser';

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('office');
    this.stage = 'freelancer';
    this.employeeCount = 0;
    this.lastUpgrade = null;
  }

  create() {
    this.drawRoom();
    this.scale.on('resize', () => this.drawRoom());
    window.addEventListener('project-complete', () => this.completeFx());
    window.addEventListener('office-upgrade', e => { this.lastUpgrade = e.detail; this.drawRoom(); });
    window.addEventListener('stage-change', e => { this.stage = e.detail; this.drawRoom(); this.stageFx(); });
    window.addEventListener('team-change', e => { this.employeeCount = Number(e.detail) || 0; this.drawRoom(); });
  }

  completeFx() {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * .24, '+ проект выполнен!', { fontFamily: 'system-ui', fontSize: '20px', fontStyle: '700', color: '#8fe3a8' }).setOrigin(.5);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  stageFx() {
    if (this.stage === 'freelancer') return;
    const startup = this.stage === 'startup';
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * .20, startup ? '🚀 СТАРТАП ЗАПУЩЕН' : '🏢 СТУДИЯ ОТКРЫТА', { fontFamily: 'system-ui', fontSize: '28px', fontStyle: '800', color: '#f7d67a' }).setOrigin(.5);
    this.tweens.add({ targets: t, scale: 1.12, yoyo: true, hold: 500, duration: 350, onComplete: () => t.destroy() });
  }

  drawRoom() {
    const width = this.scale.width;
    const height = this.scale.height;
    this.children.removeAll();
    const g = this.add.graphics();
    const cx = width / 2;
    const cy = height * .50;
    const freelancer = this.stage === 'freelancer';
    const startup = this.stage === 'startup';
    const roomW = Math.min(width * (freelancer ? .62 : .78), freelancer ? 680 : 900);
    const roomH = Math.min(height * .60, 460);

    g.fillStyle(startup ? 0x263b57 : freelancer ? 0x243a56 : 0x29445f).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx + roomW * .48, cy).lineTo(cx, cy + roomH * .38).lineTo(cx - roomW * .48, cy).closePath().fillPath();
    g.fillStyle(startup ? 0x365578 : freelancer ? 0x315071 : 0x3b6280).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx - roomW * .48, cy).lineTo(cx - roomW * .48, cy - roomH * .34).lineTo(cx, cy - roomH * .73).closePath().fillPath();
    g.fillStyle(startup ? 0x41678d : freelancer ? 0x3a5d80 : 0x456d8c).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx + roomW * .48, cy).lineTo(cx + roomW * .48, cy - roomH * .34).lineTo(cx, cy - roomH * .73).closePath().fillPath();

    if (freelancer) {
      this.drawDesk(g, cx, cy, 0);
      g.fillStyle(0x8d5f43).fillRoundedRect(cx + roomW * .28, cy - 5, 45, 50, 8);
      g.fillStyle(0x4aa36b).fillCircle(cx + roomW * .28 + 22, cy - 27, 22).fillCircle(cx + roomW * .28 + 8, cy - 18, 16).fillCircle(cx + roomW * .28 + 37, cy - 14, 18);
    } else {
      this.drawDesk(g, cx - roomW * .27, cy - 35, 0);
      const positions = [[-.06,-10],[.12,-10],[.29,-10],[.00,80],[.18,80],[.35,80]];
      for (let i = 0; i < Math.min(this.employeeCount, 6); i++) {
        const [xo, yo] = positions[i];
        this.drawDesk(g, cx + roomW * xo, cy + yo, i + 1);
      }
      g.fillStyle(0xc9d5df).fillRoundedRect(cx - roomW * .39, cy - roomH * .31, 120, 70, 6);
      g.lineStyle(3, 0x7191aa).strokeRoundedRect(cx - roomW * .39, cy - roomH * .31, 120, 70, 6);
      if (startup) {
        g.fillStyle(0x172235).fillRoundedRect(cx + roomW * .37, cy - roomH * .30, 72, 116, 8);
        for (let i = 0; i < 4; i++) {
          g.fillStyle(0x6fa8ff).fillRoundedRect(cx + roomW * .385, cy - roomH * .275 + i * 25, 45, 12, 3);
          g.fillStyle(0x8fe3a8).fillCircle(cx + roomW * .44, cy - roomH * .269 + i * 25, 3);
        }
      }
    }

    const title = freelancer ? 'День 1 · Фрилансер' : startup ? 'Глава 3 · Стартап' : 'Глава 2 · Маленькая студия';
    this.add.text(cx, cy - roomH * .56, title, { fontFamily: 'system-ui', fontSize: Math.max(18, Math.min(28, width / 34)), fontStyle: '600', color: '#f7fbff' }).setOrigin(.5);
    const footer = freelancer ? 'Нажимай на ноутбук, чтобы ускорять работу' : startup ? 'Развивай продукт, пользователей и инфраструктуру' : `Команда: ${this.employeeCount}/6 · нажимай на любой ноутбук`;
    this.add.text(cx, cy + roomH * .34, footer, { fontFamily: 'system-ui', fontSize: Math.max(12, Math.min(17, width / 58)), color: '#bcd0e7' }).setOrigin(.5);
  }

  drawDesk(g, x, y, index) {
    g.fillStyle(0x7d573e).fillRoundedRect(x - 78, y - 48, 156, 48, 9);
    g.fillStyle(0x4c3327).fillRect(x - 65, y, 10, 54).fillRect(x + 55, y, 10, 54);
    g.fillStyle(0x151d2b).fillRoundedRect(x - 30, y - 86, 60, 38, 6);
    g.fillStyle(index === 0 && this.lastUpgrade === 'laptop2' ? 0x7ed6ff : 0x66a8ff).fillRoundedRect(x - 25, y - 80, 50, 27, 3);
    g.fillStyle(0x202938).fillRoundedRect(x - 22, y + 7, 44, 50, 16);
    g.fillStyle(0xe1b18a).fillCircle(x, y - 7, 17);
    this.add.rectangle(x, y - 66, 82, 56, 0xffffff, 0).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      window.dispatchEvent(new CustomEvent('laptop-click'));
      const glow = this.add.circle(x, y - 66, 34, 0x8cc8ff, .85);
      this.tweens.add({ targets: glow, alpha: 0, scale: 1.45, duration: 180, onComplete: () => glow.destroy() });
    });
  }
}
