const STORAGE_KEY = "memomind_notes_v1";
const starterNotes = [
  {id:"demo1",title:"Ideas for a better study routine",body:"Try a focused 25-minute session, take a short break, and write a tiny summary after each topic. Keep the plan realistic and flexible.",category:"Study",pinned:true,reminder:"",created:Date.now()-86400000*2,updated:Date.now()-86400000},
  {id:"demo2",title:"App idea: campus idea board",body:"A simple place where students can share useful resources, project ideas, and helpful tips with their classmates.",category:"Ideas",pinned:false,reminder:"",created:Date.now()-86400000,updated:Date.now()-3600000},
  {id:"demo3",title:"Things to remember this week",body:"Organize project files, review class notes, and make time for a little rest. Small steps are still progress.",category:"Personal",pinned:false,reminder:"",created:Date.now(),updated:Date.now()}
];
let notes = loadNotes();
let currentFilter = "all";
const $ = id => document.getElementById(id);
function loadNotes(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):starterNotes;}catch{return starterNotes;}}
function saveNotes(){localStorage.setItem(STORAGE_KEY,JSON.stringify(notes));}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function formatDate(ts){return new Date(ts).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function filteredNotes(){
 const q=$("searchInput").value.trim().toLowerCase();
 let list=notes.filter(n=>{
  const matchesText=(n.title+" "+n.body+" "+n.category).toLowerCase().includes(q);
  const matchesFilter=currentFilter==="all"|| (currentFilter==="pinned"&&n.pinned)||(currentFilter==="reminders"&&n.reminder)||(["Ideas","Study","Personal","Work"].includes(currentFilter)&&n.category===currentFilter);
  return matchesText&&matchesFilter;
 });
 const sort=$("sortSelect").value;
 list.sort((a,b)=>sort==="az"?a.title.localeCompare(b.title):sort==="created"?b.created-a.created:b.updated-a.updated);
 return list;
}
function render(){
 const list=filteredNotes();
 $("notesGrid").innerHTML=list.map(n=>`<article class="note-card">
  <div class="note-meta"><span class="tag ${escapeHTML(n.category)}">${escapeHTML(n.category)}</span><div class="card-actions">
   <button title="${n.pinned?"Unpin":"Pin"} note" data-action="pin" data-id="${n.id}">${n.pinned?"★":"☆"}</button>
   <button title="Edit note" data-action="edit" data-id="${n.id}">✎</button>
   <button title="Delete note" data-action="delete" data-id="${n.id}">⌫</button>
  </div></div>
  <h3>${escapeHTML(n.title)}</h3><p class="preview">${escapeHTML(n.body)}</p>
  <div class="card-bottom"><span>${formatDate(n.updated)}</span><span class="reminder">${n.reminder?"◷ "+escapeHTML(n.reminder):" "}</span></div>
 </article>`).join("");
 $("emptyState").classList.toggle("hidden",list.length!==0);
 $("notesGrid").classList.toggle("hidden",list.length===0);
 $("allCount").textContent=notes.length;$("statTotal").textContent=notes.length;
 $("statPinned").textContent=notes.filter(n=>n.pinned).length;
 $("statReminders").textContent=notes.filter(n=>n.reminder).length;
 $("resultText").textContent=`Showing ${list.length} ${list.length===1?"note":"notes"}`;
 const labels={all:"All notes",pinned:"Pinned notes",reminders:"Notes with reminders",Ideas:"Ideas",Study:"Study",Personal:"Personal",Work:"Work"};
 $("pageTitle").textContent=labels[currentFilter]||"All notes";$("sectionTitle").textContent=labels[currentFilter]||"Your notes";
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.filter===currentFilter));
}
function openEditor(note){
 $("noteForm").reset();$("noteId").value=note?.id||"";$("noteTitle").value=note?.title||"";
 $("noteBody").value=note?.body||"";$("noteCategory").value=note?.category||"Ideas";
 $("noteReminder").value=note?.reminder||"";$("dialogTitle").textContent=note?"Edit note":"Create a note";
 $("noteDialog").showModal();$("noteTitle").focus();
}
function closeEditor(){$("noteDialog").close();}
function handleSave(event){
 event.preventDefault();const id=$("noteId").value;const now=Date.now();
 const data={title:$("noteTitle").value.trim(),body:$("noteBody").value.trim(),category:$("noteCategory").value,reminder:$("noteReminder").value};
 if(!data.title||!data.body){toast("Please add a title and your thoughts.");return;}
 if(id){const index=notes.findIndex(n=>n.id===id);if(index>-1)notes[index]={...notes[index],...data,updated:now};toast("Note updated.");}
 else{notes.unshift({id:crypto.randomUUID?crypto.randomUUID():String(now),...data,pinned:false,created:now,updated:now});toast("Your note is saved.");}
 saveNotes();closeEditor();render();
}
$("newNoteBtn").onclick=$("topNewBtn").onclick=$("emptyNewBtn").onclick=()=>openEditor();
$("closeDialog").onclick=$("cancelDialog").onclick=closeEditor;
$("noteForm").addEventListener("submit",handleSave);
$("searchInput").addEventListener("input",render);$("sortSelect").addEventListener("change",render);
$("clearSearchBtn").onclick=()=>{$("searchInput").value="";render();};
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{currentFilter=b.dataset.filter;render();}));
$("notesGrid").addEventListener("click",e=>{
 const btn=e.target.closest("button[data-action]");if(!btn)return;
 const note=notes.find(n=>n.id===btn.dataset.id);if(!note)return;
 if(btn.dataset.action==="pin"){note.pinned=!note.pinned;note.updated=Date.now();saveNotes();render();toast(note.pinned?"Note pinned.":"Note unpinned.");}
 if(btn.dataset.action==="edit")openEditor(note);
 if(btn.dataset.action==="delete"){if(confirm(`Delete "${note.title}"?`)){notes=notes.filter(n=>n.id!==note.id);saveNotes();render();toast("Note deleted.");}}
});
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("memomind_dark",document.body.classList.contains("dark")?"yes":"no");};
if(localStorage.getItem("memomind_dark")==="yes")document.body.classList.add("dark");
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("searchInput").focus();}});
render();
