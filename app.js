const keys=[["casais","Casais"],["vendas","Vendas"],["vgv","VGV"],["qualificados","Qualificados (Q)"],["naoQualificados","Não qualificados (NQ)"],["muitoQualificados","Muito qualificados (MQ)"],["brindes","Brindes"]];
const money=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const number=new Intl.NumberFormat("pt-BR");
function formatMetric(key,value){
  if(value===null||value===undefined||value==="")return "—";
  if(typeof value!=="number"||!Number.isFinite(value)||value<0)return "—";
  if(key!=="vgv"&&!Number.isSafeInteger(value))return "—";
  return key==="vgv"?money.format(value):number.format(value);
}
function show(d){
  if(!d||typeof d!=="object"||Array.isArray(d))throw Error("Estrutura de dados inválida");
  document.getElementById("periodo").textContent=typeof d.periodo==="string"&&d.periodo?d.periodo:"Período não informado";
  document.getElementById("updated").textContent=typeof d.atualizadoEm==="string"&&d.atualizadoEm?"Atualizado em "+d.atualizadoEm:"Sem atualização confirmada";
  document.getElementById("cards").innerHTML=keys.map(([k,label])=>'<article class="card"><span>'+label+'</span><b>'+formatMetric(k,d[k])+'</b></article>').join("");
  const invalid=keys.filter(([k])=>d[k]!==null&&d[k]!==undefined&&d[k]!==""&&formatMetric(k,d[k])==="—").map(([,label])=>label);
  const warnings=[];
  const validCount=k=>Number.isSafeInteger(d[k])&&d[k]>=0;
  if(validCount("casais")&&validCount("vendas")&&d.vendas>d.casais)warnings.push("Vendas acima de casais; confira o período e a fonte");
  if(validCount("casais")&&validCount("qualificados")&&validCount("naoQualificados")){
    if(validCount("muitoQualificados")){
      if(d.qualificados+d.naoQualificados+d.muitoQualificados!==d.casais)warnings.push("Q + NQ + MQ diferente do total de casais; confira os critérios");
    }else if(d.qualificados+d.naoQualificados!==d.casais){
      warnings.push("Q + NQ não fecha o total; informe MQ para concluir a conciliação");
    }
  }
  document.getElementById("note").textContent=(typeof d.observacao==="string"?d.observacao:"")+(invalid.length?" | Indicadores inválidos omitidos: "+invalid.join(", "):"")+(warnings.length?" | Alertas de conciliação: "+warnings.join("; "):"");
}
async function load(){
  try{
    const r=await fetch("./data/resultado.json?ts="+Date.now(),{cache:"no-store"});
    if(!r.ok)throw Error("HTTP "+r.status);
    show(await r.json());
  }catch(e){document.getElementById("note").textContent="Não foi possível carregar os dados: "+e.message}
}
document.getElementById("import").addEventListener("change",async e=>{
  const f=e.target.files?.[0];if(!f)return;
  try{
    const d=JSON.parse(await f.text());show(d);
    document.getElementById("note").textContent+=" | Pré-visualização local. Para publicar os dados a todos, atualize data/resultado.json no GitHub.";
  }catch(err){alert("Arquivo não pôde ser exibido: "+err.message)}
});
document.getElementById("reload").addEventListener("click",load);
load();
