
(()=>{
const root=document.getElementById('simq'),el=id=>root.querySelector('#sq-'+id);
const a={profile:'solo',fee:8000,y1:4,y2:8,y3:11,first:13,starter:6,ca:90000,sales:11,rate:70,network:250,agencyCA:250000,retro:80000,currentRec:0,charges:'no',rent:0,payroll:0,portals:0,franchise:0,other:0,future:0,transition:0,team:'no',direct:2,dca:45000,indirect:0,ica:40000,origin:'same'};
const choice=(key,title,hint,options)=>({key,title,hint,options});
const field=(key,title,hint,fields)=>({key,title,hint,fields});
const n=(key,label,min=0,max=10000000,step=1)=>({key,label,min,max,step});
function steps(){let s=[choice('profile','Et si on partait de votre situation ?','Quelques questions pour construire votre simulation, à votre rythme.',[['neo','Je découvre l’immobilier','Je souhaite me lancer ou me reconvertir.'],['solo','Je suis mandataire sans équipe','Je compare mon pourcentage de commission et mon pack.'],['team','Je suis mandataire avec une équipe','Je compare mes commissions, mon pack et mes récurrences.'],['agency','Je suis patron d’agence','Je renseigne le CA de mon agence et mes charges de structure.']])];
if(a.profile==='neo')s.push(field('fee','Quels honoraires moyens imaginez-vous par vente ?','Il s’agit des honoraires HT de l’agence, avant votre rémunération.',[n('fee','Honoraires moyens par vente (€ HT)',1)]),field('production','Combien de ventes envisagez-vous ?','Des hypothèses modifiables, pas un objectif imposé.',[n('y1','Année 1 — ventes',0,1000),n('y2','Année 2 — ventes',0,1000),n('y3','Année 3 — ventes',0,1000)]),field('first','Quand pensez-vous encaisser votre première vente ?','Le délai sert uniquement à estimer le coût du pack la première année.',[n('first','Nombre de mois',1,12)]),choice('starter','Quelle durée maximale de pack réduit voulez-vous tester ?','Hypothèse : 99 € HT/mois jusqu’à la première vente, puis 166,58 €. La prolongation doit être confirmée selon votre situation.',[[6,'6 mois maximum','Hypothèse du simulateur de référence.'],[12,'12 mois maximum','Uniquement si la prolongation est applicable.'],[0,'Sans réduction','Pack standard dès le démarrage.']]));
else {
s.push(field('activity','Quel est votre niveau d’activité personnel ?','Indiquez vos honoraires personnels et vos ventes, sans inclure la production des collaborateurs.',[n('ca','CA honoraires personnel annuel (€ HT)'),n('sales','Nombre de ventes personnelles par an',0,1000)]));
if(a.profile==='agency')s.push(field('agencyRevenue','Quel chiffre d’affaires réalise votre agence ?','CA honoraires annuel total de la structure, incluant votre production personnelle et celle des collaborateurs. Les rétrocessions aux indépendants sont déduites séparément, les salaires seront saisis à l’étape des charges.',[n('agencyCA','CA honoraires annuel total de l’agence (€ HT)'),n('retro','Commissions reversées aux indépendants par an (€ HT)')]));
else s.push(field('current','Quel pourcentage de commission touchez-vous ?','Saisissez le pourcentage qui vous revient sur vos honoraires personnels et le prix mensuel de votre pack actuel.',[n('rate','Pourcentage de commission perçu (%)',0,100,.1),n('network','Prix du pack actuel (€ HT/mois)',0,100000,.01)]));
if(a.profile==='team')s.push(field('currentTeam','Quelles récurrences votre équipe vous rapporte-t-elle aujourd’hui ?','Total annuel effectivement perçu sur votre équipe, avant cotisations et impôts. Il s’ajoute à vos commissions personnelles pour comparer votre situation actuelle.',[n('currentRec','Récurrences actuelles de votre équipe (€ HT/an)')]));
}

if(a.profile!=='agency')s.push(choice('charges','Souhaitez-vous intégrer vos frais professionnels ?','Pour comparer à périmètre équivalent, distinguez les dépenses actuelles et celles conservées chez iad.',[['no','Non, pour ce premier aperçu','Les autres frais professionnels seront exclus.'],['yes','Oui, je précise mes charges','Loyer, salaires, portails, franchise et autres dépenses.']]));
if(a.charges==='yes'){if(a.profile!=='neo')s.push(field('costs',a.profile==='agency'?'Quels sont les frais de votre structure ?':'Quels autres frais professionnels avez-vous ?',a.profile==='agency'?'Montants mensuels HT de toute l’agence. Incluez les rémunérations salariées et charges employeur, mais pas les commissions aux indépendants déjà saisies. Renseignez zéro pour un poste absent.':'Montants mensuels HT, hors pack déjà saisi. Renseignez uniquement les frais à votre charge.',[n('rent','Loyer'),n('payroll','Salaires et charges employeur'),n('portals','Portails et diffusion'),n('franchise','Redevance / franchise'),n('other','Véhicule, comptabilité, assurances, autres')]));s.push(field('future','Quels frais prévoyez-vous chez iad ?','Hors pack iad, déjà calculé. Ne supposez pas que toutes vos dépenses disparaissent.',[n('future','Autres frais professionnels (€ HT/mois)'),n('transition',a.profile==='neo'?'Frais de lancement ponctuels (€ HT)':'Frais de transition ponctuels (€ HT)')]));}
if(a.profile!=='team')s.push(choice('team','Souhaitez-vous aussi simuler une équipe ?',a.profile==='neo'?'L’équipe est simulée à partir de l’année 2.':'Les récurrences seront présentées séparément de vos ventes.',[['no','Non, mes ventes uniquement','Je me concentre sur mon activité personnelle.'],['yes','Oui, avec une équipe','Je renseigne mes propres hypothèses de production.']]));
if(a.team==='yes'){s.push(field('direct','Combien de conseillers parraineriez-vous directement ?','Le CA est une moyenne annuelle par conseiller. Effectifs supposés actifs toute l’année ; accès aux niveaux selon votre qualification.',[n('direct','Nombre de filleuls directs',0,1000),n('dca','CA annuel moyen par filleul (€ HT)')]));if(a.profile!=='neo')s.push(field('indirect','Vos filleuls développent-ils aussi une équipe ?','Vous pouvez laisser zéro. Il s’agit du nombre total de conseillers au deuxième niveau.',[n('indirect','Conseillers au deuxième niveau',0,1000),n('ica','CA annuel moyen par conseiller (€ HT)')]));if(a.profile==='team'||a.profile==='agency')s.push(choice('origin','D’où viennent les professionnels qui vous suivent ?','Cette réponse prépare l’étude du programme d’intégration ; elle ne vaut pas accord iad.',[['same','De la même enseigne','Vous partagez la même enseigne.'],['local','Du même bassin d’emploi','Vous exercez sous des enseignes différentes.'],['far','D’enseignes et de secteurs différents','La situation nécessite une étude spécifique.']]));}
return s;}
const money=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
function commission(ca,sales){if(!ca||!sales)return {gross:0,fees:0};let gross=0,fees=0,per=ca/sales;for(let i=0;i<sales;i++){let prior=Math.round(per*i*100)/100;let tier=prior>100000?[.85,290]:prior>80000?[.8,240]:prior>=65000?[.75,190]:[.69,0];gross+=per*tier[0];fees+=tier[1];}return {gross,fees};}
function calculate(){const years=a.profile==='neo'?3:2,other=a.charges==='yes'?a.future*12:0,transition=a.charges==='yes'?a.transition:0,currentCosts=a.charges==='yes'?12*(a.rent+a.payroll+a.portals+a.franchise+a.other):0;return Array.from({length:years},(_,y)=>{let count=a.profile==='neo'?a['y'+(y+1)]:a.sales,ca=a.profile==='neo'?count*a.fee:a.ca,c=commission(ca,count);let discount=a.profile==='neo'&&y===0?Math.min(a.starter,count>0?a.first:12):0,pack=discount*99+(12-discount)*166.58;let rec=0;if(a.team==='yes'){if(a.profile==='neo')rec=y===0?0:a.direct*a.dca*(y===1?.1:.07);else rec=a.direct*a.dca*(y===0?.1:.07)+a.indirect*a.ica*.03;}let once=y===0?transition:0;let now=a.profile==='neo'?null:(a.profile==='agency'?a.agencyCA-a.retro:a.ca*a.rate/100-a.network*12+(a.profile==='team'?a.currentRec:0))-currentCosts;return {ca,...c,pack,rec,other,once,net:c.gross-c.fees+rec-pack-other-once,now,currentCosts};});}
Object.assign(a,{device:'none',affiliates:0,startEligible:'no',cap:'0',prevRec:30000,nextRec:42000,nextRec2:50000,cap2:'10',boostEligible:'no',boostBase:40000,boostCohort:'3',boostMonths:12,tipRole:'manager',tipLevel:'1',tipUsed:0,tipPros:3,tipPros2:3,tipOrigin:'same',tipBase1:120000,tipBase2:150000,tipMonths:24,tipApproved:'no',tipShare:100});
const originalSteps=steps;
steps=function(){
 if(a.profile==='agency')a.charges='yes';
 if(a.profile==='team')a.team='yes';
 let ss=originalSteps().filter(q=>!['first','starter'].includes(q.key));
 let extras=[choice('startEligible','Souhaitez-vous tester Starter+ ?','Nouveau conseiller activé du 25 mars 2025 au 30 juin 2027 : pack à 99 € HT jusqu’à la première vente, pendant 6 factures, prolongeables sous conditions.',[['yes','Oui, nouvelle activation éligible','Je simule mon arrivée chez iad.'],['no','Non, pack standard','Je suis déjà chez iad ou hors période.']])];
 if(a.startEligible==='yes')extras.push(field('starterFacts','Quand sera encaissée votre première vente ?','Indiquez 13 si elle n’intervient pas la première année. Au moins 50 affiliés Propertips à la fin des 6 premières factures permettent de tester la prolongation de 6 mois.',[n('first','Mois de la première transaction actée et payée',1,13),n('affiliates','Affiliés Propertips à la fin des 6 premières factures',0,100000)]));
 ss.splice(1,0,...extras);
 if(a.team==='yes'){
 ss.push(choice('device','Quel dispositif souhaitez-vous étudier ?','Chaque option ouvre les questions nécessaires. Croissance+ et TIP sont calculés séparément du revenu courant : ils ne sont pas cumulés entre eux.',[['none','Récurrences classiques','Sans bonus complémentaire.'],['booster','Booster+','Majoration temporaire sur les nouveaux filleuls éligibles.'],['growth','Croissance+','Bonus sur la progression annuelle de vos récurrences.'],['tip','TIP — intégration d’une équipe','Projection sur 24 mois, en deux périodes de 12 mois.']]));
 if(a.device==='booster')ss.push(choice('boostEligible','Le parrain remplit-il les conditions Booster+ ?','Moins de 5 filleuls tous niveaux au 1er juillet de référence ; pas de transfert, de préavis ou d’impayés non régularisés. Seuls les nouveaux filleuls hors TIP sont concernés.',[['no','Non ou pas encore confirmé','La majoration reste à zéro.'],['yes','Oui, conditions remplies','La base éligible sera renseignée ensuite.']]),choice('boostCohort','Quand les nouveaux filleuls ont-ils été activés ?','Pour les activations de juillet 2026 à juin 2027, la photographie de l’organisation est celle du 1er juillet 2026.',[['3','Du 01/07/2026 au 30/06/2027','10 % au total au niveau 1 pendant 12 mois.'],['2','Du 01/03/2025 au 30/06/2026','14 % au total pendant la fenêtre restante des 12 mois.']]),field('boostDetails','Quelle activité est encore éligible à Booster+ ?','CA déjà inclus dans vos filleuls directs, hors TIP, gestion et transactions Production+. Base sur 12 mois, proratisée selon les mois restants ; activité supposée régulière.',[n('boostBase','CA annuel éligible des filleuls directs (€ HT)'),n('boostMonths','Mois restants de majoration',0,12)]));
 if(a.device==='growth')ss.push(choice('cap','Quel CAP détenez-vous au 1er juillet de départ ?','Le taux est fixé par la photographie au début de la période du 1er juillet au 30 juin. Une hausse de CAP en cours d’année ne modifie pas ce taux.',[['0','Sous CAP 5','Pas de bonus Croissance+ pour cette période.'],['10','CAP 5 à CAP 29','10 % de la progression positive.'],['15','CAP 30 et plus','15 % de la progression positive.']]),field('growthAmounts','Comment évoluent vos récurrences annuelles ?','Totaux de récurrences sur trois exercices successifs juillet–juin, France et international, indications financières et de gestion comprises. Ils servent uniquement au calcul du bonus : aucune double addition au revenu.',[n('prevRec','Exercice précédent N−1 (€ HT)'),n('nextRec','Exercice N projeté (€ HT)'),n('nextRec2','Exercice N+1 projeté (€ HT)')]),choice('cap2','Quel CAP prévoyez-vous au 1er juillet suivant ?','Cette photographie détermine le taux de la deuxième période.',[['0','Sous CAP 5','0 %'],['10','CAP 5 à CAP 29','10 %'],['15','CAP 30 et plus','15 %']]));
 if(a.device==='tip')ss.push(choice('tipRole','Quel rôle souhaitez-vous simuler pour le TIP ?','<strong>Team Leader entrant :</strong> vous dirigez une équipe dans une agence ou un autre réseau et vous rejoignez iad avec elle.<br><br><strong>Manager intégrateur :</strong> vous êtes déjà chez iad et vous accueillez cette équipe dans votre organisation en tant que parrain intégrateur.<br><br><strong>Qui reçoit le bonus TIP ?</strong> Il est versé au manager intégrateur. Le Team Leader entrant peut en recevoir une part si un accord de reversement est convenu. Le pourcentage renseigné est une hypothèse de simulation, pas un reversement automatique.',[['manager','J’accueille l’équipe chez iad — Manager intégrateur','Le bonus TIP est versé au manager intégrateur.'],['leader','Je rejoins iad avec mon équipe — Team Leader entrant','Je simule la part du bonus convenue avec le manager intégrateur.']]),choice('tipLevel','Quelle est la qualification du manager intégrateur ?','Quota annuel indiqué dans ton support de réunion du 8 octobre 2026.',[['1','Bronze','1 TIP par an'],['2','Argent','2 TIP par an'],['3','Or','3 TIP par an'],['unlimited','Platinium et plus','Sans limite de nombre de TIP']]),field('tipPeople','Combien de professionnels rejoignent cette branche ?','Au minimum 3 professionnels dès l’intégration. La deuxième période peut inclure de nouveaux filleuls intégrés à la branche.',[n('tipPros','Professionnels présents à l’intégration',1,1000),n('tipPros2','Professionnels prévus en deuxième période',0,1000),n('tipUsed','TIP déjà utilisés cette année par le manager',0,1000)]),choice('tipOrigin','Quelle est leur provenance ?','Même enseigne/franchise au national, ou enseignes différentes dans le même bassin d’emploi. Aucun seuil de CA de 180 000 €.',[['same','Même enseigne ou franchise','Critère de provenance rempli.'],['local','Même bassin d’emploi','Enseignes différentes, secteur commun.'],['far','Enseignes et bassins différents','Critère non rempli.']]),field('tipActivity','Quel CA est éligible au bonus TIP ?','Saisissez les bases retenues pour la branche, hors Production+, indications, gestion locative et recommandations. Dans l’hypothèse du classeur Team Leader fourni : maximum 65 000 € par conseiller et par an. Le CA doit tenir compte des dates d’arrivée.',[n('tipBase1','CA annuel éligible — période 1 (€ HT)'),n('tipBase2','CA annuel éligible — période 2 (€ HT)'),n('tipMonths','Durée simulée (mois)',1,24)]),choice('tipApproved','Le dossier a-t-il été validé par le Comité TIP ?','Vous pouvez tester un projet avant validation ; le résultat restera une projection conditionnelle.',[['no','Pas encore','Simulation du projet, sans droit acquis au bonus.'],['yes','Oui','Validation déclarée pour cette simulation.']]));
 if(a.device==='tip'&&a.tipRole==='leader')ss.push(field('tipTransfer','Quelle part serait reversée au Team Leader ?','Le taux de reversement relève de l’accord avec le manager intégrateur ; il n’est pas automatique. 100 % reprend l’hypothèse de ton précédent simulateur.',[n('tipShare','Part du bonus reversée (%)',0,100)]));
 }
 return ss;
};
function plusResults(){
 const active=a.team==='yes',growth=active&&a.device==='growth'?[Math.max(0,a.nextRec-a.prevRec)*Number(a.cap)/100,Math.max(0,a.nextRec2-a.nextRec)*Number(a.cap2)/100]:[0,0];
 let issue=a.tipPros<3?'Au moins 3 professionnels sont requis à l’intégration.':a.tipOrigin==='far'?'Le critère d’enseigne ou de bassin d’emploi n’est pas rempli.':a.tipLevel!=='unlimited'&&a.tipUsed>=Number(a.tipLevel)?'Le quota annuel du manager est atteint.':a.tipBase1>a.tipPros*65000||a.tipBase2>a.tipPros2*65000?'Les bases dépassent le plafond de l’hypothèse Team Leader : vérifier le détail par conseiller.':'';
 let tip=active&&a.device==='tip'&&!issue?[a.tipBase1*.1*Math.min(12,a.tipMonths)/12,a.tipBase2*.1*Math.max(0,a.tipMonths-12)/12]:[0,0];
 return {growth,tip,share:tip.map(v=>v*(a.tipRole==='leader'?a.tipShare/100:1)),issue};
}
const originalCalculate=calculate;
calculate=function(){
 const rows=originalCalculate();
 return rows.map((r,y)=>{
 let eligible=a.startEligible==='yes',discount=eligible&&y===0?Math.min(a.affiliates>=50?12:6,a.first):0;
 r.pack=discount*99+(12-discount)*166.58;r.starterSaving=12*166.58-r.pack;
 r.entry=0;
 const teamYear=a.profile==='neo'?y-1:y;
 r.rec=a.team==='yes'&&teamYear>=0?a.direct*a.dca*.07+(a.profile==='neo'?0:a.indirect*a.ica*.03):0;
 r.boost=a.team==='yes'&&a.device==='booster'&&a.boostEligible==='yes'&&teamYear===0?a.boostBase*(a.boostCohort==='2'?.07:.03)*a.boostMonths/12:0;
 r.net=r.gross-r.fees+r.rec+r.boost-r.pack-r.other-r.once-r.entry;
 return r;
 });
};

let index=0;
function render(){let ss=steps();el('error').textContent='';el('back').hidden=index===0;el('path').textContent=({neo:'Démarrer dans l’immobilier',solo:'Mandataire sans équipe',team:'Mandataire avec une équipe',agency:'Patron d’agence'})[a.profile];el('progress').style.width=Math.min(100,(index+1)/ss.length*100)+'%';if(index>=ss.length){result();return;}let q=ss[index];el('count').textContent=`Question ${index+1} sur ${ss.length}`;el('next').textContent=index===ss.length-1?'Voir ma simulation →':'Continuer →';el('next').hidden=false;let h=`<h2>${q.title}</h2><p>${q.hint}</p>`;
if(q.options)h+='<div class="choices">'+q.options.map((o,i)=>`<button type="button" class="choice" data-option="${i}" aria-pressed="${String(a[q.key])===String(o[0])}"><strong>${o[1]}</strong><small>${o[2]}</small></button>`).join('')+'</div>';
else h+='<div class="fields">'+q.fields.map(f=>`<label>${f.label}<input type="number" data-key="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" value="${a[f.key]}" required inputmode="decimal"></label>`).join('')+'</div>';
el('content').innerHTML=h;el('content').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{a[q.key]=q.options[Number(b.dataset.option)][0];if(q.key==='profile'){a.team=a.profile==='team'?'yes':'no';a.charges=a.profile==='agency'?'yes':'no';a.device='none';}if(q.key==='team'&&a.team==='no')a.device='none';render();});}
function save(){let q=steps()[index];if(!q||!q.fields)return true;for(const input of el('content').querySelectorAll('input')){if(!input.checkValidity()||!Number.isFinite(Number(input.value))){el('error').textContent='Merci de saisir un nombre valide dans les limites indiquées.';input.reportValidity();return false;}}
el('content').querySelectorAll('input').forEach(input=>a[input.dataset.key]=Number(input.value));if(q.key==='activity'&&((a.ca>0&&a.sales===0)||(a.ca===0&&a.sales>0))){el('error').textContent='Le CA et le nombre de ventes doivent être cohérents : tous deux nuls, ou tous deux supérieurs à zéro.';return false;}return true;}
function result(){const rows=calculate(),neo=a.profile==='neo',total=rows.reduce((s,r)=>s+r.net,0),diff=rows.reduce((s,r)=>s+r.net-r.now,0);el('count').textContent='Votre simulation';el('next').hidden=true;el('back').textContent='← Modifier mes réponses';
const row=(label,values,cls='')=>`<tr class="${cls}"><th scope="row">${label}</th>${values.map(v=>`<td>${money(v)}</td>`).join('')}</tr>`;
let h=`<h2>Votre projection, en toute transparence.</h2><div class="hero"><div>${neo?'Solde professionnel cumulé':'Écart cumulé avec votre situation actuelle'} sur ${rows.length} ans</div><div class="amount">${!neo&&diff>0?'+':''}${money(neo?total:diff)}</div><div>Avant cotisations sociales et impôts</div></div><table class="table"><thead><tr><th>Montants annuels HT</th>${rows.map((_,i)=>'<th>Année '+(i+1)+'</th>').join('')}</tr></thead><tbody>`;
if(!neo){
if(a.profile==='agency')h+=row('CA total agence actuel',rows.map(()=>a.agencyCA))+row('Rétrocessions aux indépendants',rows.map(()=>-a.retro))+row('Charges actuelles de structure',rows.map(r=>-r.currentCosts));
else h+=row('Commissions personnelles actuelles',rows.map(()=>a.ca*a.rate/100))+row('Pack actuel',rows.map(()=>-12*a.network))+(a.profile==='team'?row('Récurrences actuelles',rows.map(()=>a.currentRec)):'')+(a.charges==='yes'?row('Autres frais actuels',rows.map(r=>-r.currentCosts)):'');
h+=row(a.profile==='agency'?'Solde actuel de la structure':'Situation actuelle, après frais saisis',rows.map(r=>r.now));
}h+=row('CA honoraires personnel projeté chez iad',rows.map(r=>r.ca))+row('Commissions avec Production+',rows.map(r=>r.gross))+row('Frais administratifs',rows.map(r=>-r.fees))+row('Récurrences classiques',rows.map(r=>r.rec))+row('Majoration Booster+',rows.map(r=>r.boost))+row('Pack après Starter+',rows.map(r=>-r.pack));if(a.charges==='yes')h+=row('Autres frais chez iad',rows.map(r=>-r.other))+row('Frais ponctuels',rows.map(r=>-r.once));h+=row('Solde professionnel iad',rows.map(r=>r.net),'total');if(!neo)h+=row('Écart annuel',rows.map(r=>r.net-r.now),'total');h+='</tbody></table>';
if(a.charges==='no')h+='<p class="result-note">Autres frais professionnels non déduits. Le pack iad et les frais administratifs sont inclus.</p>';
if(!neo&&a.charges==='yes')h+=`<p class="result-note">Écart de charges hors abonnements : ${money(rows[0].currentCosts-rows[0].other)} par an. Il est déjà intégré à la comparaison, jamais ajouté une seconde fois au revenu.</p>`;
if((a.profile==='team'||a.profile==='agency')&&a.team==='yes'&&a.device!=='tip')h+=`<p class="result-note">Programme d’intégration : ${1+a.direct+a.indirect} professionnels, vous compris. ${(1+a.direct+a.indirect>=3&&a.origin!=='far')?'Les critères de nombre et de provenance du simulateur source semblent réunis ; validation du dossier par iad nécessaire.':'Les critères de nombre ou de provenance du simulateur source ne sont pas réunis.'} Aucun bonus TIP du manager accueillant n’est ajouté au revenu du dirigeant qui rejoint iad.</p>`;
h+='<details><summary>Hypothèses du revenu courant</summary><p>Production+ : taux et frais selon le CA cumulé avant chaque vente, ventes supposées identiques. Récurrences classiques : 7 % au niveau 1 et 3 % au niveau 2. Les frais professionnels ne sont déduits que si vous les renseignez. Starter+ : 6 factures maximum, jusqu’à 12 si 50 affiliés Propertips ; arrêt après la première transaction actée et payée. Le bonus Booster+ est uniquement la majoration au-delà des 7 %, sur une base éligible déjà comprise dans vos récurrences.</p><p>Projection indicative à activité régulière ; paiement des bonus potentiellement différé. Les exercices futurs supposent le maintien des dispositifs. Sources : documents iad fournis et support du 8 octobre 2026.</p></details>';
if(a.profile==='agency')h+='<p class="result-note">La situation actuelle correspond au solde de la structure après les charges saisies ; la projection iad repose sur votre production personnelle et l’équipe renseignée. Ce ne sont pas des revenus nets personnels après cotisations et impôts.</p>';
el('content').innerHTML=h;}
const baseResult=result;
result=function(){
 baseResult();
 const p=plusResults(),target=el('content');
 let box='<section style="margin-top:24px"><h2>Vos dispositifs +</h2>';
 if(a.team!=='yes'||a.device==='none')box+='<p>Production+ et Starter+ sont détaillés ci-dessus. Pour tester Booster+, Croissance+ ou TIP, activez la simulation d’équipe.</p>';
 if(a.team==='yes'&&a.device==='booster')box+='<p>Booster+ : '+(a.boostEligible==='yes'?'majoration calculée séparément des 7 % de récurrence standard.':'aucune majoration appliquée, conditions non confirmées.')+' Les filleuls TIP et transactions Production+ sont exclus de cette base.</p>';
 if(a.team==='yes'&&a.device==='growth')box+=`<p>Croissance+ · exercice du 1er juillet au 30 juin</p><table class="table"><thead><tr><th></th><th>Exercice N</th><th>Exercice N+1</th></tr></thead><tbody><tr><th>Progression positive</th><td>${money(Math.max(0,a.nextRec-a.prevRec))}</td><td>${money(Math.max(0,a.nextRec2-a.nextRec))}</td></tr><tr><th>Taux au 1er juillet</th><td>${a.cap} %</td><td>${a.cap2} %</td></tr><tr class="total"><th>Bonus Croissance+</th><td>${money(p.growth[0])}</td><td>${money(p.growth[1])}</td></tr></tbody></table><p class="result-note">Total des deux bonus : <strong>${money(p.growth[0]+p.growth[1])}</strong>. Affiché séparément du solde professionnel et non ajouté au total courant : périodes fiscales distinctes et non-cumul avec TIP ou un autre dispositif sauf exception expresse. Paiement à partir d’octobre, après validation et sur facture.</p>`;
 if(a.team==='yes'&&a.device==='tip'){
 box+=`<p>TIP · ${a.tipRole==='leader'?'part du Team Leader':'bonus du manager intégrateur'} · ${a.tipMonths} mois</p>`;
 if(p.issue)box+=`<p class="error">Bonus non calculé : ${p.issue}</p>`;
 else box+=`<table class="table"><thead><tr><th></th><th>Mois 1–12</th><th>Mois 13–24</th></tr></thead><tbody><tr><th>Bonus TIP de la branche</th><td>${money(p.tip[0])}</td><td>${money(p.tip[1])}</td></tr><tr><th>Équivalent par trimestre complet</th><td>${money(a.tipBase1*.1/4)}</td><td>${a.tipMonths>12?money(a.tipBase2*.1/4):'—'}</td></tr><tr class="total"><th>${a.tipRole==='leader'?'Part reversée ('+a.tipShare+' %)':'Bonus du manager'}</th><td>${money(p.share[0])}</td><td>${money(p.share[1])}</td></tr></tbody></table><p><strong>Total TIP sur ${a.tipMonths} mois : ${money(p.share[0]+p.share[1])}</strong></p>`;
 box+=`<p class="result-note">${a.tipApproved==='yes'?'Validation du comité déclarée.':'Projection conditionnelle avant validation du Comité TIP.'} Versement trimestriel au parrain ; CA annuel supposé régulier, maximum 8 trimestres. Ce montant reste séparé des commissions et récurrences ci-dessus. Aucun cumul avec Croissance+ ; aucun Booster+ sur les filleuls TIP. La base de chaque conseiller doit être vérifiée individuellement, un plafond global ne suffisant pas à garantir son éligibilité.</p>`;
 }
 box+='<details><summary>Documents repris pour cette version</summary><p>Règlement offre Booster+ fourni (version entrée en vigueur le 01/07/2026) ; règlement Croissance+ 2025 fourni ; réunion d’équipe du 08/10/2026, pages 14–16 ; hypothèses TIP de ton simulateur précédent et du classeur Team Leader. Les projections ne constituent pas une trésorerie immédiatement disponible. Le règlement TIP complet reste distinct du support de synthèse.</p></details></section>';
 target.insertAdjacentHTML('beforeend',box);
};
const baseSave=save;
save=function(){if(!baseSave())return false;let q=steps()[index];if(q&&q.key==='agencyRevenue'&&(a.agencyCA<a.ca||a.retro>a.agencyCA)){el('error').textContent='Le CA total de l’agence doit inclure votre CA personnel ; les rétrocessions ne peuvent pas dépasser ce CA total.';return false;}if(q&&q.key==='boostDetails'&&a.boostBase>a.direct*a.dca){el('error').textContent='La base Booster+ ne peut pas dépasser le CA total de vos filleuls directs.';return false;}return true;};

function validState(){
 const keys=steps().flatMap(q=>q.fields||[]);
 for(const f of keys){const v=a[f.key];if(!Number.isFinite(v)||v<f.min||v>f.max||(f.step===1&&!Number.isInteger(v)))return 'Complétez les valeurs demandées.';}
 if(a.profile!=='neo'&&((a.ca>0&&a.sales===0)||(a.ca===0&&a.sales>0)))return 'Vérifiez la cohérence entre le CA et le nombre de ventes.';
 if(a.profile==='agency'&&(a.agencyCA<a.ca||a.retro>a.agencyCA))return 'Le CA de l’agence doit inclure votre production ; les rétrocessions ne peuvent pas dépasser ce CA.';
 if(a.team==='yes'&&a.device==='booster'&&a.boostBase>a.direct*a.dca)return 'La base Booster+ dépasse le CA de vos filleuls directs.';
 return '';
}
function summaryMarkup(){
 const error=validState();if(error)return '<p class="error">'+error+'</p>';
 const rows=calculate(),neo=a.profile==='neo',total=rows.reduce((s,r)=>s+r.net,0),current=rows.reduce((s,r)=>s+(r.now||0),0),plus=plusResults();
 let h=`<div class="live-heading">Simulation actualisée · ${rows.length} ans</div><div class="live-grid"><div><span>Solde professionnel iad</span><strong>${money(total)}</strong></div>`;
 if(!neo)h+=`<div><span>Situation actuelle</span><strong>${money(current)}</strong></div><div><span>Écart hors bonus différés</span><strong>${money(total-current)}</strong></div>`;
 h+='</div>';
 if(a.team==='yes'&&a.device==='growth')h+=`<div class="live-bonus"><span>Bonus Croissance+ · 2 exercices, séparé</span><strong>${money(plus.growth[0]+plus.growth[1])}</strong></div>`;
 if(a.team==='yes'&&a.device==='tip')h+=`<div class="live-bonus"><span>Bonus TIP · ${a.tipMonths} mois, séparé${a.tipApproved==='yes'?'':' · sous réserve du comité'}</span><strong>${plus.issue?'Non calculé':money(plus.share[0]+plus.share[1])}</strong></div>${plus.issue?'<p class="error">'+plus.issue+'</p>':''}`;
 h+='<div class="live-caption">Selon les réponses saisies · avant cotisations et impôts. Les bonus différés restent séparés.</div>';
 return h;
}
function updateLive(){el('live').innerHTML=summaryMarkup();}
const previousRender=render;
render=function(){previousRender();el('live').hidden=index===0||index>=steps().length;if(!el('live').hidden)updateLive();el('content').querySelectorAll('input[data-key]').forEach(input=>{input.oninput=()=>{if(input.value===''||!input.checkValidity()){a[input.dataset.key]=NaN;el('live').innerHTML='<p class="error">Complétez ou corrigez le champ pour actualiser la simulation.</p>';return;}a[input.dataset.key]=Number(input.value);updateLive();};});};
const previousResult=result;
result=function(){
 previousResult();
 const hero=el('content').querySelector('.hero');if(hero)hero.innerHTML=summaryMarkup();
 const qs=steps();let recap='<details class="answers-review" open><summary>Vos réponses prises en compte</summary><div class="review-list">';
 for(let i=0;i<qs.length;i++){let q=qs[i];let answer=q.options?(q.options.find(o=>String(o[0])===String(a[q.key]))||[])[1]:q.fields.map(f=>f.label+' : '+Number(a[f.key]).toLocaleString('fr-FR')).join(' · ');recap+=`<button type="button" class="review-answer" data-review="${i}"><span>${q.title}</span><strong>${answer||'—'}</strong><small>Modifier →</small></button>`;}
 recap+='</div></details>';el('content').insertAdjacentHTML('beforeend',recap);
 el('content').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{index=Number(b.dataset.review);el('back').textContent='Retour';render();});
};

