const $=id=>document.getElementById(id);
const HASH="9127529f972a9351ebc9d873c150c6644a9baf588f79ec99515b80f9d36be33a";
let activeField=null;
const originalParents={};

async function checkPassword(){const pwd=$("pwd").value;const message=$("msg");if(!pwd){message.textContent="Please enter the password.";return}try{const buffer=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(pwd));const hash=Array.from(new Uint8Array(buffer)).map(b=>b.toString(16).padStart(2,"0")).join("");if(hash===HASH){localStorage.setItem("rajkaj_auth","yes");$("passwordOverlay").style.display="none";message.textContent=""}else{message.textContent="Incorrect password";$("pwd").select()}}catch(e){message.textContent="Unable to verify password."}}
function updateCount(){const n=$("legacy_text").value.length+$("unicode_text").value.length;$("lblcount1").textContent="Total Characters: "+n}
function flash(s){$("status").textContent=s;setTimeout(()=>$("status").textContent="",1800)}
function editorCount(){const text=$("fullEditor").value;const words=text.trim()?text.trim().split(/\s+/).length:0;$("editorCount").textContent=`Words: ${words} | Characters: ${text.length}`}
function setAppHeight(){const h=window.visualViewport?window.visualViewport.height:window.innerHeight;document.documentElement.style.setProperty("--app-height",`${Math.round(h)}px`)}
function openEditor(id){activeField=id;const source=$(id);$("fullEditor").value=source.value;$("fullEditor").classList.toggle("legacy-font",id==="legacy_text");$("editorTitle").textContent=id==="legacy_text"?"DevLys 010 Editor":"Unicode / Mangal Editor";$("editorConvert").textContent=id==="legacy_text"?"Convert to Unicode":"Convert to DevLys";$("editorOverlay").classList.add("open");$("editorOverlay").setAttribute("aria-hidden","false");document.body.classList.add("editor-open");setAppHeight();editorCount();setTimeout(()=>$("fullEditor").focus(),50)}
function syncEditor(){if(activeField){$(activeField).value=$("fullEditor").value;updateCount()}}
function closeEditor(){syncEditor();$("editorOverlay").classList.remove("open");$("editorOverlay").setAttribute("aria-hidden","true");document.body.classList.remove("editor-open");activeField=null}
function convertFromEditor(){syncEditor();if(activeField==="legacy_text"){convert_to_unicode();activeField="unicode_text";$("fullEditor").value=$("unicode_text").value;$("fullEditor").classList.remove("legacy-font");$("editorTitle").textContent="Unicode / Mangal Result";$("editorConvert").textContent="Convert to DevLys"}else{Convert_to_Kritidev_010();activeField="legacy_text";$("fullEditor").value=$("legacy_text").value;$("fullEditor").classList.add("legacy-font");$("editorTitle").textContent="DevLys 010 Result";$("editorConvert").textContent="Convert to Unicode"}updateCount();editorCount();flash("Converted")}
async function copyValue(value){try{await navigator.clipboard.writeText(value);flash("Copied")}catch{const e=$("fullEditor");e.select();document.execCommand("copy");flash("Copied")}}

async function pasteIntoTextarea(textarea){
 if(!textarea)return;
 try{
  const text=await navigator.clipboard.readText();
  if(!text){flash("Clipboard is empty");return;}
  const start=textarea.selectionStart??textarea.value.length;
  const end=textarea.selectionEnd??textarea.value.length;
  textarea.setRangeText(text,start,end,"end");
  textarea.dispatchEvent(new Event("input",{bubbles:true}));
  textarea.focus();
  updateCount();
  if(textarea.id==="fullEditor")editorCount();
  flash("Pasted");
 }catch(error){flash("Allow clipboard access, then try Paste again");textarea.focus();}
}
function addPasteButtons(){
 const add=(textarea)=>{if(!textarea||document.querySelector(`[data-paste="${textarea.id}"]`))return;const b=document.createElement("button");b.type="button";b.className="expand-btn paste-btn";b.textContent="Paste";b.dataset.paste=textarea.id;b.addEventListener("click",()=>pasteIntoTextarea(textarea));const row=textarea.closest(".card")?.querySelector(".label-row");if(row)row.appendChild(b)};
 add($("legacy_text"));add($("unicode_text"));
 const editor=$("fullEditor"),actions=document.querySelector(".editor-actions");
 if(editor&&actions&&!document.querySelector('[data-paste="fullEditor"]')){const b=document.createElement("button");b.type="button";b.className="quiet";b.textContent="Paste";b.dataset.paste="fullEditor";b.addEventListener("click",()=>pasteIntoTextarea(editor));actions.insertBefore(b,actions.firstChild);actions.style.gridTemplateColumns="repeat(4,1fr)";}
}
function enableTabAsSpaces(textarea){if(!textarea)return;textarea.addEventListener("keydown",function(event){if(event.key!=="Tab")return;event.preventDefault();this.setRangeText("    ",this.selectionStart,this.selectionEnd,"end");this.dispatchEvent(new Event("input",{bubbles:true}));});}

document.addEventListener("DOMContentLoaded",()=>{
 if(localStorage.getItem("rajkaj_auth")==="yes")$("passwordOverlay").style.display="none";
 $("passwordOpen").addEventListener("click",checkPassword);$("pwd").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();checkPassword()}});
 $("toUnicode").addEventListener("click",()=>{convert_to_unicode();updateCount();flash("Converted to Unicode")});
 $("toLegacy").addEventListener("click",()=>{Convert_to_Kritidev_010();updateCount();flash("Converted to DevLys 010")});
 $("clear").addEventListener("click",()=>{$("legacy_text").value="";$("unicode_text").value="";updateCount();flash("Cleared")});
 $("swap").addEventListener("click",()=>{const a=$("legacy_text").value;$("legacy_text").value=$("unicode_text").value;$("unicode_text").value=a;updateCount()});
 document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copyValue($(b.dataset.copy).value)));
 document.querySelectorAll("[data-expand]").forEach(b=>b.addEventListener("click",()=>openEditor(b.dataset.expand)));
 $("editorClose").addEventListener("click",closeEditor);$("editorDone").addEventListener("click",closeEditor);$("editorConvert").addEventListener("click",convertFromEditor);$("editorCopy").addEventListener("click",()=>copyValue($("fullEditor").value));
 $("editorClear").addEventListener("click",()=>{if(confirm("Clear this editor?")){$("fullEditor").value="";editorCount()}});$("fullEditor").addEventListener("input",editorCount);
 document.querySelectorAll("[data-size]").forEach(b=>b.addEventListener("click",()=>{$("fullEditor").style.fontSize=b.dataset.size+"px";document.querySelectorAll("[data-size]").forEach(x=>x.classList.toggle("active",x===b))}));
 enableTabAsSpaces($("legacy_text"));
 enableTabAsSpaces($("unicode_text"));
 enableTabAsSpaces($("fullEditor"));
 addPasteButtons();
 if(window.visualViewport){visualViewport.addEventListener("resize",setAppHeight);visualViewport.addEventListener("scroll",setAppHeight)}window.addEventListener("resize",setAppHeight);setAppHeight();updateCount();
});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js"))}
