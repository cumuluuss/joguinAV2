// === Espadinha.js ===
class Espadinha {
  constructor(x, y, direction) {
    this.x = x;
    this.y = y;
    this.w = 30;
    this.h = 30;
    this.direction = direction;
    this.dano = 1;
    this.cooldown = 0;
    this.ativa = false;
    this.duracao = 10; // Reduzi para 10 frames (~0.16 segundos)
    this.tempoAtiva = 0;
  }

  display() {
    if (!this.ativa) return;

    fill(255, 215, 0); // Cor dourada
    noStroke();

    // Desenha um cone/triângulo baseado na direção
    switch(this.direction) {
      case 'up':
        triangle(
          this.x, this.y - 25,
          this.x - 20, this.y,
          this.x + 20, this.y
        );
        break;
      case 'down':
        triangle(
          this.x, this.y + 25,
          this.x - 20, this.y,
          this.x + 20, this.y
        );
        break;
      case 'left':
        triangle(
          this.x - 25, this.y,
          this.x, this.y - 20,
          this.x, this.y + 20
        );
        break;
      case 'right':
        triangle(
          this.x + 25, this.y,
          this.x, this.y - 20,
          this.x, this.y + 20
        );
        break;
    }
  }

  ativar(x, y, direction) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.ativa = true;
    this.tempoAtiva = this.duracao;
    this.cooldown = 30; // 0.5 segundos de cooldown (60 frames = 1 segundo)
    console.log("⚔️ Espadinha ativada! Cooldown: 0.5s");
  }

  update() {
    // Atualiza cooldown
    if (this.cooldown > 0) {
      this.cooldown--;
    }

    // Atualiza duração do ataque
    if (this.ativa) {
      this.tempoAtiva--;
      if (this.tempoAtiva <= 0) {
        this.ativa = false;
      }
    }

    this.display();
  }

  checkColisao(inimigo) {
    if (!this.ativa) return false;

    // Área de colisão maior para a espada
    let areaW, areaH, areaX, areaY;

    switch(this.direction) {
      case 'up':
        areaW = 40;
        areaH = 25;
        areaX = this.x - 20;
        areaY = this.y - 25;
        break;
      case 'down':
        areaW = 40;
        areaH = 25;
        areaX = this.x - 20;
        areaY = this.y;
        break;
      case 'left':
        areaW = 25;
        areaH = 40;
        areaX = this.x - 25;
        areaY = this.y - 20;
        break;
      case 'right':
        areaW = 25;
        areaH = 40;
        areaX = this.x;
        areaY = this.y - 20;
        break;
    }

    return collideRectRect(
      areaX, areaY, areaW, areaH,
      inimigo.x, inimigo.y, inimigo.w, inimigo.h
    );
  }
}