el('next').onclick=()=>{if(save()){const nextIndex=index+1;if(nextIndex>=steps().length&&validState()){el('error').textContent=validState();return;}index=nextIndex;render();}};el('back').onclick=()=>{if(index<steps().length&&!save())return;index=Math.max(0,index-1);el('back').textContent='Retour';render();};render();
// Short discovery path; existing calculation engine and eligibility rules retained.
const expertSteps=steps;
let horizon=12,refineOpen=false;
function simpleSteps(){
 const list=[expertSteps()[0]];
 if(a.profile==='neo')list.push(field('activitySimple','Quel démarrage imaginez-vous ?','Ces chiffres sont des hypothèses que vous pourrez ajuster.',[n('fee','Honoraires moyens par vente (€ HT)',1),n('y1','Ventes prévues la première année',0,1000),n('y2','Ventes prévues la deuxième année',0,1000)]));
 else list.push(field('activitySimple','Quelle est votre production personnelle ?','Honoraires HT générés avant votre pourcentage de commission, hors production de l’équipe.',[n('ca','CA honoraires personnel annuel (€ HT)'),n('sales','Nombre de ventes personnelles par an',0,1000)]));
 if(a.profile==='agency')list.push(field('currentSimple','Comment fonctionne votre agence aujourd’hui ?','CA et rétrocessions : par an. Charges de structure : par mois, hors rétrocessions déjà saisies. Zéro si le poste ne vous concerne pas.',[n('agencyCA','CA total de l’agence (€ HT/an)'),n('retro','Commissions versées aux indépendants (€ HT/an)'),n('rent','Loyer (€ HT/mois)'),n('payroll','Salaires et charges employeur (€/mois)'),n('portals','Portails et diffusion (€ HT/mois)'),n('franchise','Franchise / redevance (€ HT/mois)'),n('other','Autres frais de structure (€ HT/mois)')]));
 else if(a.profile!=='neo')list.push(field('currentSimple','Que percevez-vous aujourd’hui ?','Nous calculons votre rémunération à partir de votre taux et de votre pack.',[n('rate','Votre pourcentage de commission (%)',0,100,.1),n('network','Prix de votre pack (€ HT/mois)',0,100000,.01),...(a.profile==='team'?[n('currentRec','Récurrences actuelles de l’équipe (€ HT/an)')]:[])]));
 if(a.profile==='team'||a.profile==='agency')list.push(field('teamSimple','Quelle équipe envisagez-vous chez iad ?','Ne vous comptez pas. Indiquez zéro si personne ne vous accompagne. La base simule les récurrences classiques ; les bonus seront proposés selon votre projet.',[n('direct','Conseillers directement rattachés à vous',0,1000),n('dca','CA annuel moyen par conseiller (€ HT)') ]));
 return list;
}
function normalize(){if(a.profile==='agency')a.charges='yes';if(a.profile==='team'||a.profile==='agency')a.team=a.direct+a.indirect>0?'yes':'no';}
function currentProblem(){normalize();if(a.profile!=='neo'&&((a.ca>0&&a.sales===0)||(a.ca===0&&a.sales>0)))return 'Le CA et le nombre de ventes doivent être tous deux nuls ou supérieurs à zéro.';if(a.profile==='agency'&&(a.agencyCA<a.ca||a.retro>a.agencyCA))return 'Le CA de l’agence doit inclure votre production ; vérifiez aussi les rétrocessions.';if(a.team==='yes'&&a.device==='booster'&&a.boostBase>a.direct*a.dca)return 'La base Booster+ doit rester inférieure ou égale au CA des filleuls directs.';return '';}
function inputHTML(f){return `<label>${f.label}<input type="number" data-key="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" value="${Number.isFinite(a[f.key])?a[f.key]:''}" required inputmode="decimal"></label>`;}
function saveVisible(){for(const input of el('content').querySelectorAll('input[data-key]')){if(!input.checkValidity()||input.value===''){input.reportValidity();el('error').textContent='Merci de compléter les champs avec une valeur valide.';return false;}a[input.dataset.key]=Number(input.value);}normalize();return true;}
render=function(){
 normalize();const qs=simpleSteps();el('live').hidden=true;el('error').textContent='';el('path').textContent='Votre simulation en quelques questions';el('progress').style.width=((index+1)/(qs.length+1)*100)+'%';el('count').textContent=`Étape ${Math.min(index+1,qs.length+1)} sur ${qs.length+1}`;
 if(index>=qs.length){result();return;}
 const q=qs[index];el('back').hidden=index===0;el('back').textContent='← Retour';el('next').hidden=false;el('next').textContent=index===qs.length-1?'Découvrir mon résultat →':'Continuer →';
 el('content').innerHTML=`<h2>${q.title}</h2><p>${q.hint}</p>`+(q.options?'<div class="choices">'+q.options.map((o,i)=>`<button type="button" class="choice" data-option="${i}" aria-pressed="${a.profile===o[0]}"><strong>${o[1]}</strong><small>${o[2]}</small></button>`).join('')+'</div>':'<div class="fields compact-fields">'+q.fields.map(inputHTML).join('')+'</div>');
 el('content').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{a.profile=q.options[Number(b.dataset.option)][0];a.charges=a.profile==='agency'?'yes':'no';a.team=['team','agency'].includes(a.profile)?'yes':'no';a.device='none';a.indirect=0;render();});
 el('content').querySelectorAll('input[data-key]').forEach(input=>input.oninput=()=>{if(input.checkValidity()&&input.value!==''){a[input.dataset.key]=Number(input.value);}el('error').textContent='';});
};
function panels(){
 const badNumber=Object.values(a).some(v=>typeof v==='number'&&!Number.isFinite(v));const error=badNumber?'Complétez les valeurs avant de recalculer.':currentProblem();if(error)return '<p class="error">'+error+'</p>';
 const rows=calculate().slice(0,horizon===12?1:2),neo=a.profile==='neo';const sum=key=>rows.reduce((s,r)=>s+(r[key]||0),0),iad=sum('net'),current=sum('now'),p=plusResults();
 let h=`<div class="hero"><div class="live-heading">Votre projection sur ${horizon} mois</div><div class="live-grid">${neo?'':`<div><span>${a.profile==='agency'?'Solde actuel de l’agence':'Situation actuelle'}</span><strong>${money(current)}</strong></div>`}<div><span>Solde professionnel iad</span><strong>${money(iad)}</strong></div>${neo?'':`<div><span>Différence</span><strong>${iad-current>0?'+':''}${money(iad-current)}</strong></div>`}</div><div class="live-caption">Après les frais saisis, avant cotisations sociales et impôts. Hors bonus différés.</div></div>`;
 if(a.team==='yes'&&a.device==='growth')h+=`<div class="live-preview"><strong>Croissance+ : ${money(p.growth.slice(0,horizon===12?1:2).reduce((x,y)=>x+y,0))}</strong><p class="result-note">Bonus séparé, sur ${horizon===12?'un exercice':'deux exercices'} juillet–juin. Il n’est pas ajouté au solde ci-dessus.</p></div>`;
 if(a.team==='yes'&&a.device==='tip')h+=`<div class="live-preview"><strong>TIP : ${p.issue?'non calculé':money(p.share.slice(0,horizon===12?1:2).reduce((x,y)=>x+y,0))}</strong><p class="result-note">${p.issue||`${a.tipRole==='leader'?'Part reversée au Team Leader':'Bonus du manager intégrateur'} sur ${Math.min(horizon,a.tipMonths)} mois. ${a.tipApproved==='yes'?'Validation déclarée.':'Sous réserve de validation du Comité TIP.'} Ce bonus reste séparé du solde ci-dessus.`}</p></div>`;
 if(a.team==='yes'&&a.device==='none')h+='<p class="result-note">Votre équipe est simulée aux taux classiques. « Affiner » permet d’étudier les bonus adaptés à votre projet et leurs conditions.</p>';
 let row=(label,key,sign=1)=>`<tr><th>${label}</th>${rows.map(r=>'<td>'+money((r[key]||0)*sign)+'</td>').join('')}</tr>`;
 h+='<details><summary>Comprendre le calcul</summary><table class="table"><thead><tr><th>Montants HT</th>'+rows.map((_,i)=>'<th>Année '+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+row('Commissions personnelles','gross')+row('Frais administratifs','fees',-1)+row('Récurrences classiques','rec')+row('Majoration Booster+','boost')+row('Pack après Starter+','pack',-1)+row('Autres frais chez iad','other',-1)+row('Frais ponctuels','once',-1)+row('Solde professionnel iad','net')+'</tbody></table><p class="result-note">Starter+ préparamétré : première vente au 13e mois et 50 apporteurs Propertips, soit 12 mois de pack réduit sous conditions. Paramètres modifiables dans « Affiner ». Aucun frais initial iad ajouté.</p><p class="result-note">Production+ selon le CA avant chaque vente, ventes supposées identiques. Les dépenses conservées chez iad sont à préciser dans « Affiner », notamment pour une agence. Une simulation de structure n’est pas un salaire net.</p></details>';
 return h;
}
function advancedMarkup(){
 const keptTeam=a.team;let qs=expertSteps().filter(q=>!['profile','origin','first','starter'].includes(q.key));
 a.team=keptTeam;if(a.profile==='agency')qs=qs.filter(q=>q.key!=='team');
 let h='<div class="advanced-intro">Ajustez uniquement ce qui vous concerne. Les montants du résumé se recalculent à chaque modification.</div>';
 if(a.team==='yes')h+='<p class="result-note">Équipe de nouveaux filleuls : étudiez Booster+. Organisation déjà développée : étudiez Croissance+. Arrivée d’un groupe de professionnels : étudiez le TIP.</p>';
 for(const q of qs){let title=q.key==='device'?'Quel projet d’équipe voulez-vous approfondir ?':q.title;h+='<details class="advanced-group"><summary>'+title+'</summary>';
 if(q.options)h+=`<label>${title}<select data-select="${q.key}">${q.options.map(o=>`<option value="${o[0]}" ${String(a[q.key])===String(o[0])?'selected':''}>${o[1]} — ${o[2]}</option>`).join('')}</select></label>`;
 if(q.fields)h+='<div class="fields compact-fields">'+q.fields.map(inputHTML).join('')+'</div>';
 h+='<p class="result-note">'+q.hint+'</p></details>';
 }
 return h;
}
function wireAdvanced(){
 el('content').querySelectorAll('input[data-key]').forEach(input=>input.oninput=()=>{a[input.dataset.key]=input.value!==''&&input.checkValidity()?Number(input.value):NaN;const bad=[...el('content').querySelectorAll('input[data-key]')].some(x=>x.value===''||!x.checkValidity());root.querySelector('#sq-panels').innerHTML=bad?'<p class="error">Complétez le champ en cours pour actualiser le résultat.</p>':panels();});
 el('content').querySelectorAll('[data-select]').forEach(sel=>sel.onchange=()=>{a[sel.dataset.select]=sel.value;if(sel.dataset.select==='team'&&a.team==='no')a.device='none';refineOpen=true;result();});
}
result=function(){
 normalize();el('back').hidden=false;el('back').textContent='← Modifier mes réponses';el('next').hidden=true;el('live').hidden=true;el('count').textContent='Votre résultat';el('progress').style.width='100%';
 el('content').innerHTML='<h2>Votre résultat</h2><p>À activité comparable, sur la période choisie.</p><div class="periods"><button type="button" data-period="12" aria-pressed="'+(horizon===12)+'">12 mois</button><button type="button" data-period="24" aria-pressed="'+(horizon===24)+'">24 mois</button></div><div id="sq-panels">'+panels()+'</div><details id="sq-refine" '+(refineOpen?'open':'')+'><summary class="refine-button">Affiner ma simulation</summary>'+advancedMarkup()+'</details>';
 el('content').querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{horizon=Number(b.dataset.period);refineOpen=root.querySelector('#sq-refine').open;result();});
 wireAdvanced();
};
el('next').onclick=()=>{if(saveVisible()){let qs=simpleSteps(),q=qs[index];if((q.key==='currentSimple'||(q.key==='activitySimple'&&a.profile!=='agency'))&&currentProblem()){el('error').textContent=currentProblem();return;}index++;render();}};
el('back').onclick=()=>{const qs=simpleSteps();if(index<qs.length&&!saveVisible())return;index=Math.max(0,Math.min(index,qs.length)-1);render();};
render();

