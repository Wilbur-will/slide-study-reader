import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export async function openDocument(file,type,container) {
  const data=await file.arrayBuffer();
  if(type==='pdf'){
    const pdfjs=await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;
    const base=new URL(import.meta.env.DEV?'./node_modules/pdfjs-dist/':'./pdf/',document.baseURI);
    const loading=pdfjs.getDocument({data,isEvalSupported:false,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/',wasmUrl:base+'wasm/'});
    const doc=await loading.promise;
    return {count:doc.numPages,async draw(n,mount){
      const page=await doc.getPage(n),vp=page.getViewport({scale:1});
      const scaled=page.getViewport({scale:Math.min(3,1600/Math.max(vp.width,vp.height))});
      const canvas=document.createElement('canvas');canvas.width=Math.ceil(scaled.width);canvas.height=Math.ceil(scaled.height);
      await page.render({canvasContext:canvas.getContext('2d'),viewport:scaled}).promise;
      canvas.setAttribute('aria-label','课件第 '+n+' 页');mount.replaceChildren(canvas);
    },close(){return loading.destroy();}};
  }
  const {PptxViewer,RECOMMENDED_ZIP_LIMITS}=await import('@aiden0z/pptx-renderer');
  const host=document.createElement('div');host.className='ppt-slide';container.replaceChildren(host);
  const viewer=new PptxViewer(host,{fitMode:'contain',externalMedia:'block',pdfjs:false,zipLimits:RECOMMENDED_ZIP_LIMITS});
  try{await viewer.open(data,{renderMode:'slide',lazyMedia:true,lazySlides:true});}
  catch(e){viewer.destroy();throw e;}
  return {count:viewer.slideCount,async draw(n,mount){if(host.parentNode!==mount)mount.replaceChildren(host);await viewer.renderSlide(n-1);},close(){viewer.destroy();}};
}
