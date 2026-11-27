// Baba Tunde's mind: chase, wind up a lunge (telegraphed), dive, stumble when dodged, search a hiding turkey, give up.
export function createBrain() {
  return {
    d: -10, x: 0, state: 'chase', t: 0, cooldown: 2, lungeX: 0, hideT: 0, speed: 0,
    reset(turkeyD) { this.d = turkeyD - 9; this.x = 0; this.state = 'chase'; this.t = 0; this.cooldown = 2.5; this.speed = 0; this.hideT = 0; },
    // tk: {x,d,y,vx,hiding}; ctx: {base, factor, boldness}; returns list of events
    update(dt, tk, ctx) {
      const ev = [], gap = tk.d - this.d;
      this.t += dt; this.cooldown -= dt;
      const follow = (rate, tx) => { this.x += Math.max(-rate * dt, Math.min(rate * dt, tx - this.x)); };
      switch (this.state) {
        case 'chase': {
          const rubber = Math.max(0, (gap - 10) * 0.35);
          this.speed = ctx.base * ctx.factor + rubber;
          this.d += this.speed * dt;
          follow(6 + ctx.boldness * 2, tk.x + tk.vx * 0.3 * ctx.boldness);
          if (tk.hiding && gap > 3 && gap < 26) { this.state = 'search'; this.t = 0; this.hideT = 0; ev.push('search'); }
          else if (gap < 4.4 && this.cooldown <= 0 && !tk.hiding) { this.state = 'windup'; this.t = 0; this.lungeX = tk.x; ev.push('spotted'); }
          break;
        }
        case 'windup':
          this.speed = ctx.base * 0.5; this.d += this.speed * dt; follow(8, tk.x * 0.7 + this.lungeX * 0.3); this.lungeX = this.x;
          if (this.t > 0.55 - ctx.boldness * 0.06) { this.state = 'lunge'; this.t = 0; this.lungeX = this.x; ev.push('lunge'); }
          break;
        case 'lunge': {
          this.speed = ctx.base * 2.6; this.d += this.speed * dt; follow(4, this.lungeX);
          const g2 = tk.d - this.d;
          if (g2 < 1.3) {
            if (Math.abs(tk.x - this.x) < 1.45 && tk.y < 0.85) { this.state = 'grab'; ev.push('caught'); }
            else if (g2 < 0.2) { this.state = 'stumble'; this.t = 0; ev.push('miss'); }
          } else if (this.t > 0.7) { this.state = 'chase'; this.cooldown = 1.2; }
          break;
        }
        case 'stumble':
          this.speed = Math.max(0, this.speed - 40 * dt); this.d += this.speed * dt;
          if (this.t > 1.5) { this.state = 'chase'; this.cooldown = 3.2 - ctx.boldness * 0.6; this.d = Math.min(this.d, tk.d - 5); }
          break;
        case 'search': {
          const target = tk.d - 4.5;
          this.speed = this.d < target ? ctx.base * 0.8 : 0; if (this.d < target) this.d += this.speed * dt;
          follow(3, tk.x + Math.sin(this.t * 2) * 2);
          if (!tk.hiding) { this.state = 'windup'; this.t = 0; this.lungeX = tk.x; ev.push('spotted'); }
          else { this.hideT += dt; if (this.hideT > 3.2) { this.state = 'wander'; this.t = 0; ev.push('lost'); } }
          break;
        }
        case 'wander':
          this.speed = 0; this.d -= 5 * dt;
          if (tk.d - this.d > 17 || this.t > 4) { this.state = 'chase'; this.cooldown = 2.5; }
          if (!tk.hiding && gap < 7) { this.state = 'windup'; this.t = 0; this.lungeX = tk.x; ev.push('spotted'); }
          break;
        case 'grab': this.speed = 0; break;
      }
      if (this.state !== 'grab') this.d = Math.min(this.d, tk.d - 0.9);
      return ev;
    },
  };
}