// One decision per screen, with the existing calculation engine.
const groupedSteps=simpleSteps;
simpleSteps=function(){
 const saved=a.team,groups=groupedSteps();a.team=saved;
 const out=[choice('profile','Quelle est votre situation ?','Choisissez le profil qui vous correspond.',[
 ['neo','Je débute dans l’immobilier','Reconversion ou première activité'],
 ['solo','Mandataire sans équipe','Mon activité personnelle'],
 ['team','Mandataire avec une équipe','Mon activité et mon équipe'],
 ['agency','Dirigeant d’agence','Mon activité et ma structure']])];
 const titles={fee:'Quels honoraires moyens par vente ?',y1:'Combien de ventes la première année ?',y2:'Et la deuxième année ?',ca:'Quel chiffre d’affaires réalisez-vous personnellement ?',sales:'Combien de ventes réalisez-vous par an ?',rate:'Quel pourcentage de commission touchez-vous ?',network:'Combien coûte votre pack actuel ?',currentRec:'Combien votre équipe vous rapporte-t-elle ?',agencyCA:'Quel est le chiffre d’affaires total de votre agence ?',retro:'Combien reversez-vous aux indépendants ?',other:'Combien coûte votre structure chaque mois ?',direct:'Combien de conseillers vous accompagneraient ?',dca:'Quel chiffre d’affaires par conseiller ?'};
 const hints={ca:'Honoraires HT avant votre partage de commission, hors équipe.',sales:'Vos ventes personnelles uniquement.',rate:'La part des honoraires qui vous revient.',network:'Le montant mensuel hors taxes.',currentRec:'Les revenus annuels de votre équipe, hors ventes personnelles.',agencyCA:'Votre production et celle de vos collaborateurs réunies.',retro:'Total annuel. Les salaires seront inclus dans les frais de structure.',other:'Loyer, salaires et charges employeur, diffusion et autres frais. Hors rétrocessions.',direct:'Sans vous compter. Mettez 0 si vous venez seul.',dca:'Une moyenne annuelle HT, pour chaque conseiller.',fee:'Honoraires HT avant votre rémunération.',y1:'Une hypothèse de production sur les 12 premiers mois.',y2:'Une hypothèse pour les mois 13 à 24.'};
 for(const group of groups.slice(1))for(const f of group.fields||[]){
  if(['rent','payroll','portals','franchise'].includes(f.key))continue;
  if(f.key==='dca'&&a.direct===0)continue;
  if(f.key==='other')f.label='Total des frais de structure (€ HT/mois)';
  out.push(field(f.key,titles[f.key]||group.title,hints[f.key]||group.hint,[f]));
 }
 if(a.profile==='agency')out.push(field('future','Quels frais conserveriez-vous chez iad ?','Hors pack iad, déjà inclus dans le calcul.',[n('future','Frais professionnels prévus (€ HT/mois)')]));
 return out;
};
const quietRender=render;
render=function(){if(a.profile==='agency'&&simpleSteps()[index]?.key==='other'){a.other=a.other+a.rent+a.payroll+a.portals+a.franchise;a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}quietRender();if(index<simpleSteps().length){const q=simpleSteps()[index];el('path').textContent=index===0?'Votre profil':(['direct','dca'].includes(q.key)?'Votre équipe':(['rate','network','currentRec','agencyCA','retro','other','future'].includes(q.key)?'Vos revenus et frais':'Votre activité'));el('count').textContent=`Question ${index+1} / ${simpleSteps().length}`;el('content').querySelectorAll('input[data-key]').forEach(input=>{const previous=input.oninput;input.oninput=()=>{previous();if(input.dataset.key==='other'&&a.profile==='agency'){a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}};input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('next').onclick();}};});}};
const detailedPanels=panels;
panels=function(){
 const detail=detailedPanels();if(detail.startsWith('<p class="error">'))return detail;
 const rows=calculate().slice(0,horizon===12?1:2),sum=k=>rows.reduce((total,r)=>total+(r[k]||0),0),iad=sum('net'),now=sum('now'),difference=iad-now;
 const start=detail.indexOf('<details>'),extra=detail.indexOf('<div class="live-preview">');
 const bonus=extra>=0?detail.slice(extra,start):'';
 return `<div class="readable-result"><div class="comparison">${a.profile==='neo'?'':`<div><span>Aujourd’hui</span><strong>${money(now)}</strong></div>`}<div class="iad-value"><span>Avec iad</span><strong>${money(iad)}</strong></div></div>${a.profile==='neo'?'':comparisonImpactMarkup(difference)}<p class="basis">Après les frais saisis · Avant cotisations et impôts</p></div>${bonus}${detail.slice(start)}`;
};
const readablePreviousResult=result;
result=function(){readablePreviousResult();el('path').textContent='Votre comparaison';};
el('next').onclick=()=>{
 if(!saveVisible())return;const qs=simpleSteps(),q=qs[index];let error='';
 if(q.key==='other'&&a.profile==='agency'){a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}
 if(q.key==='sales'&&((a.ca>0&&a.sales===0)||(a.ca===0&&a.sales>0)))error='Renseignez un chiffre d’affaires et un nombre de ventes cohérents.';
 if(q.key==='agencyCA'&&a.agencyCA<a.ca)error='Le total de l’agence doit inclure votre production personnelle.';
 if(q.key==='retro'&&a.retro>a.agencyCA)error='Les rétrocessions ne peuvent pas dépasser le chiffre d’affaires total.';
 if(index===qs.length-1)error=error||currentProblem();
 if(error){el('error').textContent=error;return;}index++;render();
};
render();

