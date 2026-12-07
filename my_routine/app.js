const $=s=>document.querySelector(s);
const plans={
  1:{title:"Peito, ombros e tríceps",items:[["Flexão tradicional","3 × 8–12"],["Pike push-up","2 × 6–10"],["Elevação lateral com garrafas","3 × 12–15"],["Flexão fechada","2 × 6–10"],["Flexão inclinada","2 × 10–15"]]},
  2:{title:"Costas, bíceps e antebraços",items:[["Remada curvada com mochila","3 × 10–12"],["Remada unilateral com mochila","2 × 10 cada lado"],["Rosca bíceps com mochila","3 × 10–12"],["Flexão de punho","2 × 12–15"],["Extensão de punho","2 × 12–15"]]},
  4:{title:"Pernas e abdômen",items:[["Agachamento","3 × 12–15"],["Afundo para trás","2 × 10 por perna"],["Elevação de quadril","3 × 12–15"],["Panturrilha","3 × 15–20"],["Prancha","2 × 20–30 s"],["Bird dog","2 × 10 por lado"]]},
  6:{title:"Costas, ombros, braços e peito",items:[["Remada com mochila","3 × 10–12"],["Elevação lateral","2 × 12–15"],["Flexão","2 × 8–12"],["Rosca bíceps com mochila","2 × 10–12"],["Extensão de tríceps com garrafa","2 × 10–12"],["Rosca martelo com garrafas","2 × 10–12"]]}
};
const agendaBase=[["07:00","Acordar e beber água","Comece o dia com calma"],["07:30","Café da manhã","Uma refeição variada"],["10:00","Fruta e água","Um lanche simples"],["12:30","Almoço","Comida variada e suficiente"],["15:30","Lanche","Antes do treino, se tiver fome"],["16:30","Treino ou movimento leve","Respeite os dias de descanso"],["18:00","Água e recuperação","Descanse depois do treino"],["19:00","Jantar","Uma refeição completa"],["21:00","Lanche, se sentir fome","Opcional"],["22:00","Desacelerar","Prepare-se para dormir"],["22:30","Dormir","Busque 8–10 horas de sono"]];
const names=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
const keyDate=()=>new Date().toLocaleDateString("sv-SE");
let state=JSON.parse(localStorage.getItem("myRoutine")||"{}");
function save(){localStorage.setItem("myRoutine",JSON.stringify(state));}
function today(){if(state.date!==keyDate()){state.date=keyDate();state.done={};state.water=0;save();}}
function render(){
 today();const d=new Date(),wd=d.getDay(),p=plans[wd];
 $("#dateText").textContent=d.toLocaleDateString("pt-BR",{day:"numeric",month:"long"});
 $("#dayName").textContent=names[wd];$("#clock").textContent=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
 $("#greeting").textContent=d.getHours()<12?"Um bom começo para o seu dia.":d.getHours()<18?"Siga no seu ritmo.": "Feche o dia com tranquilidade.";
 const agenda=agendaBase.map((a,i)=>({...a,desc:i===5?(p?"Treino programado: "+p.title:"Dia de recuperação") : a[2]}));
 $("#agenda").innerHTML=agenda.map((a,i)=>`<div class="agenda-item ${state.done?.[i]?"done":""}"><div class="time">${a[0]}</div><div><div class="task-title">${a[1]}</div><div class="task-desc">${a.desc}</div></div><button class="check" data-task="${i}" aria-label="Marcar como concluído">✓</button></div>`).join("");
 document.querySelectorAll("[data-task]").forEach(b=>b.onclick=()=>{state.done=state.done||{};state.done[b.dataset.task]=!state.done[b.dataset.task];save();render();});
 $("#doneCount").textContent=`${Object.values(state.done||{}).filter(Boolean).length}/${agenda.length}`;
 $("#waterCount").textContent=state.water||0;$("#waterBig").textContent=state.water||0;
 $("#workoutStatus").textContent=p?"Treino":"Descanso";
 $("#workout").innerHTML=p?`<div class="workout-title">${p.title}</div><div class="workout-sub">16:30 • Faça com técnica controlada e descanse entre as séries.</div>${p.items.map(x=>`<div class="exercise"><span>${x[0]}</span><span>${x[1]}</span></div>`).join("")}<div class="rest">Aqueça antes. Se sentir dor, tontura ou mal-estar, pare. Ajuste as repetições ao seu nível.</div>`:`<div class="workout-title">Dia de recuperação</div><p class="rest">Hoje não há treino programado. Uma caminhada leve ou mobilidade são opcionais. Descanso também faz parte do progresso.</p>`;
 $("#week").innerHTML=["D","S","T","Q","Q","S","S"].map((n,i)=>`<div class="week-day ${plans[i]?"active":""}"><b>${n}</b><i></i></div>`).join("");
}
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
$("#waterPlus").onclick=()=>{state.water=(state.water||0)+1;save();render();};
$("#waterMinus").onclick=()=>{state.water=Math.max(0,(state.water||0)-1);save();render();};
$("#notifyBtn").onclick=async()=>{if(!("Notification"in window)){toast("Este navegador não oferece notificações.");return;}const p=await Notification.requestPermission();if(p==="granted"){toast("Notificações ativadas enquanto o app estiver em uso.");scheduleReminders();}else toast("Permissão não concedida.");};
let timers=[];
function scheduleReminders(){
 timers.forEach(clearTimeout);timers=[];
 if(!("Notification"in window)||Notification.permission!=="granted")return;
 const now=new Date();
 agendaBase.forEach(([time,title])=>{const [h,m]=time.split(":").map(Number);const when=new Date();when.setHours(h,m,0,0);if(when<=now)return;
  const id=setTimeout(()=>{if(document.visibilityState==="visible")new Notification("MY ROUTINE",{body:title,icon:"icon-192.png"});},when-now);timers.push(id);
 });
}
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();scheduleReminders();setInterval(()=>{const old=$("#clock").textContent;const n=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});if(old!==n)render();},15000);
