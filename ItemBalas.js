// === ItemBalas.js ===
class ItemBalas {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 15;
    this.h = 15;
    this.color = color(0, 100, 255); // Azul para balas
    this.ativo = true;
  }

  display() {
    if (!this.ativo) return;

    fill(this.color);
    noStroke();
    rect(this.x, this.y, this.w, this.h);

    // Desenha uma bala
    fill(200, 200, 255);
    ellipse(this.x + this.w/2, this.y + this.h/2, 8, 4);
  }

  checkColisao(player) {
    if (!this.ativo) return false;

    return collideRectRect(
      this.x, this.y, this.w, this.h,
      player.x, player.y, player.w, player.h
    );
  }

  coletar(player) {
    if (this.ativo && this.checkColisao(player)) {
      player.pegarBalas();
      this.ativo = false;
      console.log("🎁 Item balas coletado!");
      return true;
    }
    return false;
  }
}