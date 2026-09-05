import * as Phaser from 'phaser';

export class OfficeScene extends Phaser.Scene {
  constructor() {
    super('office');
    this.stage = 'freelancer';
    this.juniors = 0;
    this.lastUpgrade = null;
  }

  create() {
    this.drawRoom();
    this.scale.on('resize', () => this.drawRoom());
    window.addEventListener('project-complete', () => this.completeFx());
    window.addEventListener('office-upgrade', e => {
      this.lastUpgrade = e.detail;
      this.drawRoom();
    });
    window.addEventListener('stage-change', e => {
      this.stage = e.detail;
      this.drawRoom();
      this.stageFx();
    });
    window.addEventListener('team-change', e => {
      this.juniors = e.detail;
      this.drawRoom();
    });
  }

  completeFx() {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * .24, '+ проект выполнен!', {
      fontFamily: 'system-ui', fontSize: '20px', fontStyle: '700', color: '#8fe3a8'
    }).setOrigin(.5);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  stageFx() {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * .20, '🏢 СТУДИЯ ОТКРЫТА', {
      fontFamily: 'system-ui', fontSize: '28px', fontStyle: '800', color: '#f7d67a'
    }).setOrigin(.5);
    this.tweens.add({ targets: t, scale: 1.12, yoyo: true, hold: 500, duration: 350, onComplete: () => t.destroy() });
  }

  drawRoom() {
    const width = this.scale.width;
    const height = this.scale.height;
    this.children.removeAll();

    const g = this.add.graphics();
    const cx = width / 2;
    const cy = height * .50;
    const studio = this.stage === 'studio';
    const roomW = Math.min(width * (studio ? .72 : .62), studio ? 820 : 680);
    const roomH = Math.min(height * .58, 450);

    g.fillStyle(studio ? 0x29445f : 0x243a56).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx + roomW * .48, cy).lineTo(cx, cy + roomH * .38).lineTo(cx - roomW * .48, cy).closePath().fillPath();
    g.fillStyle(studio ? 0x3b6280 : 0x315071).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx - roomW * .48, cy).lineTo(cx - roomW * .48, cy - roomH * .34).lineTo(cx, cy - roomH * .73).closePath().fillPath();
    g.fillStyle(studio ? 0x456d8c : 0x3a5d80).beginPath().moveTo(cx, cy - roomH * .38).lineTo(cx + roomW * .48, cy).lineTo(cx + roomW * .48, cy - roomH * .34).lineTo(cx, cy - roomH * .73).closePath().fillPath();

    if (!studio) {
      this.drawDesk(g, cx, cy, 0);
      g.fillStyle(0x8d5f43).fillRoundedRect(cx + roomW * .28, cy - 5, 45, 50, 8);
      g.fillStyle(0x4aa36b).fillCircle(cx + roomW * .28 + 22, cy - 27, 22).fillCircle(cx + roomW * .28 + 8, cy - 18, 16).fillCircle(cx + roomW * .28 + 37, cy - 14, 18);
    } else {
      this.drawDesk(g, cx - roomW * .19, cy - 15, 0);
      for (let i = 0; i < Math.min(this.juniors, 3); i++) {
        this.drawDesk(g, cx + roomW * (.02 + i * .14), cy + 20 + (i % 2) * 28, i + 1);
      }
      g.fillStyle(0xc9d5df).fillRoundedRect(cx - roomW * .34, cy - roomH * .29, 120, 70, 6);
      g.lineStyle(3, 0x7191aa).strokeRoundedRect(cx - roomW * .34, cy - roomH * .29, 120, 70, 6);
      g.fillStyle(0x8d5f43).fillRoundedRect(cx + roomW * .34, cy - 15, 50, 58, 8);
      g.fillStyle(0x4aa36b).fillCircle(cx + roomW * .34 + 25, cy - 40, 25);
    }

    this.add.text(cx, cy - roomH * .56, studio ? 'Глава 2 · Маленькая студия' : 'День 1 · Фрилансер', {
      fontFamily: 'system-ui', fontSize: Math.max(18, Math.min(28, width / 34)), fontStyle: '600', color: '#f7fbff'
    }).setOrigin(.5);
    this.add.text(cx, cy + roomH * .31, studio ? 'Нажимай на любой ноутбук, чтобы ускорять проект' : 'Нажимай на ноутбук, чтобы ускорять работу', {
      fontFamily: 'system-ui', fontSize: Math.max(12, Math.min(17, width / 58)), color: '#bcd0e7'
    }).setOrigin(.5);
  }

  drawDesk(g, x, y, index) {
    g.fillStyle(0x7d573e).fillRoundedRect(x - 95, y - 55, 190, 55, 10);
    g.fillStyle(0x4c3327).fillRect(x - 80, y, 12, 65).fillRect(x + 68, y, 12, 65);
    g.fillStyle(0x151d2b).fillRoundedRect(x - 34, y - 98, 68, 44, 6);
    g.fillStyle(index === 0 && this.lastUpgrade === 'laptop2' ? 0x7ed6ff : 0x66a8ff).fillRoundedRect(x - 28, y - 92, 56, 31, 3);
    g.fillStyle(0x202938).fillRoundedRect(x - 25, y + 8, 50, 58, 18);
    g.fillStyle(0xe1b18a).fillCircle(x, y - 8, 19);

    this.add.rectangle(x, y - 76, 90, 60, 0xffffff, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        window.dispatchEvent(new CustomEvent('laptop-click'));
        const glow = this.add.circle(x, y - 76, 38, 0x8cc8ff, .85);
        this.tweens.add({
          targets: glow,
          alpha: 0,
          scale: 1.45,
          duration: 180,
          onComplete: () => glow.destroy()
        });
      });
  }
}
