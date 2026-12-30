// 수식($$ ... $$)이 있는 글에서만 불러온다. Jekyll이 \( \), \[ \]로 바꿔 둔 것을 KaTeX로 그린다.
renderMathInElement(document.querySelector('.body'),{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false,errorColor:'#e8836b'});
// 제목에 수식이 있으면 목차에도 그대로 옮긴다.
for(const a of document.querySelectorAll('#toc a')){const h=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(h?.querySelector('.katex'))a.innerHTML=h.innerHTML}