// One adaptive entry point; shared result and calculation engine.
Object.assign(a,{experience:'pro',withTeam:'no',withAgency:'no'});
const readableQuestions=simpleSteps;
function syncSituation(){
 a.profile=a.experience==='new'?'neo':a.withAgency==='yes'?'agency':a.withTeam==='yes'?'team':'solo';
 a.team=a.withTeam==='yes'?'yes':'no';
 if(a.profile==='agency')a.charges='yes';
 if(a.team==='no')a.device='none';
}
normalize=function(){syncSituation();};
simpleSteps=function(){
 syncSituation();
 const list=[choice('experience','Travaillez-vous déjà dans l’immobilier ?','Commençons par votre situation actuelle.',[['new','Je débute','Reconversion ou première activité'],['pro','Oui, je suis déjà professionnel','Je souhaite comparer ma situation']]),
 choice('withTeam',a.experience==='new'?'Souhaitez-vous développer une équipe ?':'Travaillez-vous avec une équipe ?','Nous adapterons les questions à votre réponse.',[['no','Non, je travaille seul','Ma production personnelle uniquement'],['yes','Oui, avec une équipe','Ma production et les revenus de mon équipe']])];
 if(a.experience==='pro')list.push(choice('withAgency','Dirigez-vous une agence ?','Une structure dont vous supportez les dépenses.',[['no','Non','Je renseigne ma commission et mon pack'],['yes','Oui, j’ai une agence','Je renseigne le chiffre d’affaires et les frais de ma structure']]));
 const questions=readableQuestions().slice(1);syncSituation();
 for(const q of questions){if(a.withTeam==='no'&&['direct','dca','currentRec'].includes(q.key))continue;list.push(q);}
 if(a.profile==='neo'&&a.withTeam==='yes'){
  list.push(field('direct','Combien de conseillers parraineriez-vous ?','Hypothèse à partir de la deuxième année.',[n('direct','Nombre de conseillers directs',0,1000)]));
  if(a.direct>0)list.push(field('dca','Quel chiffre d’affaires par conseiller ?','Une moyenne annuelle HT.',[n('dca','CA annuel moyen (€ HT)',0)]));
 }
 return list;
};
render=function(){
 normalize();const qs=simpleSteps();el('live').hidden=true;el('error').textContent='';
 if(index>=qs.length){result();return;}
 const q=qs[index];
 if(q.key==='other'&&a.profile==='agency'){a.other+=a.rent+a.payroll+a.portals+a.franchise;a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}
 el('path').textContent=q.options?'Votre situation':(['direct','dca','currentRec'].includes(q.key)?'Votre équipe':'Votre activité');
 el('count').textContent=`Question ${index+1} / ${qs.length}`;el('progress').style.width=((index+1)/(qs.length+1)*100)+'%';
 el('back').hidden=index===0;el('back').textContent='← Retour';el('next').hidden=false;el('next').textContent=index===qs.length-1?'Voir mon résultat →':'Continuer →';
 el('content').innerHTML=`<h2>${q.title}</h2><p>${q.hint}</p>`+(q.options?'<div class="choices">'+q.options.map((o,i)=>`<button type="button" class="choice" data-option="${i}" aria-pressed="${a[q.key]===o[0]}"><strong>${o[1]}</strong><small>${o[2]}</small></button>`).join('')+'</div>':'<div class="fields compact-fields">'+q.fields.map(inputHTML).join('')+'</div>');
 el('content').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{
  const value=q.options[Number(b.dataset.option)][0];
  if(a[q.key]!==value){a[q.key]=value;a.device='none';if(q.key==='experience'){a.withAgency='no';a.charges='no';}if(q.key==='withAgency')a.charges=value==='yes'?'yes':'no';if(q.key==='withTeam'&&value==='no')a.indirect=0;}
  syncSituation();render();
 });
 el('content').querySelectorAll('input[data-key]').forEach(input=>{
  input.oninput=()=>{if(input.checkValidity()&&input.value!=='')a[input.dataset.key]=Number(input.value);el('error').textContent='';};
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('next').onclick();}};
 });
};
// Keep situation choices in the main path; advanced settings cannot override them.
const unifiedWire=wireAdvanced;
wireAdvanced=function(){unifiedWire();el('content').querySelectorAll('[data-select]').forEach(sel=>{
 if(sel.dataset.select==='team'){sel.onchange=()=>{a.withTeam=sel.value;syncSituation();refineOpen=true;result();};}
});};
index=0;
render();

