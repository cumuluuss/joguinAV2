// === ParedeEspinhos.js ===
class Espinhos extends Parede {
  constructor(x, y, w, h) {
    super(x, y, w, h);
    this.color = color(255, 0, 0); // Vermelho para espinhos
    this.dano = 1;
    this.cooldown = 0;
  }

  display() {
    fill(this.color);
    noStroke();
    rect(this.x, this.y, this.w, this.h);

    // Desenha detalhes de espinhos (opcional)
    fill(150, 0, 0);
    for (let i = 0; i < this.w; i += 10) {
      for (let j = 0; j < this.h; j += 10) {
        if ((i + j) % 20 === 0) {
          triangle(
            this.x + i, this.y + j,
            this.x + i + 5, this.y + j + 8,
            this.x + i + 10, this.y + j
          );
        }
      }
    }
  }

  // ✅ A classe Espinhos herda checkColisao da classe Parede
  // então não precisa redeclarar, a menos que queira comportamento diferente

  update(player) {
    // Atualiza cooldown
    if (this.cooldown > 0) {
      this.cooldown--;
    }

    // Usa checkColisao herdado da classe Parede
    let colidindo = this.checkColisao(player);

    if (colidindo && !player.invencivel && this.cooldown === 0) {
      console.log("Espinho causando dano ao player!");
      player.tomandoDano();
      this.cooldown = 60; // 1 segundo de cooldown entre danos
    }
  }
}