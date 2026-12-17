// Voxel probes. Cast rays through static furniture, storing diffuse return
// from the first surface and the cosine-independent ambient visibility.
#include <algorithm>
#include <cmath>
#include <random>
#include <cstdio>
#include <chrono>
using namespace std;
struct RGB {float r,g,b;
 RGB operator+(RGB c)const{return {r+c.r,g+c.g,b+c.b};}
 RGB operator*(float f)const{return {r*f,g*f,b*f};}
};
constexpr int X=144,Y=54,Z=90;
unsigned char voxel[Z][Y][X];
float sq(float x){return x*x;}
int packByte(float x){return clamp(int(x*255+.5f),0,255);}
void partyGrid(int layout);
int main(){
 auto start=chrono::steady_clock::now();
 mt19937 gen(577);
 for(int z=0;z<Z;z++) for(int y=0;y<Y;y++) for(int x=0;x<X;x++){
  float a=x*.1f-7.2f,b=y*.1f-.3f,c=z*.1f-4.5f;
  auto& v=voxel[z][y][x];
  if(b<-.09f)v=1;
  if(c< -4 && sq(a-.45)+sq(b-3.82)>4.1)v=2;
  if((a< -2.65 && c<-.85 && b>.49 && b<1.57) ||
     (a>4.05 && c< -2.92 && b<3.84) ||
     (a< -2.62 && c>.64 && c<1.94 && b<.83) ||
     (a>3.42 && c>-.65 && c<1.35 && b<.98 && b>.8) ||
     (sq(a+2)+sq(c+2.1)<.24 && b<1.02) ||
     (sq(a-2.98)+sq(c+2.48)<.34 && b<1.1))v=1;
 }
 const int N=48;
 RGB rays[N];
 for(int i=0;i<N;i++){
  float h=2*(i+.5)/N-1,r=sqrtf(1-h*h);
  rays[i]={r*cosf(i*2.39996),h,r*sinf(i*2.39996)};
 }
 long long steps=0;
 for(int z=0;z<Z;z++) for(int y=0;y<Y;y++) for(int x=0;x<X;x++){
  RGB gi={0,0,0}; float ao=0;
  for(auto d:rays){
   float a=x+.5,b=y+.5,c=z+.5;
   for(int i=1;i<=18;i++){
    a+=d.r; b+=d.g; c+=d.b; steps++;
    if(a<0||b<0||c<0||a>=X||b>=Y||c>=Z)break;
    int material=voxel[int(c)][int(b)][int(a)];
    if(material){
     float w=(1-i/19.f)/N;
     ao+=w;
     float moon=1/(1+sq((a-74)/21)+sq((c-38)/27));
     float lamp=1/(1+sq((a-52)/9)+sq((c-24)/9)+sq((b-16)/10));
     RGB bounce=material==1?RGB{.24,.116,.064}:RGB{.09,.14,.24};
     gi=gi+(bounce*(.35+moon)+RGB{.52,.22,.07}*lamp)*w;
     break;
    }
   }
  }
  putchar(packByte(gi.r*2));putchar(packByte(gi.g*2));putchar(packByte(gi.b*2));putchar(packByte(1-ao));
 }
 fprintf(stderr,"%lld probe steps in %.1f ms\n",steps,chrono::duration<double,milli>(chrono::steady_clock::now()-start).count());
 // Seamlessly repeating fibre & grain noise, including a short brushed channel.
 const int W=512;
 static float n[W][W];
 for(auto& row:n)for(auto& f:row)f=gen()/4294967296.;
 for(int y=0;y<W;y++) for(int x=0;x<W;x++){
  float f=0,g=0;
  for(int j=0;j<12;j++){
   f+=n[(y+j)%W][x];g+=n[y][(x+j)%W];
  }
  putchar(packByte(n[y][x]));putchar(packByte(.5+(f/12-.5)*2.8));putchar(packByte(.5+(g/12-.5)*2.8));putchar(255);
 }
 partyGrid(0);partyGrid(1);partyGrid(2);
}