// All inputs and the comparison share a single screen.
function flatFields(){
 const questions=simpleSteps().filter(q=>!q.options);
 const fields=questions.map(q=>q.fields[0]);if(a.withTeam==='yes'&&!fields.some(f=>f.key==='dca'))fields.push(n('dca','CA annuel moyen par conseiller (€ HT)'));return fields;
}
function flatResult(){
 normalize();return panels();
}
render=function(){
 normalize();el('back').hidden=true;el('next').hidden=true;el('live').hidden=true;el('error').textContent='';
 const labels={neo:'Je débute',solo:'Mandataire seul',team:'Mandataire avec équipe',agency:'Dirigeant d’agence'};
 const fields=flatFields();
 el('content').innerHTML=`<div class="flat-heading"><h2>Comparez votre activité avec iad</h2><p>Modifiez vos chiffres : le résultat se met à jour immédiatement.</p></div><div class="flat-profile"><label>Votre situation<select id="sq-flat-profile">${Object.entries(labels).map(([key,label])=>`<option value="${key}" ${a.profile===key?'selected':''}>${label}</option>`).join('')}</select></label>${['neo','agency'].includes(a.profile)?`<label>Équipe à simuler<select id="sq-flat-team"><option value="no" ${a.withTeam==='no'?'selected':''}>Sans équipe</option><option value="yes" ${a.withTeam==='yes'?'selected':''}>Avec une équipe</option></select></label>`:''}</div><div class="flat-layout"><section class="flat-inputs"><h3>Vos chiffres</h3><div class="flat-fields">${fields.map(inputHTML).join('')}</div></section><section class="flat-output"><div class="flat-output-head"><h3>Votre comparaison</h3><div class="periods"><button type="button" data-period="12" aria-pressed="${horizon===12}">12 mois</button><button type="button" data-period="24" aria-pressed="${horizon===24}">24 mois</button></div></div><div id="sq-panels" aria-live="polite">${flatResult()}</div></section></div><details id="sq-refine" ${refineOpen?'open':''}><summary class="refine-button">Dispositifs + et réglages détaillés</summary>${advancedMarkup()}</details>`;
 root.querySelector('#sq-flat-profile').onchange=e=>{
  const p=e.target.value;a.experience=p==='neo'?'new':'pro';a.withAgency=p==='agency'?'yes':'no';a.withTeam=p==='team'?'yes':'no';a.charges=p==='agency'?'yes':'no';a.device='none';a.indirect=0;
  // Recover unfinished edits when changing situation, rather than retaining NaN.
  for(const [key,value] of Object.entries(flatValid))if(!Number.isFinite(a[key])&&typeof a[key]==='number')a[key]=value;
  syncSituation();render();
 };
 const teamSelect=root.querySelector('#sq-flat-team');if(teamSelect)teamSelect.onchange=e=>{a.withTeam=e.target.value;a.device='none';syncSituation();render();};
 el('content').querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{horizon=Number(b.dataset.period);refineOpen=root.querySelector('#sq-refine').open;render();});
 el('content').querySelectorAll('input[data-key]').forEach(input=>input.oninput=()=>{
  const key=input.dataset.key;const value=input.value!==''&&input.checkValidity()?Number(input.value):NaN;a[key]=value;if(Number.isFinite(value))flatValid[key]=value;
  if(key==='other'&&a.profile==='agency'){a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}
  // Synchronize fields repeated in the optional detailed settings.
  el('content').querySelectorAll('input[data-key]').forEach(peer=>{if(peer!==input&&peer.dataset.key===key)peer.value=input.value;});
  root.querySelector('#sq-panels').innerHTML=flatResult();
 });
 el('content').querySelectorAll('[data-select]').forEach(sel=>sel.onchange=()=>{a[sel.dataset.select]=sel.value;if(sel.dataset.select==='team')a.withTeam=sel.value;refineOpen=true;render();});
};
const flatValid=Object.fromEntries(Object.entries(a).filter(([key,value])=>typeof value==='number'));
result=render;
render();

