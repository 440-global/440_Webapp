import React from 'react'
import { FiInbox } from 'react-icons/fi'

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
    return (
      <div className='mb-8'>
        <h2 className="text-lg mb-2">Product Description</h2>
        <p>
          {description}
        </p>
      </div>
    )
  }
}

export default ProductDescription