/* ===== Formulário dinâmico de orçamento ===== */
(function(){
  // ---- CONFIG (editar aqui) ----
  var WA_NUM   = '5547984428929';   // WhatsApp da NF (47 98442-8929)
  var SHEET_URL= 'https://script.google.com/macros/s/AKfycbzxSgjRFx3OkH9d_y5fS2gqaol5e0O5MnCpGBAI8_2jIKnR3EtEbEWBiXK8a8MzmD92/exec'; // /exec do Apps Script (grava na CRM NF)
  var ORIGEM   = 'Site — formulário';

  // links diretos de WhatsApp (botão "prefiro falar direto", rodapé, etc.)
  var waDireto='https://api.whatsapp.com/send?phone='+WA_NUM+'&text='+encodeURIComponent('Olá! Vim pelo site da NF e gostaria de um orçamento de cartelas/mostruários.');
  ['wa','wa2','wa3'].forEach(function(id){var e=document.getElementById(id);if(e)e.href=waDireto;});

  var form=document.getElementById('orcForm'); if(!form)return;
  var box=document.getElementById('nfForm');
  var preProduto=(box.getAttribute('data-produto')||'').trim(); // LP de sacolas pré-seleciona

  var PRODUTOS=['Cartela de cores','Cartela de fios','Books & fichários','Lapelas & cabides','Tags','Cintas','Sacolas & caixas','Outro'];
  var grid=document.getElementById('prodGrid'), fProduto=document.getElementById('fProduto');
  PRODUTOS.forEach(function(p){
    var b=document.createElement('button'); b.type='button'; b.className='ff-opt'; b.setAttribute('role','radio'); b.setAttribute('aria-checked','false');
    b.innerHTML='<span class="dot"></span>'+p;
    b.addEventListener('click',function(){
      grid.querySelectorAll('.ff-opt').forEach(function(o){o.classList.remove('sel');o.setAttribute('aria-checked','false');});
      b.classList.add('sel'); b.setAttribute('aria-checked','true'); fProduto.value=p;
    });
    if(preProduto && p===preProduto){b.classList.add('sel');b.setAttribute('aria-checked','true');fProduto.value=p;}
    grid.appendChild(b);
  });

  // máscara de WhatsApp
  var fw=document.getElementById('fWhats');
  fw.addEventListener('input',function(){
    var d=fw.value.replace(/\D/g,'').slice(0,11), o='';
    if(d.length>0)o='('+d.slice(0,2);
    if(d.length>=2)o+=') ';
    if(d.length>2&&d.length<=6)o+=d.slice(2);
    else if(d.length>6){o+=d.slice(2,3)+' '+d.slice(3,7); if(d.length>7)o+='-'+d.slice(7,11);}
    fw.value=o;
  });

  // máscara de CNPJ (00.000.000/0000-00)
  var fc=document.getElementById('fCnpj');
  if(fc)fc.addEventListener('input',function(){
    var d=fc.value.replace(/\D/g,'').slice(0,14), o='';
    if(d.length>0)o=d.slice(0,2);
    if(d.length>=3)o+='.'+d.slice(2,5);
    if(d.length>=6)o+='.'+d.slice(5,8);
    if(d.length>=9)o+='/'+d.slice(8,12);
    if(d.length>=13)o+='-'+d.slice(12,14);
    fc.value=o;
  });

  var steps=form.querySelectorAll('.ff-step'), total=steps.length, cur=0;
  var bar=document.getElementById('ffBar'), count=document.getElementById('ffCount'), title=document.getElementById('ffTitle');
  var backB=document.getElementById('ffBack'), nextB=document.getElementById('ffNext');
  var TITLES=['O que você precisa apresentar?','Conte um pouco sobre a sua operação','Para onde enviamos a proposta?'];

  function render(){
    steps.forEach(function(s,i){s.classList.toggle('on',i===cur);});
    bar.style.width=((cur+1)/total*100)+'%';
    count.textContent='Passo '+(cur+1)+' de '+total;
    title.textContent=TITLES[cur];
    backB.hidden=cur===0;
    nextB.innerHTML=(cur===total-1?'Enviar pedido':'Continuar')+' <span class="ar">→</span>';
    var fst=steps[cur].querySelector('input:not([type=hidden]),select'); if(fst)setTimeout(function(){try{fst.focus({preventScroll:true});}catch(e){}},60);
  }
  function validStep(){
    if(cur===0){ if(!fProduto.value){shake(grid);return false;} return true; }
    var ok=true;
    steps[cur].querySelectorAll('input,select').forEach(function(el){
      if(el.hasAttribute('required')&&!el.value.trim()){ok=false;el.style.borderColor='#d76a6a';setTimeout(function(){el.style.borderColor='';},1200);}
    });
    if(cur===2){
      var dig=fw.value.replace(/\D/g,''); if(dig.length<10){ok=false;mark(fw);}
      if(fc){var cd=fc.value.replace(/\D/g,''); if(cd.length!==14){ok=false;mark(fc);}}
      var fe=form.querySelector('[name="email"]'); if(fe && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fe.value.trim())){ok=false;mark(fe);}
    }
    return ok;
  }
  function shake(el){el.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});}
  function mark(el){el.style.borderColor='#d76a6a';setTimeout(function(){el.style.borderColor='';},1200);}

  nextB.addEventListener('click',function(){
    if(!validStep())return;
    if(cur<total-1){cur++;render();} else {enviar();}
  });
  backB.addEventListener('click',function(){if(cur>0){cur--;render();}});
  form.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName!=='SELECT'){e.preventDefault();nextB.click();}});

  function val(n){var el=form.querySelector('[name="'+n+'"]');return el?el.value.trim():'';}

  function enviar(){
    var utms=new URLSearchParams(location.search);
    var data={
      data:new Date().toLocaleDateString('pt-BR'),
      nome:val('nome'), empresa:val('empresa'), cnpj:val('cnpj'), email:val('email'),
      whatsapp:val('whatsapp'), cidade:val('cidade'), uf:val('uf'), produto:val('produto'),
      segmento:val('segmento'), quantidade:val('quantidade'),
      origem:ORIGEM,
      utm_source:utms.get('utm_source')||'', utm_medium:utms.get('utm_medium')||'',
      utm_campaign:utms.get('utm_campaign')||'', utm_content:utms.get('utm_content')||'', utm_term:utms.get('utm_term')||''
    };
    // grava na planilha (GET para iframe oculto — sem bloqueio de CORS)
    if(/^https?:\/\//.test(SHEET_URL)){
      if(!document.getElementById('__gf__')){var ifr=document.createElement('iframe');ifr.id='__gf__';ifr.name='__gf__';ifr.style.cssText='position:absolute;width:1px;height:1px;left:-9999px;top:-9999px';document.body.appendChild(ifr);}
      var hf=document.createElement('form');hf.method='GET';hf.action=SHEET_URL;hf.target='__gf__';hf.style.display='none';
      Object.keys(data).forEach(function(k){var inp=document.createElement('input');inp.type='hidden';inp.name=k;inp.value=data[k];hf.appendChild(inp);});
      document.body.appendChild(hf);hf.submit();
      setTimeout(function(){try{document.body.removeChild(hf);}catch(e){}},5000);
    }
    // mensagem de WhatsApp pré-preenchida com os dados
    var msg='Olá! Vim pelo site da NF e gostaria de um orçamento.\n\n'
      +'• Produto: '+data.produto+'\n'
      +'• Segmento: '+data.segmento+'\n'
      +'• Quantidade: '+data.quantidade+'\n'
      +'• Nome: '+data.nome+'\n'
      +'• Empresa: '+data.empresa+'\n'
      +'• CNPJ: '+data.cnpj+'\n'
      +'• E-mail: '+data.email+'\n'
      +'• Cidade/UF: '+data.cidade+' / '+data.uf;
    var waLink='https://api.whatsapp.com/send?phone='+WA_NUM+'&text='+encodeURIComponent(msg);
    document.getElementById('ffWa').href=waLink;
    form.querySelector('.f-fields').style.display='none';
    form.querySelector('.ff-ok').classList.add('show');
    try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'lead_submit',form_origem:ORIGEM,produto:data.produto});}catch(e){}
    setTimeout(function(){location.href=waLink;},900); // leva o lead para a conversa já preenchida
  }

  render();
})();
