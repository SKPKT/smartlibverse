export const categories=[
 ['alphabet-quest','Misi Pengembara Huruf'],['number-quest','Dunia Nombor'],['science-quest','Sains'],
 ['english-quest','English Quest'],['earth-quest','Bumi Kita']
];
export const materials=[];
for(const [id,label] of categories){
 const entries=materials.filter(entry=>entry.category===id);
 if(!entries.length)continue;
 const section=document.createElement('section'),heading=document.createElement('h2');
 heading.textContent=label;section.append(heading);
 for(const entry of entries){
  const link=document.createElement('a');link.className='read-link';link.href=entry.href;
  const image=document.createElement('img');image.src=entry.image;image.alt='';image.width=180;image.style.maxWidth='100%';
  link.append(image,document.createElement('br'),entry.title);section.append(link);
 }
 document.querySelector('#materials').append(section);
}
