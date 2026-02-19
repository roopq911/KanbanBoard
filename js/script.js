(function(){
  const STORAGE_KEY = 'kanban_v1';
  const addBtn = document.getElementById('addBtn');
  const taskInput = document.getElementById('taskInput');
  const colSelect = document.getElementById('colSelect');
  const dropzones = document.querySelectorAll('.dropzone');

  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

  function generateId(){ return Date.now().toString() + Math.floor(Math.random()*1000); }

  function createCard(task){
    const el = document.createElement('div');
    el.className = 'card';
    el.draggable = true;
    el.dataset.id = task.id;

    const title = document.createElement('div'); title.className = 'title'; title.textContent = task.title;
    const meta = document.createElement('div'); meta.className = 'meta';
    const del = document.createElement('button'); del.className = 'delete'; del.textContent = 'Delete';
    del.addEventListener('click', ()=>{ removeTask(task.id); });
    meta.appendChild(del);

    el.appendChild(title); el.appendChild(meta);

    el.addEventListener('dragstart', (e)=>{
      e.dataTransfer.setData('text/plain', task.id);
      requestAnimationFrame(()=> el.classList.add('dragging'));
    });
    el.addEventListener('dragend', ()=> el.classList.remove('dragging'));

    return el;
  }

  function render(){
    // clear dropzones
    dropzones.forEach(d=> d.innerHTML = '');
    // render tasks into their column
    tasks.forEach(t => {
      const zone = document.getElementById(t.col);
      if(zone) zone.appendChild(createCard(t));
    });
    save();
  }

  function addTask(title, col){
    const task = { id: generateId(), title: title.trim(), col };
    tasks.unshift(task); render();
  }

  function removeTask(id){
    tasks = tasks.filter(t=>t.id !== id); render();
  }

  // Setup drop events
  dropzones.forEach(zone=>{
    zone.addEventListener('dragover', e=>{
      e.preventDefault(); zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', ()=> zone.classList.remove('dragover'));
    zone.addEventListener('drop', e=>{
      e.preventDefault(); zone.classList.remove('dragover');
      const id = e.dataTransfer.getData('text/plain');
      const task = tasks.find(t=>t.id===id);
      if(task){ task.col = zone.id; render(); }
    });
  });

  addBtn.addEventListener('click', ()=>{
    const title = taskInput.value.trim(); const col = colSelect.value;
    if(!title) { taskInput.focus(); return }
    addTask(title, col);
    taskInput.value = '';
  });

  // support Enter key in input
  taskInput.addEventListener('keypress', e=>{ if(e.key === 'Enter'){ addBtn.click(); } });

  // initial load
  render();

})();
