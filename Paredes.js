class Parede {
  constructor(x,y,w,h){
    this.x =x;
    this.y =y;
    this.w =w;
   this.h =h;
  }
  display(){
    fill(200,0,200)
    noStroke();
    rect(this.x,this.y,this.w,this.h);
  }
  checkColisao(Player){
    return collideRectRect(this.x,this.y,this.w,this.h,Player.x,Player.y,Player.w,Player.h);
  }
}