function deviceQuestions(device){
 const saved=a.device,team=a.team;a.device=device;
 const all=expertSteps();a.device=saved;a.team=team;
 const keys={starter:['startEligible','starterFacts'],booster:['boostEligible','boostCohort','boostDetails'],growth:['cap','growthAmounts','cap2'],tip:['tipRole','tipLevel','tipPeople','tipOrigin','tipActivity','tipApproved','tipTransfer']};
 return all.filter(q=>keys[device].includes(q.key));
}
function deviceControls(device){return deviceQuestions(device).map(q=>`<div class="device-control">${q.options?`<label>${q.title}<select data-select="${q.key}">${q.options.map(o=>`<option value="${o[0]}" ${String(a[q.key])===String(o[0])?'selected':''}>${o[1]}</option>`).join('')}</select></label>`:`<div class="fields">${q.fields.map(inputHTML).join('')}</div>`}<p>${q.hint.replaceAll('ton support','le support').replaceAll('ton précédent simulateur','la simulation de référence')}</p></div>`).join('');}
function deviceSummary(key){
 const rows=calculate().slice(0,horizon===12?1:2),total=k=>rows.reduce((s,r)=>s+(r[k]||0),0);
 if(Object.values(a).some(v=>typeof v==='number'&&!Number.isFinite(v)))return 'Complétez le montant en cours.';
 if(key==='starter')return a.startEligible==='yes'?`<strong>${money(total('starterSaving'))} d’économie de pack</strong><span>Déjà intégrée au résultat · Éligibilité à confirmer</span>`:'<strong>Non retenu dans cette simulation</strong><span>Pack standard sélectionné.</span>';
 if(key==='production'){
  const gain=rows.reduce((s,r)=>s+r.gross-r.fees-r.ca*.69,0);
  return gain>0?`<strong>${money(gain)} de supplément estimé</strong><span>Déjà intégré · Après frais administratifs Production+</span>`:'<strong>Pas de supplément sur la période</strong><span>Le seuil avant une vente n’est pas atteint dans cette projection.</span>';
 }
 if(key==='booster'){
  const available=a.boostEligible==='yes'&&a.boostBase<=a.direct*a.dca;
  const amount=a.boostBase*(a.boostCohort==='2'?.07:.03)*a.boostMonths/12;
  return available?`<strong>${money(a.profile==='neo'&&horizon===12?0:amount)} de bonus potentiel</strong><span>Conditions déclarées · ${a.device==='booster'?'Inclus dans le résultat':'Scénario séparé du résultat'}</span>`:'<strong>Éligibilité à confirmer</strong><span>Moins de 5 filleuls au 1er juillet de référence, nouvelles activations admissibles, hors TIP.</span>';
 }
 const saved=a.device;a.device=key;const p=plusResults();a.device=saved;
 if(key==='growth')return Number(a.cap)>0||horizon===24&&Number(a.cap2)>0?`<strong>${money(p.growth.slice(0,horizon===12?1:2).reduce((s,v)=>s+v,0))} de bonus potentiel</strong><span>Scénario séparé · Exercices juillet–juin · CAP et progression à confirmer</span>`:'<strong>Accessible à partir du CAP 5</strong><span>À étudier selon votre qualification au 1er juillet et la progression de vos récurrences.</span>';
 if(a.tipPros<3)return '<strong>Au moins 3 professionnels requis</strong><span>Renseignez les professionnels présents à l’intégration dans les conditions TIP.</span>';
 return `<strong>${p.issue?'Conditions à compléter':money(p.share.slice(0,horizon===12?1:2).reduce((s,v)=>s+v,0))+' de bonus potentiel'}</strong><span>${p.issue||'Scénario séparé · '+(a.tipApproved==='yes'?'Validation déclarée':'Sous réserve du Comité TIP')+' · Reversement au Team Leader à convenir'}</span>`;
}
function automaticDevices(){
 const defs=[['starter','Starter+','Réduction du pack au démarrage'],['production','Production+','Commission liée à votre production']];
 if(a.team==='yes')defs.push(['booster','Booster+','Nouveaux filleuls éligibles'],['growth','Croissance+','Progression des récurrences']);
 if(a.team==='yes'&&a.profile!=='neo')defs.push(['tip','TIP','<strong>Vous rejoignez iad avec votre équipe ?</strong> Vous êtes le Team Leader entrant.<br><strong>Vous accueillez cette équipe chez iad ?</strong> Vous êtes le manager intégrateur.']);
 return `<section class="auto-devices"><h3>Les dispositifs pour votre projet</h3><p class="device-intro">Estimations sur ${horizon} mois. Les conditions restent à vérifier ; les bonus d’équipe ne s’additionnent pas automatiquement.</p><div class="device-grid">${defs.map(([key,name,sub])=>`<article class="device-card"><h4>${name}</h4><p>${sub}</p><div id="sq-device-${key}" class="device-status">${deviceSummary(key)}</div>${key==='production'?'':`<details><summary>Conditions et simulation</summary>${deviceControls(key)}</details>`}</article>`).join('')}</div></section>`;
}
const beforeDeviceRender=render;
render=function(){
 beforeDeviceRender();
 root.querySelector('#sq-refine').insertAdjacentHTML('beforebegin',automaticDevices());
 const updateStatuses=()=>{for(const key of ['starter','production','booster','growth','tip']){const node=root.querySelector('#sq-device-'+key);if(node)node.innerHTML=deviceSummary(key);}};
 el('content').querySelectorAll('input[data-key]').forEach(input=>{input.oninput=()=>{
  const key=input.dataset.key,value=input.value!==''&&input.checkValidity()?Number(input.value):NaN;a[key]=value;if(Number.isFinite(value))flatValid[key]=value;
  if(key==='other'&&a.profile==='agency'){a.rent=0;a.payroll=0;a.portals=0;a.franchise=0;}
  el('content').querySelectorAll('input[data-key]').forEach(peer=>{if(peer!==input&&peer.dataset.key===key)peer.value=input.value;});
  root.querySelector('#sq-panels').innerHTML=flatResult();updateStatuses();
 };});
 el('content').querySelectorAll('[data-select]').forEach(sel=>sel.onchange=()=>{a[sel.dataset.select]=sel.value;if(sel.dataset.select==='team')a.withTeam=sel.value;render();});
};
result=render;
render();

