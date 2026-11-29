(function(){
  var f=document.getElementById('partnerQuestionnaire'),
      files=document.getElementById('supportingDocuments'),
      list=document.getElementById('fileList'),
      dz=document.getElementById('dropzone'),
      hp=document.getElementById('website'),   // honeypot
      MAX=25*1024*1024;

  function answered(g){
    if(g.querySelector('input[type=file]')) return files.files.length>0;
    return Array.prototype.some.call(g.querySelectorAll('input,textarea,select'),function(e){
      return (e.type==='checkbox'||e.type==='radio')?e.checked:e.value.trim()!=='';
    });
  }

  function update(){
    var all=f.querySelectorAll('[data-q]'),done=0;
    Array.prototype.forEach.call(all,function(g){if(answered(g))done++;});
    document.getElementById('bar').style.width=(all.length?done/all.length*100:0)+'%';
    document.getElementById('count').textContent=done+' of '+all.length+' answered';
    ['s1','s2','s3','s4','s5'].forEach(function(id){
      var gs=document.querySelectorAll('#'+id+' [data-q]'),n=0;
      Array.prototype.forEach.call(gs,function(g){if(answered(g))n++;});
      document.querySelector('[data-c="'+id+'"]').textContent=n+'/'+gs.length;
    });
  }

  function size(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';}

  function renderFiles(){
    list.innerHTML='';var big=false;
    Array.prototype.forEach.call(files.files,function(file){
      var li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');
      a.textContent=file.name;b.textContent=size(file.size);
      if(file.size>MAX){big=true;b.textContent+=' (too large)';}
      li.appendChild(a);li.appendChild(b);list.appendChild(li);
    });
    files.setCustomValidity(big?'Each file must be 25 MB or smaller.':'');
  }

  files.addEventListener('change',function(){renderFiles();update();});

  ['dragenter','dragover'].forEach(function(t){dz.addEventListener(t,function(){dz.classList.add('over');});});
  ['dragleave','drop'].forEach(function(t){dz.addEventListener(t,function(){dz.classList.remove('over');});});

  f.addEventListener('input',update);
  f.addEventListener('change',update);
  f.addEventListener('reset', function () {
  setTimeout(function () {
    renderFiles();
    update();
    if (window.turnstile) { window.turnstile.reset(); }
  }, 0);
});
  // Submit Handler
    // Submit Handler
  f.addEventListener('submit', async function(e) {
    e.preventDefault(); // Prevent default page reload
    
    // Honeypot check
    if(hp && hp.value.trim() !== ''){
      hp.value = ''; 
      return false;
    }

    const submitBtn = f.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    // Hide any previous errors
    const errorDiv = document.getElementById('partnerFormError');
    if (errorDiv) { errorDiv.style.display = 'none'; }

    try {
      const response = await fetch(f.action, {
        method: 'POST',
        body: new FormData(f)
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        // 1. Hide the form and the progress bar
        f.style.display = 'none';
        const rail = document.querySelector('.rail');
        if (rail) rail.style.display = 'none';
        
        // 2. NEW: Collapse the grid to a single column so the Thank You box isn't squished
        const layout = document.querySelector('.layout');
        if (layout) layout.style.gridTemplateColumns = '1fr';
        
        // 3. Show the Thank You screen (changed 'block' to 'flex')
        const thankYou = document.getElementById('partnerThankYou');
        if (thankYou) {
          thankYou.style.display = 'flex'; 
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
      } else {
        // Show error inline
        throw new Error(result.error || "Submission failed.");
      }
    } catch (err) {
      if (errorDiv) {
        errorDiv.textContent = "Error: " + err.message;
        errorDiv.style.display = 'block';
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        alert("A network error occurred: " + err.message);
      }
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
  
  update();
})();