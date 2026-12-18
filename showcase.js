(() => {
 const image=document.getElementById('showcaseImage');
 if(!image)return;
 const items=[
  ['Nike Air Max 270','Footwear · Nike','nike_air_max_270.png'],
  ['Salomon XT-6','Outdoor · Salomon','salomon_xt_6.png'],
  ['The North Face Jacket','Outdoor · The North Face','the_north_face_jacket.png']
 ];
 let current=0;
 const show=delta=>{
  current=(current+delta+items.length)%items.length;
  const [name,category,src]=items[current];
  image.src=src;image.alt=name;
  document.getElementById('showcaseName').textContent=name;
  document.getElementById('showcaseCategory').textContent=category;
  document.querySelector('.showcase-tag').textContent='FEATURED / '+String(current+1).padStart(2,'0');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   image.animate([{opacity:.55,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:350,easing:'ease-out'});
  }
 };
 document.getElementById('showcasePrev').addEventListener('click',()=>show(-1));
 document.getElementById('showcaseNext').addEventListener('click',()=>show(1));
})();
