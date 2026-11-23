import ProductList from '@/components/ProductList';
import { brands } from '../../../database/schema';
import { db } from '../../../database/drizzle';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Danh mục sản phẩm | Gas Hiền Phát',
  robots: {
    index: false,
    follow: false,
  },
};

const ProductPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    brand?: string;
    search?: string;
    page?: string;
  }>;
}) => {
  const { category, brand, sort, search, page } = await searchParams;
  const brandsList = await db.select().from(brands);

  return (
    <div className='container mt-6'>
      <ProductList
        category={category}
        params='products'
        sort={sort}
        brand={brand}
        search={search}
        page={page}
        brandsList={brandsList}
      />
    </div>
  );
};

export default ProductPage;
