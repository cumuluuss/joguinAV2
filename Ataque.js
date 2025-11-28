// === Ataque.js ===

// REMOVA as funções playerAtirando e keyPressed do Ataque.js
// Mantenha apenas a classe Ataques:

class Ataques {
  constructor(x, y, direction) {
    this.x = x;
    this.y = y;
    this.w = 5;
    this.h = 5;
    this.speed = 7;
    this.direction = direction;
    this.active = true;
  }

  move() {
    if (this.direction === 'up') this.y -= this.speed;
    else if (this.direction === 'down') this.y += this.speed;
    else if (this.direction === 'left') this.x -= this.speed;
    else if (this.direction === 'right') this.x += this.speed;

    if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
      this.active = false;
    }
  }

  display() {
    fill(0, 0, 255);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }

  checkColisao(inimigo) {
    return collideRectRect(this.x, this.y, this.w, this.h, inimigo.x, inimigo.y, inimigo.w, inimigo.h);
  }

  update() {
    this.move();
    this.display();
  }
}