const resultBeforeTipGain=flatResult;
flatResult=function(){
 const html=resultBeforeTipGain();
 if(a.team!=='yes'||a.profile==='neo'||Object.values(a).some(v=>typeof v==='number'&&!Number.isFinite(v)))return html;
 const selected=a.device;a.device='tip';const estimate=plusResults();a.device=selected;
 const amount=estimate.share.slice(0,horizon===12?1:2).reduce((sum,v)=>sum+v,0);
 const beneficiary=a.tipRole==='leader'?`Part du Team Leader : ${a.tipShare} % du bonus`:'Bonus du manager intégrateur';
 const block=`<div class="tip-extra"><span>Gain supplémentaire TIP · ${horizon} mois</span><strong>${estimate.issue?'À compléter':'+'+money(amount)}</strong><p>${estimate.issue||beneficiary+' · '+(a.tipApproved==='yes'?'Validation déclarée.':'Sous réserve de validation du Comité TIP.')}</p><p>Présenté séparément du montant « Avec iad ». Le cumul avec les autres bonus doit être vérifié.</p></div>`;
 return block+html;
};
render();

function explicitTipAmount(){
 const invalid=['tipBase1','tipBase2','tipPros','tipPros2','tipMonths','tipShare','tipUsed'].some(k=>!Number.isFinite(Number(a[k])));
 if(invalid)return '<strong>Montant à compléter</strong><span>Renseignez les valeurs du dossier TIP pour calculer le bonus.</span>';
 const selected=a.device;a.device='tip';const data=plusResults();a.device=selected;
 if(data.issue)return `<strong>Montant non calculable</strong><span>${data.issue}</span><span>Ouvrez « Conditions et simulation » pour corriger le dossier.</span>`;
 const years=data.share,total=years[0]+years[1],shown=horizon===12?years[0]:total;
 return `<strong class="tip-main-amount">+${money(shown)} sur ${horizon} mois</strong><div class="tip-year-amounts"><div><span>Année 1</span><b>${money(years[0])}</b></div><div><span>Année 2</span><b>${money(years[1])}</b></div><div><span>Total sur 24 mois</span><b>${money(total)}</b></div></div><span>${a.tipRole==='leader'?`Part du Team Leader : ${a.tipShare} % du bonus, selon accord`:'Bonus versé au manager intégrateur'}.</span><span>Hypothèses de CA éligible : ${money(a.tipBase1)} en année 1 et ${money(a.tipBase2)} en année 2. ${a.tipApproved==='yes'?'Validation déclarée.':'Sous réserve de validation du Comité TIP.'}</span>`;
}
const priorDeviceSummary=deviceSummary;
deviceSummary=function(key){return key==='tip'?explicitTipAmount():priorDeviceSummary(key);};
flatResult=function(){
 const base=resultBeforeTipGain();
 if(a.team!=='yes'||a.profile==='neo')return base;
 return `<div class="tip-extra"><span>Votre gain supplémentaire TIP</span>${explicitTipAmount()}<p>Bonus présenté séparément du montant « Avec iad », sans cumul automatique avec les autres dispositifs.</p></div>`+base;
};
render();

Object.assign(a,{tipCA1:40000,tipCA2:50000,tipNewPros:0,tipNewMonths:12});
function tipProjection(){
 const count=a.tipPros,newCount=a.tipNewPros,annual1=Math.min(a.tipCA1,65000),annual2=Math.min(a.tipCA2,65000);
 const base1=count*annual1,base2=(count+newCount*a.tipNewMonths/12)*annual2;
 const issue=count<3?'Au moins 3 professionnels sont requis à l’intégration.':a.tipOrigin==='far'?'Le critère d’enseigne ou de bassin d’emploi n’est pas rempli.':a.tipLevel!=='unlimited'&&a.tipUsed>=Number(a.tipLevel)?'Le quota annuel du manager est atteint.':'';
 const factor=a.tipRole==='leader'?a.tipShare/100:1;
 const amounts=issue?[0,0]:[base1*.1*Math.min(12,a.tipMonths)/12,base2*.1*Math.max(0,a.tipMonths-12)/12];
 return {base1,base2,totalPeople:count+newCount,issue,tip:amounts,share:amounts.map(v=>v*factor)};
}
const preGrowthPlus=plusResults;
plusResults=function(){const prior=preGrowthPlus();if(a.device!=='tip')return prior;const p=tipProjection();return {...prior,...p};};
const preGrowthQuestions=deviceQuestions;
deviceQuestions=function(device){
 if(device!=='tip')return preGrowthQuestions(device);
 let qs=preGrowthQuestions(device).filter(q=>!['tipPeople','tipActivity'].includes(q.key));
 qs.splice(2,0,field('tipGrowthInputs','Votre équipe TIP','Le CA est plafonné à 65 000 € par personne et par an dans le calcul. Les nouveaux entrants restent soumis aux conditions du TIP et à sa fenêtre de 24 mois.',[
 n('tipPros','Professionnels présents au départ',1,1000),
 n('tipCA1','CA moyen par personne — année 1 (€ HT)',0,10000000),
 n('tipNewPros','Nouveaux professionnels en année 2',0,1000),
 n('tipCA2','CA annuel moyen par personne — année 2 (€ HT)',0,10000000),
 n('tipNewMonths','Mois moyens de présence des nouveaux en année 2',0,12),
 n('tipUsed','TIP déjà utilisés par le manager cette année',0,1000)
 ]));
 return qs;
};
explicitTipAmount=function(){
 const keys=['tipPros','tipCA1','tipCA2','tipNewPros','tipNewMonths','tipShare','tipUsed'];
 if(keys.some(k=>!Number.isFinite(a[k])))return '<strong>Montant à compléter</strong><span>Terminez la saisie pour actualiser le calcul.</span>';
 const p=tipProjection();if(p.issue)return `<strong>Montant non calculable</strong><span>${p.issue}</span>`;
 const total=p.share[0]+p.share[1],shown=horizon===12?p.share[0]:total;
 return `<strong class="tip-main-amount">+${money(shown)} sur ${horizon} mois</strong><div class="tip-year-amounts"><div><span>Année 1 · ${a.tipPros} professionnels</span><b>${money(p.share[0])}</b></div><div><span>Année 2 · ${p.totalPeople} professionnels</span><b>${money(p.share[1])}</b></div><div><span>Total sur 24 mois</span><b>${money(total)}</b></div></div><span>Bases de CA retenues : ${money(p.base1)} puis ${money(p.base2)}. Plafond : 65 000 € par personne/an.</span><span>${a.tipNewPros} nouvel entrant${a.tipNewPros>1?'s':''} en année 2, pendant ${a.tipNewMonths} mois en moyenne. CA moyen hors activités exclues du TIP.</span><span>${a.tipRole==='leader'?`Reversement simulé au Team Leader : ${a.tipShare} %.`:'Bonus du manager intégrateur.'} Sous réserve des conditions et de validation du TIP.</span>`;
};
// Keep one authoritative set of TIP controls; remove older duplicate TIP fields.
const preGrowthAdvanced=advancedMarkup;
advancedMarkup=function(){
 const selected=a.device;if(selected==='tip')a.device='none';const html=preGrowthAdvanced();a.device=selected;return html;
};
a.tipMonths=24;
for(const key of ['tipCA1','tipCA2','tipNewPros','tipNewMonths'])flatValid[key]=a[key];
render();


let leadUnlocked=false, leadSending=false, leadDraft={}, leadSubmissionId='';
const LEAD_ENDPOINT='https://script.google.com/macros/s/AKfycbz6ZtOtnaGlVn0vLQr-kBl5aIjmCr2oCBlfJFzq8EiVZVpsG4gTRREGtLxAWQFbn8360Q/exec', LEAD_SOURCE='Team Lucky', LEAD_CONTACT='Élodie Cimiotta';
const ungatedResult=flatResult,ungatedDevices=automaticDevices;
/* Dates vérifiées sur les pages de présentations Tribu Immo et Team Lucky le 11/10/2026.
   Les séances passées sont masquées automatiquement ; pas d'inscription automatique. */
