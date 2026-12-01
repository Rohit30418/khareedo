"use client";
import {useState} from "react"
import type { Product } from "@/types/product";
import ProductCard from "./ProductCard";


const Relateditem=({products}: { products: Product[] })=>{

const [page,setPage]=useState(1);


const totalPages = Math.ceil(products.length / 6);


    return <>
      <div className='grid  gap-5 grid-cols-2 lg:grid-cols-3'>
          {products.slice(page*6-6,page*6)?.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>

        {totalPages > 1 && <div className="flex mt-5 justify-center items-center gap-2">
          {
           [...Array(totalPages)].map((_,ind)=>(
        
              <button key={ind} className={`kh-related-page ${page-1===ind ? "is-current" : ""}`} aria-label={`Related products page ${ind+1}`} aria-current={page-1===ind ? "page" : undefined} onClick={()=>{
                setPage(ind+1)
              }}>{ind+1}</button>
             
           ))
          }
        </div>}
    </>
}



export default Relateditem