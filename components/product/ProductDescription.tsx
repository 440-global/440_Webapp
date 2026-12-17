import React from 'react'
import { FiInbox } from 'react-icons/fi'
import DOMPurify from "isomorphic-dompurify";

type Props = {
  description: string | null
}

const ProductDescription = ({ description }: Props) => {
  if(description == null) {
    return (
      <div className="my-16 flex flex-col justify-center items-center gap-4">
        <FiInbox size={40} className="text-red-400" />
        <div className="text-center">
          <h2 className="mb-1 text-lg">No product description</h2>
          <p>There is no description for this product</p>
        </div>
      </div>
    )
  }

  if(description !== null) {
    const clean = DOMPurify.sanitize(description, {
      ALLOWED_TAGS: ["p", "br", "strong", "em", "ul", "ol", "li"],
      ALLOWED_ATTR: [],
    });

    return (
      <div className='mb-8'>
        <h2 className="text-lg mb-2">Product Description</h2>
        <div
          className="text-sm [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
          dangerouslySetInnerHTML={{ __html: clean }}
        />
      </div>
    
    )
  }
}

export default ProductDescription