const meetingSessions=[
 {type:'visio',start:'2026-10-13T18:30:00+02:00',date:'13 octobre 2026',time:'18 h 30 – 19 h 15'},
 {type:'visio',start:'2026-10-27T18:30:00+01:00',date:'27 octobre 2026',time:'18 h 30 – 19 h 15'},
 {type:'visio',start:'2026-11-10T18:30:00+01:00',date:'10 novembre 2026',time:'18 h 30 – 19 h 15'},
 {type:'presentiel',start:'2027-01-12T18:30:00+01:00',date:'12 janvier 2027',time:'18 h 30 – 19 h 30'},
 {type:'presentiel',start:'2027-04-20T18:30:00+02:00',date:'20 avril 2027',time:'18 h 30 – 19 h 30'},
 {type:'presentiel',start:'2027-06-29T18:30:00+02:00',date:'29 juin 2027',time:'18 h 30 – 19 h 30'}
];
function meetingChoicesMarkup(){
 const available=meetingSessions.filter(session=>Date.parse(session.start)>Date.now());
 const formatOptions=type=>available.filter(s=>s.type===type).map(s=>{
  const typeName=type==='visio'?'Visio (Google Meet)':'Présentiel (Narbonne)';
  const label=`${s.date} · ${s.time} (heure de Paris)`;
  return `<option value="${typeName} — ${label}">${label}</option>`;
 }).join('');
 const visio=formatOptions('visio'),presentiel=formatOptions('presentiel');
 return `<option value="Je souhaite d’abord consulter ma simulation">Je consulte d’abord ma simulation (sans rendez-vous)</option>
 ${visio?`<optgroup label="Présentation en visio · Google Meet">${visio}</optgroup>`:''}
 ${presentiel?`<optgroup label="Présentation en présentiel · Narbonne">${presentiel}</optgroup>`:''}
 <optgroup label="Entretien individuel"><option value="Entretien individuel — à organiser avec ${LEAD_CONTACT}">Demander un entretien individuel avec ${LEAD_CONTACT}</option></optgroup>`;
}
/* Présentation du même écart professionnel, sans modification de la formule.
   L'écart mensuel est une moyenne : écart sur la période divisé par le nombre de mois. */
function signedComparisonAmount(value){
 const rounded=Math.round(value);
 return (rounded>0?'+ ':rounded<0?'− ':'')+money(Math.abs(rounded));
}
function comparisonImpactMarkup(delta){
 const rounded=Math.round(delta),tone=rounded>0?'positive':rounded<0?'negative':'neutral';
 const title=rounded>0?'Vous gagneriez plus avec iad':rounded<0?'Vous gagneriez moins avec iad':'Vous gagneriez autant avec iad';
 return `<div class="sim-impact sim-impact--${tone}" aria-label="Comparaison des revenus avec iad">
 <span class="sim-impact-kicker">RÉSULTAT DE VOTRE COMPARAISON</span>
 <h3 class="sim-impact-title">${title}</h3>
 <div class="sim-impact-main"><strong class="sim-impact-amount">${signedComparisonAmount(delta/horizon)}</strong><span class="sim-impact-frequency">/ mois en moyenne</span></div>
 <p class="sim-impact-period">Soit <strong>${signedComparisonAmount(delta)}</strong> sur ${horizon} mois</p>
 <p class="sim-impact-disclaimer">Écart estimé selon vos données, après frais saisis, avant cotisations sociales et impôts. Hors bonus TIP et Croissance+.</p>
 </div>`;
}
function leadGateMarkup(){
 const error=currentProblem(),invalid=Object.values(a).some(v=>typeof v==='number'&&!Number.isFinite(v));
 if(error||invalid)return '<p class="error">Complétez vos chiffres pour comparer votre situation.</p>';
 const rows=calculate().slice(0,horizon===12?1:2);
 const estimate=rows.reduce((sum,row)=>sum+row.net,0);
 const teaser='<div class="lead-teaser" aria-live="polite"><h3>Solde simulé sur '+horizon+' mois</h3><strong class="tl-gross">'+money(estimate)+' HT</strong><p>Après déduction des frais saisis et du pack, avant cotisations et impôts. Estimation indicative sans garantie de revenu.</p></div>';
 return `${teaser}
 <form id="sq-lead-form"><h3>Voir le détail de ma simulation</h3><p>En validant, vous transmettez vos coordonnées, vos réponses et votre simulation à Élodie Cimiotta et Guillaume Roque pour le suivi de votre projet. Élodie vous recontactera. La newsletter est facultative. <a href="/mentions-legales" target="_blank" rel="noopener">Utilisation de vos données</a></p>
 <div class="lead-fields">
 <label>Prénom<input name="givenName" autocomplete="given-name" required maxlength="80"></label>
 <label>Nom<input name="familyName" autocomplete="family-name" required maxlength="80"></label>
 <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
 <label>Téléphone<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[+0-9 ().\\-]{8,25}" maxlength="25"></label>
 <label>Ville / secteur<input name="ville" autocomplete="address-level2" required maxlength="120"></label>
 <label class="lead-appointment">Choisissez une présentation ou un entretien individuel (facultatif)<select name="disponibilite">${meetingChoicesMarkup()}</select><small class="lead-appointment-note">Vous pouvez d’abord consulter votre simulation. Pour une présentation, la date choisie est transmise comme souhait de participation : votre inscription n’est pas automatiquement confirmée.</small></label></div>
 <div style="position:absolute;left:-10000px" aria-hidden="true"><label>Société<input name="societe" tabindex="-1" autocomplete="off"></label></div>
 <label class="lead-agreement"><input name="contact" type="checkbox" required><span>J’accepte d’être recontacté(e) par Élodie Cimiotta au sujet de ma simulation et de mon projet immobilier.</span></label>
 <label class="lead-agreement"><input name="newsletter" type="checkbox"><span>Je souhaite recevoir la newsletter Team Lucky : métier de conseiller, développement d’activité, réseau iad et prochaines présentations. Désinscription possible à tout moment.</span></label>
 <button type="submit" class="next" ${leadSending?'disabled':''}>${leadSending?'Enregistrement en cours…':'Voir ma simulation détaillée'}</button>
 <p id="sq-lead-error" class="error" role="alert" hidden></p>
 <p class="lead-test">Vos informations et votre simulation sont transmises à l’équipe pour traiter votre demande. <a href="/mentions-legales" target="_top">Confidentialité et droits</a>.</p></form>`;
}
flatResult=function(){return leadUnlocked?ungatedResult()+'<div style="padding:20px;margin-top:20px;background:#e9fcff;border-radius:18px"><strong>Votre prochaine étape</strong><p>Découvrez le métier et posez vos questions lors d’une présentation.</p><a class="next" href="/#presentations" target="_top">Choisir une présentation ↗</a></div>':leadGateMarkup();};
automaticDevices=function(){return leadUnlocked?ungatedDevices():'';};
const beforeGateRender=render;
render=function(){
 beforeGateRender();
 const refine=root.querySelector('#sq-refine');if(refine)refine.hidden=!leadUnlocked;
 wireLeadGate();
 el('content').querySelectorAll('input[data-key]').forEach(input=>{const previous=input.oninput;input.oninput=()=>{previous();wireLeadGate();};});
};
function wireLeadGate(){
 const form=root.querySelector('#sq-lead-form');if(!form)return;
 for(const input of form.elements){if(!input.name)continue;if(Object.hasOwn(leadDraft,input.name)){if(input.type==='checkbox')input.checked=leadDraft[input.name];else input.value=leadDraft[input.name];}}
 form.oninput=form.onchange=()=>{for(const input of form.elements){if(input.name)leadDraft[input.name]=input.type==='checkbox'?input.checked:input.value;}};
 form.onsubmit=async event=>{
  event.preventDefault();if(leadSending||!form.reportValidity())return;
  form.oninput();const values=new FormData(form);if(values.get('societe'))return;
  leadSending=true;if(!leadSubmissionId)leadSubmissionId=crypto.randomUUID();
  const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent='Enregistrement en cours…';
  const status=form.querySelector('#sq-lead-error');status.hidden=true;
  const body=new FormData(),labels={neo:'Je débute dans l’immobilier',solo:'Mandataire sans équipe',team:'Mandataire avec équipe',agency:'Dirigeant d’agence'};
  body.set('action','lead_capture');body.set('source_site',LEAD_SOURCE);body.set('submission_id',leadSubmissionId);
  body.set('nom',(values.get('givenName')+' '+values.get('familyName')).trim());body.set('email',values.get('email'));body.set('telephone',values.get('phone'));body.set('ville',values.get('ville'));
  body.set('situation',labels[a.profile]);body.set('disponibilite',values.get('disponibilite'));body.set('consentement','Accord pour être recontacté par '+LEAD_CONTACT+' au sujet de la simulation');body.set('newsletter',values.has('newsletter')?'oui':'non');
  body.set('simulation',JSON.stringify({version:'2026-10-11-tableau',horizon,reponses:{...a},resultats:calculate(),tip:typeof tipProjection==='function'?tipProjection():null}));
  body.set('page',location.href);body.set('referent',document.referrer);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{
   const response=await fetch(LEAD_ENDPOINT,{method:'POST',body,signal:controller.signal});
   if(!response.ok)throw Error('Enregistrement non confirmé');const saved=await response.json();
   if(saved.ok!==true||saved.saved!==true)throw Error('Enregistrement non confirmé');
   try{sessionStorage.setItem('lucky-simulation-contact',JSON.stringify({at:Date.now(),name:body.get('nom'),email:body.get('email'),phone:body.get('telephone'),city:body.get('ville')}));}catch{}
   leadUnlocked=true;leadDraft={};render();
   const output=root.querySelector('.flat-output');if(output)output.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(error){
   const current=root.querySelector('#sq-lead-form');if(current){const msg=current.querySelector('#sq-lead-error');msg.textContent='L’enregistrement n’a pas été confirmé. Vos réponses sont conservées : réessayez dans quelques instants.';msg.hidden=false;const b=current.querySelector('[type="submit"]');b.disabled=false;b.textContent='Réessayer et voir ma simulation';}
  }finally{clearTimeout(timer);leadSending=false;}
 };
}
const startProfile=new URLSearchParams(location.search).get('profil');
if(startProfile==='debutant'){a.profile='neo';a.experience='new';}
if(startProfile==='conseiller'){a.profile='solo';}
if(startProfile==='equipe'){a.profile='team';a.team='yes';a.withTeam='yes';}
result=render;
render();

})();
