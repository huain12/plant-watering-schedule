(function(){var k='leafledger_theme';try{if(localStorage.getItem(k)==='dark')document.documentElement.dataset.theme='dark'}catch(e){}
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('themeToggle');if(!b)return;
function label(){b.textContent=document.documentElement.dataset.theme==='dark'?'Light':'Dark'}label();
b.addEventListener('click',function(){var d=document.documentElement.dataset.theme==='dark';
document.documentElement.dataset.theme=d?'light':'dark';try{localStorage.setItem(k,d?'light':'dark')}catch(e){}label()})})})();
