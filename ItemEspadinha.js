class ItemEspadinha {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 15;
    this.h = 15;
    this.color = color(255, 215, 0); // Dourado
    this.ativo = true;
  }

  display() {
    if (!this.ativo) return;

    fill(this.color);
    noStroke();
    rect(this.x, this.y, this.w, this.h);

    // Desenha uma espada simples
    fill(200, 200, 200);
    rect(this.x + 5, this.y + 2, 5, 11); // Lâmina
    rect(this.x + 3, this.y + 8, 9, 3);  // Empunhadura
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
      player.pegarEspadinha();
      this.ativo = false;
      console.log("🎁 Item espadinha coletado!");
      return true;
    }
    return false;
  }
}