// Extra local grids for the two furniture arrangements. Spacing 10 cm.
void partyGrid(int layout) {
 const bool close=layout==1, garden=layout==2;
 constexpr int W=80,H=32,D=48;
 static unsigned char solid[D][H][W];
 auto start=chrono::steady_clock::now();
 for(int z=0;z<D;z++)for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  float a=(x-39.5f)*.1f,b=(y-.5f)*.1f,c=(z-23.5f)*.1f;
  int m=b<0?1:0;
  if(garden){
   // Island coordinates in decimetres. Lawn, parapet, keep and turrets.
   float r=sq(a)+sq(c);
   m=b<.1&&r<4?1:0;
   if(b<1.16&&abs(a)<.94&&abs(c+.18)<.62)m=3;
   if((sq(a)+sq(c+.28)<.17&&b<2.41)||
      (sq(abs(a)-.86)+sq(abs(c+.18)-.49)<.061&&b<1.52))m=3;
   if(sq(abs(a)-1.39)+sq(c-.14)<.19&&b<.78)m=2;
  }else if(close){
   if(sq(a+.32)+sq(c-.24)<.57 && b<.36)m=2;
   if(abs(a-.98)<.7 && abs(c+.36)<.51 && b<.42)m=1;
   if(abs(c+.61-.66*(a-.79))<.08 && sq((a-.79)/.58)+sq(b-1.37)<1)m=3;
  }else{
   float r=sq(a+.43)+sq((c-.65)/.8);
   if(r<1.29&&b>.48&&b<.67)m=3;
   if(abs(a-2.16)<1.12&&abs(c+.38)<.33&&(b<.24||b>.64&&b<2.28))m=2;
   if((sq(a+2.04)+sq(c-.62)<.52||sq(a-1.15)+sq(c-.95)<.42||
       sq(a-.18)+sq(c+.55)<.48)&&b<.24)m=2;
   if(sq(a+.56)+sq(c-.62)<.04&&b>.65&&b<1.13)m=3;
  }
  solid[z][y][x]=m;
 }
 RGB dirs[48];
 for(int i=0;i<48;i++){
  float h=(i+.5f)/24-1,r=sqrtf(1-h*h);
  dirs[i]={r*cosf(i*2.39996),h,r*sinf(i*2.39996)};
 }
 long long steps=0;
 for(int z=0;z<D;z++)for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  RGB gi{};float ao=0;
  for(auto d:dirs)for(int i=1;i<=13;i++){
   int a=floorf(x+.5f+i*d.r),b=floorf(y+.5f+i*d.g),c=floorf(z+.5f+i*d.b);
   if(a<0||a>=W||b<0||b>=H||c<0||c>=D)break;
   steps++;
   int m=solid[c][b][a];
   if(m){
    float w=(1-i/14.f)/48;
    float k=1/(1+sq((a-(close?47:40))/10)+sq((b-10)/10)+sq((c-(close?22:35))/10));
    RGB tint=m==1?RGB{.24,.14,.09}:m==2?RGB{.36,.09,.16}:RGB{.54,.4,.31};
    if(garden){
     k=1.6/(1+sq((abs(a-40)-6)/6)+sq((b-5)/5)+sq((c-28)/6));
     tint=m==1?RGB{.07,.18,.14}:m==2?RGB{.4,.12,.19}:RGB{.68,.33,.12};
    }
    gi=gi+(tint*(.32+k)+RGB{.16,.17,.33}*.34)*w;
    ao+=w;break;
   }
  }
  putchar(packByte(gi.r));putchar(packByte(gi.g));putchar(packByte(gi.b));putchar(packByte(1-ao));
 }
 fprintf(stderr,"%s %lld probe steps in %.1f ms\n",garden?"garden":close?"dressup":"party",steps,chrono::duration<double,milli>(chrono::steady_clock::now()-start).count());
}
