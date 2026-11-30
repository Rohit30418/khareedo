import { ImageResponse } from "next/og";
export const alt = "Khareedo — electronics, home and beauty portfolio storefront";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{display:"flex",flexDirection:"column",justifyContent:"center",background:"#f8f6f0",color:"#171717",width:"100%",height:"100%",padding:84}}>
    <div style={{display:"flex",fontSize:112,fontWeight:800,letterSpacing:-8}}>khareedo<span style={{color:"#b53d12"}}>.</span></div>
    <div style={{display:"flex",fontSize:38,marginTop:22}}>Electronics, home &amp; beauty</div>
    <div style={{display:"flex",fontSize:24,color:"#625d57",marginTop:24}}>Independent Next.js portfolio storefront</div>
  </div>, size);
}
