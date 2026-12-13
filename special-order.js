(function(){
  'use strict';
  const by=id=>document.getElementById(id), form=by('quote'), query=new URLSearchParams(location.search);
  const products={
    six: {title:'Six-panel fiberglass',base:229,widths:[36,32,30],hint:'Ask about 30, 32 or 36 inches. Confirm your size and swing.'},
    half:{title:'Clear half-lite fiberglass',base:289,widths:[32,36],hint:'We stock 32 inches (2/8). Ask us to confirm price and lead time for a 36-inch (3/0) or other width.'},
    craft:{title:'Craftsman clear glass',base:349,widths:[36,32],hint:'Shown in 36 inches. We’ll confirm any other width with our supplier.'}
  };
  const instructions={
    exterior:'Style, width, height, hinge side, swing, jamb depth, glass and when you need it. Unsure? Send a photo.',
    interior:'Room, size, handing, slab or prehung, style, core and hinge finish. A list is welcome.',
    millwork:'Profile or sample, material, width, thickness, lengths and total linear feet.',
    plans:'Paste your door list here or attach it in your email. Include room names, sizes, trim, hardware and timing if known.'
  };
  const read=id=>by(id).value.trim();
  const selection=()=>form.querySelector('input[name=door]:checked').value;
  if(Object.hasOwn(instructions,query.get('type')))by('type').value=query.get('type');
  const style=query.get('style');
  if(Object.hasOwn(products,style))form.querySelector('input[value="'+style+'"]').checked=true;
  let previous='', project='';
  function refresh(){
    const kind=read('type'), exterior=kind==='exterior', plans=kind==='plans', trim=kind==='millwork';
    const door=exterior?products[selection()]:null;
    const active=kind+'/'+selection();
    if(previous!==active){
      previous=active;
      if(project && project!==kind){by('size').value='';by('qty').value='';}
      project=kind;
      if(door){
        const widths=door.widths.map((w,i)=>new Option(w+'″'+(selection()==='half'&&!i?' · Stock width':i?' · Confirm with us':''),String(w)));
        by('width').replaceChildren(...widths,new Option('Other width or not sure','other'));
        by('widthInfo').textContent=door.hint;
      }
      by('styles').hidden=!exterior;by('priceOptions').hidden=!door;
      by('guide').hidden=plans||trim;by('photoRoute').hidden=plans||trim;
      by('plansLink').hidden=plans;by('details').hidden=plans;
      by('qty').disabled=plans;by('size').disabled=plans;
      by('sizeTitle').textContent=trim?'Length / profile':'Door size';
      by('size').placeholder=trim?'e.g. 16 ft':'e.g. 32 × 80';
      by('noteLabel').textContent=plans?'Door list or project notes':trim?'Profile and quantities':'Door details';
      by('notes').placeholder=instructions[kind];
      by('attachText').textContent=plans?'Attach your plans, PDF or photo of a handwritten list in your email app before sending. Our team will review each opening.':'Attach a photo or PDF in your text or email app before sending.';
    }
    const mail=read('via')==='Email';
    if(by('contact').type!==(mail?'email':'tel')){
      by('contact').value='';by('contact').type=mail?'email':'tel';
    }
    by('contactLabel').textContent=mail?'Email':'Phone';
    by('contact').autocomplete=mail?'email':'tel';
    by('contact').placeholder=mail?'Your email address':'Your phone number';
    const qty=read('qty'), other=door&&read('width')==='other';
    by('sizeLabel').hidden=!!door&&!other;
    if(!door&&!trim){by('sizeTitle').textContent='Door size';by('size').placeholder='e.g. 32 × 80';}
    if(other){by('sizeTitle').textContent='Requested width';by('size').placeholder='Width if known';}
    const subject='Norwood quote request • '+by('type').selectedOptions[0].textContent;
    const specs=[subject];
    if(door){
      const out=by('out').checked, comp=by('comp').checked, extra=(out?60:0)+(comp?100:0);
      const total=door.base+extra;
      const width=read('width');
      const confirm=other||width!==String(door.widths[0]);
      const amount=confirm?'Reference price $'+total+' · confirm width pricing':'$'+total+' per door';
      by('price').textContent=amount+(extra?' · +$'+extra+' in upgrades':'');
      specs.push(door.title+' • '+(other?read('size')||'width to confirm':width+'″ wide')+' • '+(out?'outswing':'inswing')+' • '+(comp?'composite':'wood')+' jamb',amount+' before tax and delivery.');
    }else if(!plans&&read('size'))specs.push((trim?'Profile / length: ':'Size: ')+read('size'));
    if(!plans&&qty)specs.push('Quantity: '+qty);
    if(read('notes'))specs.push(read('notes'));
    if(read('zip'))specs.push('Job ZIP: '+read('zip'));
    const detail=specs.join('\n');
    if(read('name'))specs.push('Name: '+read('name'));
    specs.push('Please reply by '+read('via').toLowerCase()+(read('contact')?' • '+read('contact'):'')+'.');
    const message=specs.join('\n'), body=encodeURIComponent(message);
    const sep=/iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)?'&':'?';
    by('preview').textContent=message;
    by('text').href='sms:+19044035261'+sep+'body='+body;
    by('email').href='mailto:office@norwoodsupply.com?subject='+encodeURIComponent(subject)+'&body='+body;
    return {category:kind,name:read('name'),contact:read('contact'),notes:detail+'\nPreferred reply: '+read('via')};
  }
  form.onsubmit=e=>e.preventDefault();
  form.oninput=form.onchange=()=>{by('note').textContent='';refresh()};
  function validate(target){
    const c=by('contact'), mail=read('via')==='Email';
    c.setCustomValidity('');
    if(!read('contact')&&((mail&&target==='text')||(!mail&&target==='email')))c.setCustomValidity('Please enter your '+(mail?'email address':'phone number')+' so we can reply.');
    else if(!mail&&read('contact')&&!/^1?\d{10}$/.test(read('contact').replace(/\D/g,'')))c.setCustomValidity('Please enter a phone number with area code.');
    return form.reportValidity();
  }
  ['email','text'].forEach(id=>by(id).onclick=e=>{
    refresh();
    if(!validate(id)){e.preventDefault();return;}
    if(by(id).href.length>1900){
      e.preventDefault();form.querySelector('details').open=true;
      by('note').textContent='This list is long. Copy the request above and paste it into an email to office@norwoodsupply.com.';return;
    }
    by('note').textContent='Finish sending in your '+(id==='text'?'messages':'email')+' app. If it didn’t open, copy the request above.';
  });
  by('copy').onclick=async()=>{
    refresh();
    try{await navigator.clipboard.writeText(by('preview').textContent);by('note').textContent='Request copied. Paste it into a text or email and send.';}
    catch(_){by('note').textContent='Select and copy the request above.';}
  };
  by('photo').onclick=e=>{
    e.preventDefault();
    try{
      sessionStorage.setItem('norwood-photo-request',JSON.stringify({...refresh(),created:Date.now()}));
      location.assign('/door-finder.html?from=quote');
    }catch(_){by('note').textContent='Attach your door photo in your text or email app instead.';}
  };
  by('plansLink').onclick=e=>{e.preventDefault();by('type').value='plans';refresh();by('notes').focus()};
  refresh();
})();
