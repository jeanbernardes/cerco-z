// Curvas Catmull-Rom amostradas uma única vez para desenho, movimento e bloqueio.
(()=>{
const regions=[
  {
    name:'Floresta Norte',
    pads:[[145,75],[170,250],[405,195],[195,390],[405,505],[520,330],[620,510],[540,120],[740,285],[775,95],[780,435]]
  },
  {
    name:'Vale da Ferrugem',
    pads:[[110,500],[138,310],[335,245],[330,410],[408,65],[408,320],[602,302],[600,490],[602,142],[802,76],[800,490]]
  },
  {
    name:'Serra Glacial',
    pads:[[80,175],[222,358],[330,189],[354,380],[330,535],[565,364],[585,64],[560,200],[775,492],[778,243],[906,62]]
  }
];
const controls=[
 [[-30,160],[105,160],[207,128],[312,156],[340,252],[267,345],[282,433],[415,474],[567,407],[680,433],[730,348],[636,242],[674,139],[794,111],[895,186],[895,320]],
 [[-30,410],[106,410],[210,316],[187,166],[302,95],[451,160],[438,270],[349,348],[422,457],[586,473],[698,350],[639,208],[717,118],[843,143],[895,230],[895,320]],
 [[-30,270],[120,270],[202,116],[375,82],[560,96],[644,169],[547,264],[342,292],[248,396],[328,487],[527,512],[696,469],[736,302],[808,161],[895,186],[895,320]]
];
function curve(points){
 const path=[];
 for(let i=0;i<points.length-1;i++){
  const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c;
  for(let j=0;j<6;j++){
   const t=j/6;
   path.push([0,1].map(k=>Math.round(b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))))));
  }
 }
 return [...path,points.at(-1)];
}
function layout(index,seed){
 let n=seed>>>0;
 const jitter=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296-.5)*84;
 const anchors=controls[index];
 const path=curve(anchors.map(([x,y],i)=>!seed||i<2||i>=anchors.length-2?[x,y]:[x+jitter(),y+jitter()]));
 // Evite laços, estreitamentos e saídas do mapa nas variantes.
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i];
  if(y<32||y>568||x>960||Math.hypot(x-path[i-1][0],y-path[i-1][1])<3)return null;
  for(let j=0;j<i-6;j++)if(Math.hypot(x-path[j][0],y-path[j][1])<56)return null;
 }
 const pads=[];
 for(const [x,y] of regions[index].pads){
  let found;
  for(let r=0;r<=170&&!found;r+=8){
   for(let k=0;k<24;k++){
    const a=Math.round(x+r*Math.cos(k*Math.PI/12)), b=Math.round(y+r*Math.sin(k*Math.PI/12));
    if(a<42||b<48||a>958||b>552||a<220&&b>438||Math.hypot(a-895,b-320)<112)continue;
    if(pads.some(([u,v])=>Math.hypot(a-u,b-v)<96)||path.some(([u,v])=>Math.hypot(a-u,b-v)<72))continue;
    found=[a,b];break;
   }
  }
  if(!found)return null;
  pads.push(found);
 }
 return {name:regions[index].name,path,pads};
}
window.stages=regions.map((_,i)=>layout(i,0));
window.shuffleRoute=(i,seed=Math.floor(Math.random()*4294967295))=>{
 for(let attempt=0;attempt<32;attempt++){
  const result=layout(i,(seed+attempt*2654435761)>>>0);
  if(result){stages[i]=result;return true}
 }
 return false;
};
})();
