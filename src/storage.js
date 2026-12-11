const dbPromise=new Promise((resolve,reject)=>{
  const request=indexedDB.open('slide-study-library',1);
  request.onupgradeneeded=()=>{
    for(const name of ['decks','files','notes']) request.result.createObjectStore(name);
  };
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
});
export async function read(store,key) {
  const db=await dbPromise;
  return new Promise((resolve,reject)=>{
    const bucket=db.transaction(store).objectStore(store);
    const request=key===undefined?bucket.getAll():bucket.get(key);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
export async function write(stores,change) {
  const db=await dbPromise;
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(stores,'readwrite');
    tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||Error('浏览器没有保存更改'));
    change(tx);
  });
}
export function saveNote(id,page,text) {
  return write(['notes'],tx=>tx.objectStore('notes').put(text,[id,page]));
}
export function saveDeck(deck,file,notes) {
  return write(['decks','files','notes'],tx=>{
    tx.objectStore('decks').add(deck,deck.id);
    tx.objectStore('files').add(file,deck.id);
    for(const [page,text] of notes) tx.objectStore('notes').put(text,[deck.id,page]);
  });
}
export function removeDeck(id) {
  return write(['decks','files','notes'],tx=>{
    for(const key of ['decks','files']) tx.objectStore(key).delete(id);
    tx.objectStore('notes').delete(IDBKeyRange.bound([id,0],[id,Number.MAX_SAFE_INTEGER]));
  });
}
